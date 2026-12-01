export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      admin_actions: {
        Row: {
          action: string
          admin_email: string | null
          assignment_id: string | null
          created_at: string
          id: string
          job_id: string | null
          note: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_email?: string | null
          assignment_id?: string | null
          created_at?: string
          id?: string
          job_id?: string | null
          note?: string | null
        }
        Update: {
          action?: string
          admin_email?: string | null
          assignment_id?: string | null
          created_at?: string
          id?: string
          job_id?: string | null
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_actions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "job_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_actions_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_sessions: {
        Row: {
          created_at: string
          id: string
          ip_address: unknown
          is_active: boolean
          last_activity: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_address?: unknown
          is_active?: boolean
          last_activity?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: unknown
          is_active?: boolean
          last_activity?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      admin_settings: {
        Row: {
          admin_email: string
        }
        ComputedFields: never
        Insert: {
          admin_email: string
        }
        Update: {
          admin_email?: string
        }
        Relationships: []
      }
      assignment_invites: {
        Row: {
          assignment_id: string | null
          created_at: string
          driver_id: string
          expiry_notified_at: string | null
          id: string
          ip: unknown
          job_id: string
          offer_snapshot: Json | null
          purpose: string
          responded_at: string | null
          status: string
          token: string
          token_expires_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          created_at?: string
          driver_id: string
          expiry_notified_at?: string | null
          id?: string
          ip?: unknown
          job_id: string
          offer_snapshot?: Json | null
          purpose?: string
          responded_at?: string | null
          status?: string
          token: string
          token_expires_at: string
          user_agent?: string | null
        }
        Update: {
          assignment_id?: string | null
          created_at?: string
          driver_id?: string
          expiry_notified_at?: string | null
          id?: string
          ip?: unknown
          job_id?: string
          offer_snapshot?: Json | null
          purpose?: string
          responded_at?: string | null
          status?: string
          token?: string
          token_expires_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assignment_invites_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "job_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_invites_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "fahrer_profile"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignment_invites_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_email_snapshots: {
        Row: {
          assignment_id: string | null
          bcc: string[] | null
          content_sha256: string
          created_at: string
          error_message: string | null
          from_address: string
          html: string | null
          id: string
          job_id: string | null
          provider: string
          provider_message_id: string | null
          recipient: string
          reply_to: string | null
          retention_until: string
          sent_at: string | null
          status: string
          subject: string
          template: string
          text_body: string | null
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          bcc?: string[] | null
          content_sha256: string
          created_at?: string
          error_message?: string | null
          from_address: string
          html?: string | null
          id?: string
          job_id?: string | null
          provider?: string
          provider_message_id?: string | null
          recipient: string
          reply_to?: string | null
          retention_until?: string
          sent_at?: string | null
          status: string
          subject: string
          template: string
          text_body?: string | null
        }
        Update: {
          assignment_id?: string | null
          bcc?: string[] | null
          content_sha256?: string
          created_at?: string
          error_message?: string | null
          from_address?: string
          html?: string | null
          id?: string
          job_id?: string | null
          provider?: string
          provider_message_id?: string | null
          recipient?: string
          reply_to?: string | null
          retention_until?: string
          sent_at?: string | null
          status?: string
          subject?: string
          template?: string
          text_body?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_email_snapshots_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "job_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_email_snapshots_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_newsletter_optout: {
        Row: {
          email: string
          id: string
          opted_out_at: string
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          opted_out_at?: string
        }
        Update: {
          email?: string
          id?: string
          opted_out_at?: string
        }
        Relationships: []
      }
      customer_newsletter_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      driver_contract_decisions: {
        Row: {
          consent_text: string
          content_hash: string
          contract_text: string
          contract_version: string
          created_at: string
          decided_at: string
          decision: string
          driver_id: string
          id: string
          invite_id: string | null
          ip: unknown
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          consent_text: string
          content_hash: string
          contract_text: string
          contract_version: string
          created_at?: string
          decided_at?: string
          decision: string
          driver_id: string
          id?: string
          invite_id?: string | null
          ip?: unknown
          user_agent?: string | null
        }
        Update: {
          consent_text?: string
          content_hash?: string
          contract_text?: string
          contract_version?: string
          created_at?: string
          decided_at?: string
          decision?: string
          driver_id?: string
          id?: string
          invite_id?: string | null
          ip?: unknown
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_contract_decisions_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "fahrer_profile"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_contract_decisions_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "driver_contract_invites"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_contract_invites: {
        Row: {
          contract_version: string
          created_at: string
          created_by: string | null
          driver_id: string
          expires_at: string
          id: string
          status: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          contract_version: string
          created_at?: string
          created_by?: string | null
          driver_id: string
          expires_at: string
          id?: string
          status?: string
          token: string
          used_at?: string | null
        }
        Update: {
          contract_version?: string
          created_at?: string
          created_by?: string | null
          driver_id?: string
          expires_at?: string
          id?: string
          status?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_contract_invites_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "fahrer_profile"
            referencedColumns: ["id"]
          },
        ]
      }
      email_log: {
        Row: {
          assignment_id: string | null
          created_at: string
          delivery_mode: string
          error_message: string | null
          id: string
          job_id: string | null
          message_id: string | null
          pdf_path: string | null
          pdf_url: string | null
          recipient: string
          sent_at: string | null
          status: string
          subject: string | null
          template: string
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          created_at?: string
          delivery_mode?: string
          error_message?: string | null
          id?: string
          job_id?: string | null
          message_id?: string | null
          pdf_path?: string | null
          pdf_url?: string | null
          recipient: string
          sent_at?: string | null
          status?: string
          subject?: string | null
          template: string
        }
        Update: {
          assignment_id?: string | null
          created_at?: string
          delivery_mode?: string
          error_message?: string | null
          id?: string
          job_id?: string | null
          message_id?: string | null
          pdf_path?: string | null
          pdf_url?: string | null
          recipient?: string
          sent_at?: string | null
          status?: string
          subject?: string | null
          template?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_log_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "job_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_log_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      fahrer_dokumente: {
        Row: {
          created_at: string
          fahrer_id: string
          filename: string
          filepath: string
          id: string
          type: string
          uploaded_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fahrer_id: string
          filename: string
          filepath: string
          id?: string
          type: string
          uploaded_at?: string
          url: string
        }
        Update: {
          created_at?: string
          fahrer_id?: string
          filename?: string
          filepath?: string
          id?: string
          type?: string
          uploaded_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "fahrer_dokumente_fahrer_id_fkey"
            columns: ["fahrer_id"]
            isOneToOne: false
            referencedRelation: "fahrer_profile"
            referencedColumns: ["id"]
          },
        ]
      }
      fahrer_profile: {
        Row: {
          adresse: string | null
          agb_accepted_at: string | null
          agb_ip: unknown
          agb_user_agent: string | null
          agb_version: string | null
          beschreibung: string | null
          bf2_erlaubnis: boolean | null
          bf3_erlaubnis: boolean | null
          blocked_at: string | null
          blocked_reason: string | null
          created_at: string
          dokumente: Json | null
          email: string
          email_opt_out: boolean
          erfahrung_jahre: number | null
          fuehrerscheinklassen: string[] | null
          hausnummer: string | null
          id: string
          inactive_notified_at: string | null
          inactive_reason: string | null
          inactive_reason_code: string | null
          inactive_since: string | null
          is_blocked: boolean
          is_inactive: boolean
          is_test: boolean
          land: string | null
          nachname: string
          no_show_count: number
          ort: string | null
          plz: string | null
          spezialanforderungen: string[] | null
          spezialisierungen: string[] | null
          status: string | null
          strasse: string | null
          stundensatz: number | null
          telefon: string
          unsubscribed_at: string | null
          unsubscribed_reason: string | null
          updated_at: string
          verfuegbare_regionen: string[] | null
          verfuegbarkeit: string | null
          vorname: string
        }
        ComputedFields: never
        Insert: {
          adresse?: string | null
          agb_accepted_at?: string | null
          agb_ip?: unknown
          agb_user_agent?: string | null
          agb_version?: string | null
          beschreibung?: string | null
          bf2_erlaubnis?: boolean | null
          bf3_erlaubnis?: boolean | null
          blocked_at?: string | null
          blocked_reason?: string | null
          created_at?: string
          dokumente?: Json | null
          email: string
          email_opt_out?: boolean
          erfahrung_jahre?: number | null
          fuehrerscheinklassen?: string[] | null
          hausnummer?: string | null
          id?: string
          inactive_notified_at?: string | null
          inactive_reason?: string | null
          inactive_reason_code?: string | null
          inactive_since?: string | null
          is_blocked?: boolean
          is_inactive?: boolean
          is_test?: boolean
          land?: string | null
          nachname: string
          no_show_count?: number
          ort?: string | null
          plz?: string | null
          spezialanforderungen?: string[] | null
          spezialisierungen?: string[] | null
          status?: string | null
          strasse?: string | null
          stundensatz?: number | null
          telefon: string
          unsubscribed_at?: string | null
          unsubscribed_reason?: string | null
          updated_at?: string
          verfuegbare_regionen?: string[] | null
          verfuegbarkeit?: string | null
          vorname: string
        }
        Update: {
          adresse?: string | null
          agb_accepted_at?: string | null
          agb_ip?: unknown
          agb_user_agent?: string | null
          agb_version?: string | null
          beschreibung?: string | null
          bf2_erlaubnis?: boolean | null
          bf3_erlaubnis?: boolean | null
          blocked_at?: string | null
          blocked_reason?: string | null
          created_at?: string
          dokumente?: Json | null
          email?: string
          email_opt_out?: boolean
          erfahrung_jahre?: number | null
          fuehrerscheinklassen?: string[] | null
          hausnummer?: string | null
          id?: string
          inactive_notified_at?: string | null
          inactive_reason?: string | null
          inactive_reason_code?: string | null
          inactive_since?: string | null
          is_blocked?: boolean
          is_inactive?: boolean
          is_test?: boolean
          land?: string | null
          nachname?: string
          no_show_count?: number
          ort?: string | null
          plz?: string | null
          spezialanforderungen?: string[] | null
          spezialisierungen?: string[] | null
          status?: string | null
          strasse?: string | null
          stundensatz?: number | null
          telefon?: string
          unsubscribed_at?: string | null
          unsubscribed_reason?: string | null
          updated_at?: string
          verfuegbare_regionen?: string[] | null
          verfuegbarkeit?: string | null
          vorname?: string
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          created_at: string
          description: string | null
          enabled: boolean
          flag_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          enabled?: boolean
          flag_name: string
          id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          enabled?: boolean
          flag_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      job_assignments: {
        Row: {
          accepted_at: string | null
          admin_note: string | null
          assigned_at: string
          cancelled_at: string | null
          cancelled_reason: string | null
          commission_pct: number | null
          confirmed_at: string | null
          confirmed_by_admin: boolean
          created_at: string
          declined_at: string | null
          driver_id: string
          end_date: string | null
          id: string
          job_id: string
          no_show_at: string | null
          no_show_fee_cents: number | null
          no_show_fee_currency: string
          no_show_marked_by_admin: boolean
          no_show_reason: string | null
          no_show_tier: string | null
          rate_type: string
          rate_value: number
          start_date: string | null
          starts_at: string | null
          status: string
          times_entered: boolean | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          admin_note?: string | null
          assigned_at?: string
          cancelled_at?: string | null
          cancelled_reason?: string | null
          commission_pct?: number | null
          confirmed_at?: string | null
          confirmed_by_admin?: boolean
          created_at?: string
          declined_at?: string | null
          driver_id: string
          end_date?: string | null
          id?: string
          job_id: string
          no_show_at?: string | null
          no_show_fee_cents?: number | null
          no_show_fee_currency?: string
          no_show_marked_by_admin?: boolean
          no_show_reason?: string | null
          no_show_tier?: string | null
          rate_type?: string
          rate_value: number
          start_date?: string | null
          starts_at?: string | null
          status?: string
          times_entered?: boolean | null
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          admin_note?: string | null
          assigned_at?: string
          cancelled_at?: string | null
          cancelled_reason?: string | null
          commission_pct?: number | null
          confirmed_at?: string | null
          confirmed_by_admin?: boolean
          created_at?: string
          declined_at?: string | null
          driver_id?: string
          end_date?: string | null
          id?: string
          job_id?: string
          no_show_at?: string | null
          no_show_fee_cents?: number | null
          no_show_fee_currency?: string
          no_show_marked_by_admin?: boolean
          no_show_reason?: string | null
          no_show_tier?: string | null
          rate_type?: string
          rate_value?: number
          start_date?: string | null
          starts_at?: string | null
          status?: string
          times_entered?: boolean | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_assignments_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "fahrer_profile"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_assignments_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      job_attachments: {
        Row: {
          created_at: string
          filename: string
          filepath: string
          id: string
          job_id: string
          mime_type: string | null
          original_filename: string | null
          size_bytes: number | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filename: string
          filepath: string
          id?: string
          job_id: string
          mime_type?: string | null
          original_filename?: string | null
          size_bytes?: number | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          filename?: string
          filepath?: string
          id?: string
          job_id?: string
          mime_type?: string | null
          original_filename?: string | null
          size_bytes?: number | null
          uploaded_by?: string | null
        }
        Relationships: []
      }
      job_driver_acceptances: {
        Row: {
          accepted_at: string
          assignment_id: string | null
          billing_model:
            | Database["public"]["Enums"]["billing_model_enum"]
            | null
          checkbox_text: string | null
          commission_pct: number | null
          consent_confirmed: boolean
          content_hash: string | null
          contract_text: string | null
          contract_version: string | null
          driver_id: string
          flow: string | null
          id: string
          invite_id: string | null
          ip: unknown
          job_id: string
          job_snapshot: Json | null
          pdf_path: string | null
          terms_version: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          assignment_id?: string | null
          billing_model?:
            | Database["public"]["Enums"]["billing_model_enum"]
            | null
          checkbox_text?: string | null
          commission_pct?: number | null
          consent_confirmed?: boolean
          content_hash?: string | null
          contract_text?: string | null
          contract_version?: string | null
          driver_id: string
          flow?: string | null
          id?: string
          invite_id?: string | null
          ip?: unknown
          job_id: string
          job_snapshot?: Json | null
          pdf_path?: string | null
          terms_version?: string | null
          user_agent?: string | null
        }
        Update: {
          accepted_at?: string
          assignment_id?: string | null
          billing_model?:
            | Database["public"]["Enums"]["billing_model_enum"]
            | null
          checkbox_text?: string | null
          commission_pct?: number | null
          consent_confirmed?: boolean
          content_hash?: string | null
          contract_text?: string | null
          contract_version?: string | null
          driver_id?: string
          flow?: string | null
          id?: string
          invite_id?: string | null
          ip?: unknown
          job_id?: string
          job_snapshot?: Json | null
          pdf_path?: string | null
          terms_version?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "job_driver_acceptances_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "job_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_driver_acceptances_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "fahrer_profile"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_driver_acceptances_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "assignment_invites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_driver_acceptances_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      job_requests: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          besonderheiten: string | null
          billing_model:
            | Database["public"]["Enums"]["billing_model_enum"]
            | null
          company: string | null
          completed_at: string | null
          created_at: string
          customer_city: string | null
          customer_confirmation_at: string | null
          customer_confirmation_given: boolean | null
          customer_confirmation_text: string | null
          customer_email: string
          customer_house_number: string | null
          customer_invoice_id: string | null
          customer_invoice_status:
            | Database["public"]["Enums"]["invoice_status"]
            | null
          customer_name: string
          customer_phone: string
          customer_postal_code: string | null
          customer_street: string | null
          customer_terms_text: string | null
          customer_terms_version: string | null
          einsatzort: string
          fahrzeugtyp: string
          fuehrerscheinklasse: string
          holiday_days: string[] | null
          id: string
          is_test: boolean
          kosten_uebersicht: Json | null
          maschinenbedienung: string | null
          nachricht: string
          payout_status: string | null
          sent_at: string | null
          status: string
          subcontractor_invoice_id: string | null
          subcontractor_invoice_status:
            | Database["public"]["Enums"]["invoice_status"]
            | null
          tarif_label: string | null
          tarif_mehrstunde_netto: number | null
          tarif_needs_review: boolean
          tarif_netto: number | null
          tarif_reason: string | null
          tarif_type: string | null
          tarif_unit: string | null
          unterkunft_obergrenze: number | null
          unterkunft_option: string | null
          updated_at: string
          weekend_days: string[] | null
          zeitraum: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          besonderheiten?: string | null
          billing_model?:
            | Database["public"]["Enums"]["billing_model_enum"]
            | null
          company?: string | null
          completed_at?: string | null
          created_at?: string
          customer_city?: string | null
          customer_confirmation_at?: string | null
          customer_confirmation_given?: boolean | null
          customer_confirmation_text?: string | null
          customer_email: string
          customer_house_number?: string | null
          customer_invoice_id?: string | null
          customer_invoice_status?:
            | Database["public"]["Enums"]["invoice_status"]
            | null
          customer_name: string
          customer_phone: string
          customer_postal_code?: string | null
          customer_street?: string | null
          customer_terms_text?: string | null
          customer_terms_version?: string | null
          einsatzort: string
          fahrzeugtyp: string
          fuehrerscheinklasse?: string
          holiday_days?: string[] | null
          id?: string
          is_test?: boolean
          kosten_uebersicht?: Json | null
          maschinenbedienung?: string | null
          nachricht: string
          payout_status?: string | null
          sent_at?: string | null
          status?: string
          subcontractor_invoice_id?: string | null
          subcontractor_invoice_status?:
            | Database["public"]["Enums"]["invoice_status"]
            | null
          tarif_label?: string | null
          tarif_mehrstunde_netto?: number | null
          tarif_needs_review?: boolean
          tarif_netto?: number | null
          tarif_reason?: string | null
          tarif_type?: string | null
          tarif_unit?: string | null
          unterkunft_obergrenze?: number | null
          unterkunft_option?: string | null
          updated_at?: string
          weekend_days?: string[] | null
          zeitraum: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          besonderheiten?: string | null
          billing_model?:
            | Database["public"]["Enums"]["billing_model_enum"]
            | null
          company?: string | null
          completed_at?: string | null
          created_at?: string
          customer_city?: string | null
          customer_confirmation_at?: string | null
          customer_confirmation_given?: boolean | null
          customer_confirmation_text?: string | null
          customer_email?: string
          customer_house_number?: string | null
          customer_invoice_id?: string | null
          customer_invoice_status?:
            | Database["public"]["Enums"]["invoice_status"]
            | null
          customer_name?: string
          customer_phone?: string
          customer_postal_code?: string | null
          customer_street?: string | null
          customer_terms_text?: string | null
          customer_terms_version?: string | null
          einsatzort?: string
          fahrzeugtyp?: string
          fuehrerscheinklasse?: string
          holiday_days?: string[] | null
          id?: string
          is_test?: boolean
          kosten_uebersicht?: Json | null
          maschinenbedienung?: string | null
          nachricht?: string
          payout_status?: string | null
          sent_at?: string | null
          status?: string
          subcontractor_invoice_id?: string | null
          subcontractor_invoice_status?:
            | Database["public"]["Enums"]["invoice_status"]
            | null
          tarif_label?: string | null
          tarif_mehrstunde_netto?: number | null
          tarif_needs_review?: boolean
          tarif_netto?: number | null
          tarif_reason?: string | null
          tarif_type?: string | null
          tarif_unit?: string | null
          unterkunft_obergrenze?: number | null
          unterkunft_option?: string | null
          updated_at?: string
          weekend_days?: string[] | null
          zeitraum?: string
        }
        Relationships: []
      }
      jobalarm_antworten: {
        Row: {
          antwort: string
          created_at: string
          fahrer_email: string
          id: string
          job_id: string
        }
        ComputedFields: never
        Insert: {
          antwort: string
          created_at?: string
          fahrer_email: string
          id?: string
          job_id: string
        }
        Update: {
          antwort?: string
          created_at?: string
          fahrer_email?: string
          id?: string
          job_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobalarm_antworten_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      jobalarm_fahrer: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      page_views: {
        Row: {
          created_at: string
          id: string
          referrer: string | null
          route: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          referrer?: string | null
          route: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          referrer?: string | null
          route?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      test_identities: {
        Row: {
          created_at: string
          created_by: string | null
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      web_vitals: {
        Row: {
          created_at: string
          id: string
          metric_name: string
          metric_value: number
          rating: string | null
          route: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metric_name: string
          metric_value: number
          rating?: string | null
          route: string
        }
        Update: {
          created_at?: string
          id?: string
          metric_name?: string
          metric_value?: number
          rating?: string | null
          route?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_assign_driver: {
        Args: {
          _driver_id: string
          _end_date?: string
          _job_id: string
          _note?: string
          _rate_type?: string
          _rate_value?: number
          _start_date?: string
        }
        Returns: string
      }
      admin_cancel_assignment: {
        Args: { _assignment_id: string; _reason?: string }
        Returns: boolean
      }
      admin_confirm_assignment: {
        Args: { _assignment_id: string }
        Returns: boolean
      }
      admin_delete_access_allowed: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      admin_delete_driver: {
        Args: { _confirm_email: string; _driver_id: string }
        Returns: Json
      }
      admin_delete_job: {
        Args: { _confirm_email: string; _job_id: string }
        Returns: Json
      }
      admin_get_job: {
        Args: { _job_id: string }
        Returns: {
          approved_at: string | null
          approved_by: string | null
          besonderheiten: string | null
          billing_model:
            | Database["public"]["Enums"]["billing_model_enum"]
            | null
          company: string | null
          completed_at: string | null
          created_at: string
          customer_city: string | null
          customer_confirmation_at: string | null
          customer_confirmation_given: boolean | null
          customer_confirmation_text: string | null
          customer_email: string
          customer_house_number: string | null
          customer_invoice_id: string | null
          customer_invoice_status:
            | Database["public"]["Enums"]["invoice_status"]
            | null
          customer_name: string
          customer_phone: string
          customer_postal_code: string | null
          customer_street: string | null
          customer_terms_text: string | null
          customer_terms_version: string | null
          einsatzort: string
          fahrzeugtyp: string
          fuehrerscheinklasse: string
          holiday_days: string[] | null
          id: string
          is_test: boolean
          kosten_uebersicht: Json | null
          maschinenbedienung: string | null
          nachricht: string
          payout_status: string | null
          sent_at: string | null
          status: string
          subcontractor_invoice_id: string | null
          subcontractor_invoice_status:
            | Database["public"]["Enums"]["invoice_status"]
            | null
          tarif_label: string | null
          tarif_mehrstunde_netto: number | null
          tarif_needs_review: boolean
          tarif_netto: number | null
          tarif_reason: string | null
          tarif_type: string | null
          tarif_unit: string | null
          unterkunft_obergrenze: number | null
          unterkunft_option: string | null
          updated_at: string
          weekend_days: string[] | null
          zeitraum: string
        }
        SetofOptions: {
          from: "*"
          to: "job_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_job_customer_mails: {
        Args: { _job_id: string }
        Returns: {
          content_sha256: string
          html: string
          id: string
          provider_message_id: string
          recipient: string
          sent_at: string
          source: string
          status: string
          subject: string
          template: string
          text_body: string
        }[]
      }
      admin_mark_no_show:
        | {
            Args: { _assignment_id: string; _reason?: string }
            Returns: boolean
          }
        | {
            Args: {
              _assignment_id: string
              _override_fee_eur?: number
              _reason?: string
            }
            Returns: boolean
          }
      admin_mark_old_jobs_completed: {
        Args: { _days_old?: number }
        Returns: Json
      }
      admin_preview_no_show_fee: {
        Args: { _rate_type: string; _rate_value: number; _starts_at: string }
        Returns: {
          fee_cents: number
          tier: string
        }[]
      }
      admin_reset_jobs_by_email: { Args: { _email: string }; Returns: Json }
      admin_test_archive_job: {
        Args: { _admin_email: string; _confirm_email: string; _id: string }
        Returns: Json
      }
      admin_test_purge: {
        Args: {
          _admin_email: string
          _confirm_email: string
          _confirm_text: string
          _id: string
          _kind: string
        }
        Returns: Json
      }
      admin_test_purge_preview: {
        Args: { _id: string; _kind: string }
        Returns: Json
      }
      admin_update_job_contact: {
        Args: {
          _ansprechpartner: string
          _city: string
          _email: string
          _firma_oder_name: string
          _house: string
          _job_id: string
          _phone: string
          _postal: string
          _street: string
        }
        Returns: boolean
      }
      assign_admin_role: { Args: { _user_id: string }; Returns: undefined }
      binding_offer_source: {
        Args: { _assignment_id: string; _job_id: string }
        Returns: Json
      }
      calc_no_show_fee_cents: {
        Args: { _rate_type: string; _rate_value: number; _starts_at: string }
        Returns: {
          fee_cents: number
          tier: string
        }[]
      }
      cleanup_old_admin_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      ensure_job_assignment: {
        Args: { p_driver_id: string; p_job_id: string }
        Returns: undefined
      }
      is_admin: { Args: { user_uuid: string }; Returns: boolean }
      is_admin_user:
        | { Args: Record<PropertyKey, never>; Returns: boolean }
        | { Args: { user_uuid?: string }; Returns: boolean }
      is_test_email: { Args: { _email: string }; Returns: boolean }
      log_job_mail: {
        Args: {
          p_driver_snapshot?: Json
          p_email: string
          p_error?: string
          p_fahrer_id: string
          p_job_request_id: string
          p_mail_template?: string
          p_meta?: Json
          p_reply_to?: string
          p_status: string
          p_subject?: string
        }
        Returns: undefined
      }
      submit_job_request: {
        Args: {
          _besonderheiten?: string
          _company?: string
          _customer_email: string
          _customer_name: string
          _customer_phone: string
          _einsatzort: string
          _fahrzeugtyp: string
          _fuehrerscheinklasse?: string
          _nachricht: string
          _zeitraum: string
        }
        Returns: string
      }
      subscribe_to_job_alerts: { Args: { _email: string }; Returns: string }
      test_purge_active: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      billing_model_enum: "direct" | "agency"
      invoice_status: "draft" | "sent" | "paid" | "overdue" | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      billing_model_enum: ["direct", "agency"],
      invoice_status: ["draft", "sent", "paid", "overdue", "cancelled"],
    },
  },
} as const
