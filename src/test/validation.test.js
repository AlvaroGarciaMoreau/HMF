import { describe, expect, it } from 'vitest';
import {
  evaluatePasswordStrength,
  isValidEmail,
  mapFirebaseAuthError,
  validateActividadPayload,
  validateRegistroPayload,
} from '../utils/validation';

describe('validation utilities', () => {
  it('valida correos electrónicos correctamente', () => {
    expect(isValidEmail('usuario@hmfk.moreausoft.com')).toBe(true);
    expect(isValidEmail('  test+1@ejemplo.es  ')).toBe(true);
    expect(isValidEmail('sin-arroba')).toBe(false);
    expect(isValidEmail('mal@dominio')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });

  it('evalúa la fortaleza de contraseña', () => {
    expect(evaluatePasswordStrength('12345').isStrong).toBe(false);
    expect(evaluatePasswordStrength('password1').isStrong).toBe(false);
    expect(evaluatePasswordStrength('Segura123').isStrong).toBe(true);
    expect(evaluatePasswordStrength('MuySegura123!').label).toBe('Muy segura');
  });

  it('valida payload de actividad (Qué se hizo) y aplica saneado/límites', () => {
    const ok = validateActividadPayload({
      nombre: '  Romántico  ',
      colorEtiqueta: '#4F46E5',
    });
    expect(ok.valid).toBe(true);
    expect(ok.data).toEqual({
      nombre: 'Romántico',
      colorEtiqueta: '#4f46e5',
    });

    expect(
      validateActividadPayload({ nombre: '   ', colorEtiqueta: '#4f46e5' }).valid
    ).toBe(false);
    expect(
      validateActividadPayload({ nombre: 'Romántico', colorEtiqueta: 'azul' }).valid
    ).toBe(false);
  });

  it('valida payload de registro (veces) con qué se hizo, porno y hora opcional', () => {
    const ok = validateRegistroPayload({
      fecha: '2026-12-27',
      hora: '22:30',
      actividadId: 'a1',
      actividadNombre: 'Romántico',
      porno: true,
      descripcion: 'Noche tranquila en casa',
    });
    expect(ok.valid).toBe(true);
    expect(ok.data.porno).toBe(true);

    const okSinHora = validateRegistroPayload({
      fecha: '2026-12-27',
      hora: '',
      actividadId: 'a1',
      actividadNombre: 'Romántico',
      descripcion: '',
    });
    expect(okSinHora.valid).toBe(true);
    expect(okSinHora.data.porno).toBe(false);

    expect(
      validateRegistroPayload({
        fecha: '27-12-2026',
        hora: '',
        actividadId: 'a1',
        actividadNombre: 'Romántico',
      }).valid
    ).toBe(false);

    expect(
      validateRegistroPayload({
        fecha: '2026-12-27',
        hora: '25:99',
        actividadId: 'a1',
        actividadNombre: 'Romántico',
      }).valid
    ).toBe(false);
  });

  it('evita enumeración de usuarios en errores de autenticación', () => {
    const msgWrongPass = mapFirebaseAuthError({ code: 'auth/wrong-password' });
    const msgNotFound = mapFirebaseAuthError({ code: 'auth/user-not-found' });
    const msgInvalidCred = mapFirebaseAuthError({ code: 'auth/invalid-credential' });
    expect(msgWrongPass).toBe(msgNotFound);
    expect(msgWrongPass).toBe(msgInvalidCred);
  });

  it('traduce errores específicos de Google Sign-In al español', () => {
    expect(mapFirebaseAuthError({ code: 'auth/popup-closed-by-user' })).toMatch(/Google/i);
    expect(mapFirebaseAuthError({ code: 'auth/account-exists-with-different-credential' })).toMatch(
      /correo y contraseña/i
    );
  });
});
