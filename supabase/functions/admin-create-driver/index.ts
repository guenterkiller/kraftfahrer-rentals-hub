import { verifyAdminAuth, createCorsHeaders } from '../_shared/admin-auth.ts';
import { handleCreateDriver } from './handler.ts';

const corsHeaders = createCorsHeaders();

Deno.serve((req) => handleCreateDriver(req, { corsHeaders, verifyAdminAuth }));
