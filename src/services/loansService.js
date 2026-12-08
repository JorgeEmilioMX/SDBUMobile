import { apiFetch } from '../utils/apiFetch';

/** Solicita el préstamo de un libro con fecha estimada de devolución. */
export function requestLoan({ bookId, userId, fechaDevolucionEstimada }) {
  const payload = { bookId, fechaDevolucionEstimada };
  if (userId) {
    payload.userId = Number(userId);
  }
  return apiFetch('/api/loans/books', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** Lista los préstamos registrados con filtro opcional por estatus (PRESTADO | DEVUELTO). */
export function getLoans({ estatus = '' } = {}) {
  const params = new URLSearchParams();
  if (estatus) params.set('estatus', estatus);
  const query = params.toString();
  return apiFetch(`/api/loans/books${query ? `?${query}` : ''}`);
}

/** Registra la devolución de un préstamo activo (ADMIN). */
export function returnLoan(loanId, { observaciones = '' } = {}) {
  return apiFetch(`/api/loans/books/${loanId}/return`, {
    method: 'PATCH',
    body: JSON.stringify({ observaciones }),
  });
}
