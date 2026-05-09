import React from 'react';
import type { CalendarExportEvent } from '../types';
import { formatDateForICS } from '../utils/formatDataForICS';

function buildICS(events: CalendarExportEvent[]) {
  const header = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FiDLearn//EN'].join('\r\n');
  const footer = '\r\nEND:VCALENDAR';
  const vevents = events.map((event) => {
    const dtstart = formatDateForICS(event.date);
    const dt = new Date(`${event.date}T00:00:00`);
    const next = new Date(dt.getTime() + 24 * 60 * 60 * 1000);
    const dtend = next.toISOString().slice(0, 10).replace(/-/g, '');
    const uid = `${event.id}@fidlearn.local`;
    return [
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `SUMMARY:${event.title.replace(/\n/g, ' ')}`,
      `DTSTART;VALUE=DATE:${dtstart}`,
      `DTEND;VALUE=DATE:${dtend}`,
      `DESCRIPTION:Tipo=${event.type} - ${event.asignatura}`,
      'END:VEVENT',
    ].join('\r\n');
  }).join('\r\n');
  return header + '\r\n' + vevents + footer;
}

type ExportCalendarModalProps = {
  open: boolean;
  onClose: () => void;
  events: CalendarExportEvent[];
};

export default function ExportCalendarModal({ open, onClose, events }: ExportCalendarModalProps) {
  const [importer, setImporter] = React.useState<null | 'google' | 'outlook'>(null);

  if (!open) return null;

  function downloadICS() {
    const content = buildICS(events);
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fidlearn-calendar.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function openGoogleImport() {
    const w = window.open('https://calendar.google.com/calendar/u/0/r/settings/import', '_blank');
    if (!w) {
      alert('No se pudo abrir Google Calendar. Revisa el bloqueador de popups.');
      try { downloadICS(); } catch { }
      setImporter('google');
      return;
    }
    try { downloadICS(); } catch {}
    try { w.focus(); } catch {}
    setImporter(null);
  }

  function openOutlookImport() {
    const w = window.open('https://outlook.live.com/calendar/0/deeplink/compose', '_blank');
    if (!w) {
      alert('No se pudo abrir Outlook. Revisa el bloqueador de popups.');
      try { downloadICS(); } catch {}
      setImporter('outlook');
      return;
    }
    try { downloadICS(); } catch {}
    try { w.focus(); } catch {}
    setImporter(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm dark:bg-black/70" onClick={onClose} />
      <div className="z-10 w-full max-w-lg rounded-lg border border-gray-100 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
        <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">Exportar calendario</h3>
        <p className="mb-4 text-sm text-gray-700 dark:text-gray-300">
          Descarga un archivo <span className="font-medium">.ics</span> con todos tus eventos. Puedes importarlo en Google Calendar, Outlook o Apple Calendar.
        </p>

        <div className="flex flex-wrap gap-3">
          <button onClick={downloadICS} className="inline-flex items-center gap-2 rounded bg-indigo-600 px-4 py-2 text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">Descargar .ics</button>
          <button onClick={openGoogleImport} className="inline-flex items-center gap-2 rounded border border-gray-200 bg-gray-100 px-4 py-2 text-gray-900 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700">Importar en Google</button>
          <button onClick={openOutlookImport} className="inline-flex items-center gap-2 rounded border border-gray-200 bg-gray-100 px-4 py-2 text-gray-900 transition hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700">Importar en Outlook</button>
        </div>

        {importer && (
          <div className="mt-4 rounded border border-dashed border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
            {importer === 'google' ? (
              <>
                <p className="text-sm text-gray-800 dark:text-gray-200">Se ha descargado el archivo <span className="font-medium">.ics</span>. Para importarlo en Google Calendar:</p>
                <ol className="mt-2 ml-5 list-decimal text-sm text-gray-700 dark:text-gray-300">
                  <li>Abre <strong>Google Calendar</strong>.</li>
                  <li>Haz clic en el icono de engranaje → <em>Configuración</em> → <em>Importar y exportar</em>.</li>
                  <li>En <em>Importar</em>, selecciona el archivo <span className="font-medium">fidlearn-calendar.ics</span> que acabas de descargar y el calendario destino.</li>
                  <li>Haz clic en <em>Importar</em>.</li>
                </ol>
                <div className="mt-3">
                  <button onClick={() => { const w = window.open('https://calendar.google.com/calendar/u/0/r/settings/import', '_blank'); if (!w) alert('No se pudo abrir Google Calendar. Revisa el bloqueador de popups.'); }} className="inline-flex items-center gap-2 rounded bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-700">Abrir importador de Google</button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-gray-800 dark:text-gray-200">Se ha descargado el archivo <span className="font-medium">.ics</span>. Para importarlo en Outlook (web):</p>
                <ol className="mt-2 ml-5 list-decimal text-sm text-gray-700 dark:text-gray-300">
                  <li>Abre <strong>Outlook</strong> web.</li>
                  <li>Ve a Calendario → Importar calendario.</li>
                  <li>Sube el archivo <span className="font-medium">fidlearn-calendar.ics</span> y sigue las instrucciones.</li>
                </ol>
                <div className="mt-3">
                  <button onClick={() => { const w = window.open('https://outlook.live.com/calendar/0/deeplink/compose', '_blank'); if (!w) alert('No se pudo abrir Outlook. Revisa el bloqueador de popups.'); }} className="inline-flex items-center gap-2 rounded bg-indigo-600 px-3 py-2 text-white hover:bg-indigo-700">Abrir Outlook</button>
                </div>
              </>
            )}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="text-sm text-gray-600 hover:underline dark:text-gray-300">Cerrar</button>
        </div>
      </div>
    </div>
  );
}
