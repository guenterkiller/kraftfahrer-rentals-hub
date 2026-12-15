/** Keep company and contact person independent; never infer company from a person's name. */
export function loadAdminContact(job: { company?: string | null; customer_name?: string | null }) {
  return { company: job.company?.trim() || '', contact: job.customer_name?.trim() || '' };
}

/** Eine Kontaktkorrektur darf nicht an einer vollständigen Rechnungsanschrift scheitern. */
export function validateAdminContact(data: { postal: string; phone: string; email: string }) {
  const postalOk = !data.postal.trim() || /^\d{5}$/.test(data.postal.trim());
  const hasContactWay = !!data.phone.trim() || !!data.email.trim();
  return { postalOk, hasContactWay, canSave: postalOk && hasContactWay };
}
