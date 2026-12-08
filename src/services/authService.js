import { apiFetch } from '../utils/apiFetch';

/** Inicia sesión con email y password y retorna el token JWT junto al usuario. */
export function loginRequest({ email, password }) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

/** Registra un nuevo estudiante con rol USER por defecto. */
export function registerRequest({ nombre, matricula, email, password }) {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      nombre,
      matricula,
      email,
      password,
      rol: 'USER',
    }),
  });
}

/** Obtiene los datos del usuario autenticado para validar la sesión guardada. */
export function meRequest() {
  return apiFetch('/api/auth/me');
}
