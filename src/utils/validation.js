import { FIELD_LIMITS } from './constants';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
const ISO_DATE_REGEX = /^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
const TIME_24H_REGEX = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

export function sanitizeText(value, maxLength = FIELD_LIMITS.DESCRIPCION_MAX) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  return trimmed.length >= 3 && trimmed.length <= FIELD_LIMITS.EMAIL_MAX && EMAIL_REGEX.test(trimmed);
}

export function evaluatePasswordStrength(password) {
  const value = typeof password === 'string' ? password : '';
  const checks = {
    minLength: value.length >= FIELD_LIMITS.PASSWORD_MIN,
    hasUpper: /[A-Z]/.test(value),
    hasLower: /[a-z]/.test(value),
    hasNumber: /\d/.test(value),
    hasSymbol: /[^A-Za-z0-9]/.test(value),
  };

  const score = Object.values(checks).filter(Boolean).length;
  const isStrong =
    checks.minLength && checks.hasUpper && checks.hasLower && checks.hasNumber;

  let label = 'Débil';
  if (score >= 5) label = 'Muy segura';
  else if (isStrong) label = 'Segura';
  else if (score >= 3) label = 'Media';

  return { checks, score, isStrong, label };
}

export function validatePersonaPayload({ nombre, alias = '', colorEtiqueta }) {
  const cleanNombre = sanitizeText(nombre, FIELD_LIMITS.NOMBRE_MAX);
  const cleanAlias = sanitizeText(alias, FIELD_LIMITS.ALIAS_MAX);
  const cleanColor = typeof colorEtiqueta === 'string' ? colorEtiqueta.trim().toLowerCase() : '';

  if (!cleanNombre) {
    return { valid: false, error: 'Introduce el nombre de la persona.' };
  }
  if (cleanNombre.length > FIELD_LIMITS.NOMBRE_MAX) {
    return {
      valid: false,
      error: `El nombre no puede superar ${FIELD_LIMITS.NOMBRE_MAX} caracteres.`,
    };
  }
  if (cleanAlias.length > FIELD_LIMITS.ALIAS_MAX) {
    return {
      valid: false,
      error: `El alias no puede superar ${FIELD_LIMITS.ALIAS_MAX} caracteres.`,
    };
  }
  if (!HEX_COLOR_REGEX.test(cleanColor)) {
    return { valid: false, error: 'Selecciona un color de etiqueta válido.' };
  }

  return {
    valid: true,
    data: {
      nombre: cleanNombre,
      alias: cleanAlias,
      colorEtiqueta: cleanColor,
    },
  };
}

export function validateRegistroPayload({ fecha, hora = '', personaId, personaNombre, descripcion = '' }) {
  const cleanFecha = typeof fecha === 'string' ? fecha.trim() : '';
  const cleanHora = typeof hora === 'string' ? hora.trim() : '';
  const cleanPersonaId = typeof personaId === 'string' ? personaId.trim() : '';
  const cleanPersonaNombre = sanitizeText(personaNombre, FIELD_LIMITS.NOMBRE_MAX);
  const cleanDescripcion = sanitizeText(descripcion, FIELD_LIMITS.DESCRIPCION_MAX);

  if (!ISO_DATE_REGEX.test(cleanFecha)) {
    return { valid: false, error: 'Selecciona una fecha válida (AAAA-MM-DD).' };
  }
  if (cleanHora !== '' && !TIME_24H_REGEX.test(cleanHora)) {
    return { valid: false, error: 'La hora debe tener el formato HH:MM (24h) o quedar vacía.' };
  }
  if (!cleanPersonaId || !cleanPersonaNombre) {
    return { valid: false, error: 'Selecciona con quién fue el registro o añade una nueva persona.' };
  }
  if (cleanDescripcion.length > FIELD_LIMITS.DESCRIPCION_MAX) {
    return {
      valid: false,
      error: `Las observaciones no pueden superar ${FIELD_LIMITS.DESCRIPCION_MAX} caracteres.`,
    };
  }

  return {
    valid: true,
    data: {
      fecha: cleanFecha,
      hora: cleanHora,
      personaId: cleanPersonaId,
      personaNombre: cleanPersonaNombre,
      descripcion: cleanDescripcion,
    },
  };
}

/**
 * Traduce códigos de error de Firebase Auth a mensajes claros en español
 * evitando filtrar información sensible (protección frente a enumeración de cuentas).
 */
export function mapFirebaseAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo electrónico o contraseña incorrectos.';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta registrada con este correo electrónico.';
    case 'auth/weak-password':
      return 'La contraseña es demasiado débil. Usa al menos 8 caracteres con mayúsculas, minúsculas y números.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos en poco tiempo. Espera unos minutos antes de volver a intentarlo.';
    case 'auth/network-request-failed':
      return 'Error de conexión. Comprueba tu acceso a internet e inténtalo de nuevo.';
    case 'auth/user-disabled':
      return 'Esta cuenta ha sido deshabilitada. Contacta con el administrador.';
    case 'auth/requires-recent-login':
      return 'Por seguridad, vuelve a iniciar sesión para realizar esta operación.';
    case 'auth/popup-closed-by-user':
      return 'Se cerró la ventana de acceso de Google antes de completar el inicio de sesión.';
    case 'auth/cancelled-popup-request':
      return 'Se canceló la solicitud anterior de acceso con Google. Inténtalo de nuevo.';
    case 'auth/popup-blocked':
      return 'El navegador bloqueó la ventana emergente de Google. Permite ventanas emergentes e inténtalo de nuevo.';
    case 'auth/account-exists-with-different-credential':
      return 'Ya existe una cuenta registrada con ese correo usando correo y contraseña. Inicia sesión con tu contraseña.';
    case 'auth/unauthorized-domain':
      return 'Este dominio no está autorizado en Firebase Authentication.';
    case 'auth/operation-not-allowed':
      return 'El acceso con Google no está habilitado todavía en Firebase.';
    default:
      return 'No se pudo completar la operación. Inténtalo de nuevo en unos instantes.';
  }
}
