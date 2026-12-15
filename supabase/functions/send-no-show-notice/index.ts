import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { storeCustomerMailSnapshot } from '../_shared/customer-mail-snapshot.ts';
import { renderAsync } from '../_shared/render-email.ts';
import { formatAssignmentPeriod } from '../_shared/berlin-time.ts';
import * as React from 'npm:react@18.3.1';
import { NoShowNotice } from '../_shared/email-templates/no-show-notice.tsx';
import { verifyAdminAuth, createCorsHeaders, handleCorsPreflightRequest } from '../_shared/admin-auth.ts';

const corsHeaders = createCorsHeaders();

interface NoShowNoticeRequest {
  assignment_id: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return handleCorsPreflightRequest(corsHeaders);
  }

  console.log('🚨 No-Show notice request received');

  try {
    const authResult = await verifyAdminAuth(req);
    if (!authResult.success) return authResult.response;
    const supabase = authResult.supabase;

    const { assignment_id }: NoShowNoticeRequest = await req.json();

    // Runtime guard for MAIL_FROM domain
    const MAIL_FROM = Deno.env.get("MAIL_FROM") ?? "info@kraftfahrer-mieten.com";
    const addr = MAIL_FROM.split('<').pop()?.replace(/[<>]/g,'') ?? MAIL_FROM;
    if (!/@kraftfahrer-mieten\.com$/i.test(addr.trim())) {
      throw new Error(`MAIL_FROM uses unverified domain: ${MAIL_FROM}`);
    }

    // Initialize Resend client
    const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

    console.log(`📋 Processing No-Show notice for assignment: ${assignment_id}`);

    // Fetch assignment, job and driver details
    const { data: assignmentData, error: assignmentError } = await supabase
      .from('job_assignments')
      .select(`
        *,
        job_requests(*),
        fahrer_profile(*)
      `)
      .eq('id', assignment_id)
      .single();

    if (assignmentError || !assignmentData) {
      console.error('❌ Assignment not found:', assignmentError);
      return new Response(
        JSON.stringify({ error: 'Assignment not found' }),
        {
          status: 404,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    // Nur nach gespeicherter No-Show-Schadensprüfung und höchstens einmal je Zuweisung; nie von selbst.
    if (assignmentData.status !== 'no_show' || assignmentData.no_show_tier !== 'schadenspruefung') {
      return new Response(JSON.stringify({ error: 'Kein gespeicherter No-Show-Vermerk zu dieser Zuweisung; keine Mitteilung versendet' }),
        { status: 409, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
    }
    const { data: schonGesendet, error: logError } = await supabase.from('email_log').select('id')
      .eq('assignment_id', assignment_id).eq('template', 'no_show_notice').eq('status', 'sent').limit(1);
    if (logError || (schonGesendet?.length ?? 0) > 0) {
      return new Response(JSON.stringify({ error: logError ? 'Versandprotokoll nicht lesbar; keine Mitteilung versendet' : 'Mitteilung wurde bereits versendet' }),
        { status: 409, headers: { 'Content-Type': 'application/json', ...corsHeaders } });
    }

    const job = assignmentData.job_requests;
    const driver = assignmentData.fahrer_profile;

    // Get admin email for BCC
    const { data: adminSettings } = await supabase
      .from('admin_settings')
      .select('admin_email')
      .single();

    const adminEmail = adminSettings?.admin_email || 'info@kraftfahrer-mieten.com';

    console.log(`📧 Generating No-Show notice email for: ${job.customer_email}`);

    // Format dates
    const formatDate = (dateStr: string) => {
      const date = new Date(dateStr);
      return date.toLocaleDateString('de-DE');
    };

    const formatTime = (dateStr: string) => {
      const date = new Date(dateStr);
      return date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    };

    const subject = `Fahrer nicht erschienen – ${job.einsatzort || 'Ihr Einsatz'} (${formatDate(assignmentData.start_date || job.created_at)})`;

    const zeitraum = formatAssignmentPeriod(assignmentData.start_date, assignmentData.end_date, assignmentData.times_entered) || job.zeitraum || '';
    const emailHtml = await renderAsync(
      React.createElement(NoShowNotice, {
        customerName: job.customer_name,
        company: job.company,
        einsatzort: job.einsatzort,
        zeitraum,
        fahrzeugtyp: job.fahrzeugtyp,
      })
    );

    // Send email
    const emailResponse = await resend.emails.send({
      from: MAIL_FROM,
      to: [job.customer_email],
      bcc: [adminEmail],
      reply_to: 'info@kraftfahrer-mieten.com',
      subject,
      html: emailHtml,
    });

    await storeCustomerMailSnapshot(supabase, {
      jobId: job.id,
      assignmentId: assignment_id,
      template: 'no_show_notice',
      payload: { from: MAIL_FROM, to: job.customer_email, bcc: [adminEmail], replyTo: 'info@kraftfahrer-mieten.com', subject, html: emailHtml },
      result: emailResponse.error
        ? { ok: false, error: String(emailResponse.error.message || emailResponse.error) }
        : { ok: true, messageId: emailResponse.data?.id ?? null },
    });

    if (emailResponse.error) {
      console.error('❌ Failed to send No-Show notice:', emailResponse.error);
      
      // Log failed email attempt
      await supabase.from('email_log').insert({
        template: 'no_show_notice',
        recipient: job.customer_email,
        assignment_id,
        job_id: job.id,
        status: 'failed',
        error_message: emailResponse.error.message,
        subject
      });

      return new Response(
        JSON.stringify({ error: 'Failed to send email', details: emailResponse.error }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        }
      );
    }

    console.log(`✅ No-Show notice email sent successfully: ${emailResponse.data?.id}`);

    // Log successful email with metadata
    await supabase.from('email_log').insert({
      template: 'no_show_notice',
      recipient: job.customer_email,
      assignment_id,
      job_id: job.id,
      status: 'sent',
      message_id: emailResponse.data?.id,
      sent_at: new Date().toISOString(),
      subject
    });

    console.log('✅ No-Show notice completed successfully');

    return new Response(
      JSON.stringify({
        success: true,
        message: 'No-Show notice sent successfully',
        email_id: emailResponse.data?.id
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );

  } catch (error: any) {
    console.error('❌ Error in send-no-show-notice function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  }
};

serve(handler);