import { describe, expect, it } from 'vitest';
import { loadAdminContact, validateAdminContact } from '../adminContact';
describe('Getrennte Firma und Ansprechpartner', () => {
  it('lädt Firma unabhängig vom Ansprechpartner', () => {
    expect(loadAdminContact({ company: 'TEST GmbH', customer_name: 'TEST Kontakt' })).toEqual({ company: 'TEST GmbH', contact: 'TEST Kontakt' });
  });
  it('erfindet bei fehlender Firma keine Firma aus dem Ansprechpartner', () => {
    expect(loadAdminContact({ company: null, customer_name: 'TEST Kontakt' })).toEqual({ company: '', contact: 'TEST Kontakt' });
  });
});

describe('Kontaktkorrektur ohne vollständige Rechnungsanschrift', () => {
  it('erlaubt eine geänderte E-Mail trotz fehlender Anschrift und Telefonnummer', () => {
    expect(validateAdminContact({ postal: '', phone: '', email: 'neu@example.test' }).canSave).toBe(true);
  });

  it('verlangt weiterhin mindestens eine Kontaktmöglichkeit', () => {
    expect(validateAdminContact({ postal: '', phone: '', email: '' }).canSave).toBe(false);
  });

  it('prüft eine eingetragene PLZ weiterhin auf fünf Ziffern', () => {
    expect(validateAdminContact({ postal: '123', phone: '', email: 'neu@example.test' }).canSave).toBe(false);
    expect(validateAdminContact({ postal: '12345', phone: '', email: 'neu@example.test' }).canSave).toBe(true);
  });
});
