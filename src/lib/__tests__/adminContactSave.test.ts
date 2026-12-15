import { beforeEach, describe, expect, it, vi } from 'vitest';

const { invoke, rpc, from } = vi.hoisted(() => ({ invoke: vi.fn(), rpc: vi.fn(), from: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke }, rpc, from } }));

import { adminContactNamesOk, saveAdminContact } from '@/lib/adminContactSave';

const payload = {
  jobId: 'job-1', cName: 'TEST GmbH', contact: 'Erika Probe', street: 'Teststraße', house: '1',
  postal: '12345', city: 'Teststadt', phone: '+49 000', contactEmail: 'neu@example.invalid',
};
const httpError = (status: number, body: unknown) =>
  Object.assign(new Error('Edge Function returned a non-2xx status code'), {
    context: new Response(JSON.stringify(body), { status }),
  });

describe('saveAdminContact', () => {
  beforeEach(() => { invoke.mockReset(); rpc.mockReset(); from.mockReset(); });

  it('E-Mail-Wechsel: ruft genau admin-update-contact mit dem erwarteten Schema auf, ohne RPC oder Tabellenzugriff', async () => {
    invoke.mockResolvedValue({ data: { success: true }, error: null });
    await expect(saveAdminContact(payload)).resolves.toBeUndefined();
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenCalledWith('admin-update-contact', { body: payload });
    expect(Object.keys(invoke.mock.calls[0][1].body).sort()).toEqual(
      ['cName', 'city', 'contact', 'contactEmail', 'house', 'jobId', 'phone', 'postal', 'street'],
    );
    expect(rpc).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalled();
  });

  it('Rollenverweigerung (403) wird als klarer Fehler gemeldet', async () => {
    invoke.mockResolvedValue({ data: null, error: httpError(403, { error: 'Forbidden' }) });
    await expect(saveAdminContact(payload)).rejects.toThrow('Keine Administratorberechtigung');
  });

  it('abgelaufene Anmeldung (401) wird als klarer Fehler gemeldet', async () => {
    invoke.mockResolvedValue({ data: null, error: httpError(401, { error: 'Invalid token' }) });
    await expect(saveAdminContact(payload)).rejects.toThrow('Anmeldung ist abgelaufen');
  });

  it('fachliche Ablehnung (400) zeigt die Servermeldung', async () => {
    invoke.mockResolvedValue({ data: null, error: httpError(400, { error: 'Firma und Ansprechpartner sind getrennt erforderlich' }) });
    await expect(saveAdminContact(payload)).rejects.toThrow('Firma und Ansprechpartner sind getrennt erforderlich');
  });

  it('Antwort ohne success gilt als Fehler', async () => {
    invoke.mockResolvedValue({ data: { success: false, error: 'kaputt' }, error: null });
    await expect(saveAdminContact(payload)).rejects.toThrow('kaputt');
  });
});

describe('adminContactNamesOk', () => {
  it('verlangt Firma und Ansprechpartner getrennt', () => {
    expect(adminContactNamesOk({ cName: 'TEST GmbH', contact: 'Erika Probe' })).toBe(true);
    expect(adminContactNamesOk({ cName: 'TEST GmbH', contact: ' ' })).toBe(false);
    expect(adminContactNamesOk({ cName: '', contact: 'Erika Probe' })).toBe(false);
  });
});
