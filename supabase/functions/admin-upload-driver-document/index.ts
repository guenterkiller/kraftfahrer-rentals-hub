import { verifyAdminAuth, createCorsHeaders } from '../_shared/admin-auth.ts';
import { DRIVER_DOCS_BUCKET } from '../_shared/storage-config.ts';
import { handleUploadDocument } from './handler.ts';

const corsHeaders = createCorsHeaders();

Deno.serve((req) => handleUploadDocument(req, { corsHeaders, bucket: DRIVER_DOCS_BUCKET, verifyAdminAuth }));
