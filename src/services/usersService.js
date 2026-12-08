import { apiFetch } from '../utils/apiFetch';

/** Lista los usuarios del equipo con filtros opcionales de búsqueda, rol y estatus (ADMIN). */
export function getUsers({ search = '', rol = '', activo = '' } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (rol) params.set('rol', rol);
  if (activo !== '') params.set('activo', activo);
  const query = params.toString();
  return apiFetch(`/api/users${query ? `?${query}` : ''}`);
}

/** Cambia el rol de un usuario entre USER y ADMIN (ADMIN). */
export function updateUserRole(id, rol) {
  return apiFetch(`/api/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ rol }),
  });
}

/** Activa o desactiva un usuario del sistema (ADMIN). */
export function updateUserStatus(id, activo) {
  return apiFetch(`/api/users/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ activo }),
  });
}
