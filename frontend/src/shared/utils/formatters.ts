/**
 * Formatters compartidos para toda la aplicación
 * Proporciona funciones consistentes de formato de fechas en español
 */

/**
 * Formatea una fecha en formato: dd MMM yyyy (ej: 08 may 2026)
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Formatea una fecha con hora: dd MMM yyyy HH:mm (ej: 08 may 2026 14:30)
 */
export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Formatea una fecha con hora completa: dd/MM/yyyy HH:mm:ss (ej: 08/05/2026 14:30:45)
 */
export function formatFullDateTime(dateStr: string): string {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleString('es-ES');
  } catch {
    return dateStr;
  }
}

/**
 * Formatea solo la hora: HH:mm (ej: 14:30)
 */
export function formatTime(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${mins}`;
  } catch {
    return dateStr;
  }
}
