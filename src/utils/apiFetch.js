import { clearSession, getToken } from './storage';

const RAW_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  '';
const BASE_URL = RAW_BASE_URL.replace(/\/$/, '');
const APP_TOKEN = process.env.EXPO_PUBLIC_API_APP_TOKEN || '';

let unauthorizedHandler = null;
let forbiddenHandler = null;

/** Registra el callback que limpia la sesión y redirige al Login ante un error 401. */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

/** Registra el callback para mostrar alerta o vista de Acceso Restringido ante un 403. */
export function setForbiddenHandler(handler) {
  forbiddenHandler = handler;
}

/** Convierte el arreglo de errores de validación de la API en un mapa por campo. */
export function mapFieldErrors(errors) {
  if (!Array.isArray(errors)) return {};
  return errors.reduce((acc, item) => {
    if (item?.campo && item?.mensaje) {
      acc[item.campo] = item.mensaje;
    }
    return acc;
  }, {});
}

/** Error estructurado de la API con estatus HTTP, código interno y errores por campo. */
export class ApiError extends Error {
  /** Inicializa una instancia de ApiError con detalles de respuesta HTTP. */
  constructor(message, { status = 500, code = 'UNKNOWN_ERROR', errors = [] } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = Array.isArray(errors) ? errors : [];
    this.fieldErrors = mapFieldErrors(this.errors);
  }
}

/**
 * Cliente HTTP genérico para Expo con doble JWT (x-api-token y Authorization Bearer).
 * Gestiona explícitamente respuestas 400, 401, 403, 404, 409, 429 y 500.
 */
export async function apiFetch(endpoint, options = {}) {
  const token = await getToken();
  const headers = {
    'Content-Type': 'application/json',
    'x-api-token': APP_TOKEN,
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. Verifica tu conexión a internet.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (response.status === 401) {
    const isLoginEndpoint = endpoint.startsWith('/api/auth/login');
    if (!isLoginEndpoint) {
      await clearSession();
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      }
    }
    throw new ApiError(
      data?.message || 'Sesión expirada o no autorizada. Inicia sesión nuevamente.',
      { status: 401, code: data?.code || 'UNAUTHORIZED', errors: data?.errors }
    );
  }

  if (response.status === 403) {
    const message =
      data?.message || 'Acceso restringido: no tienes permisos para realizar esta acción.';
    if (typeof forbiddenHandler === 'function') {
      forbiddenHandler(message);
    }
    throw new ApiError(message, {
      status: 403,
      code: data?.code || 'FORBIDDEN',
      errors: data?.errors,
    });
  }

  if (response.status === 404) {
    throw new ApiError(data?.message || 'Recurso no encontrado.', {
      status: 404,
      code: data?.code || 'NOT_FOUND',
      errors: data?.errors,
    });
  }

  if (response.status === 409) {
    throw new ApiError(
      data?.message || 'Conflicto con el estado actual del recurso.',
      { status: 409, code: data?.code || 'CONFLICT', errors: data?.errors }
    );
  }

  if (response.status === 429) {
    throw new ApiError(
      data?.message || 'Demasiadas peticiones. Por favor espera unos segundos antes de reintentar.',
      { status: 429, code: data?.code || 'RATE_LIMIT', errors: data?.errors }
    );
  }

  if (response.status === 400) {
    throw new ApiError(
      data?.message || 'Datos inválidos. Revisa los campos ingresados.',
      { status: 400, code: data?.code || 'BAD_REQUEST', errors: data?.errors }
    );
  }

  if (!response.ok) {
    throw new ApiError(data?.message || `Error interno del servidor (${response.status}).`, {
      status: response.status,
      code: data?.code || 'SERVER_ERROR',
      errors: data?.errors,
    });
  }

  return data;
}
