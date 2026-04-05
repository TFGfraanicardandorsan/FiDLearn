import React from 'react';

interface EventItem { id: string; title: string; date: string; type: string; asignatura: string }

function formatDateForICS(dateStr: string) {
  return dateStr.replace(/-/g, '');
}

function buildICS(events: EventItem[]) {
  const header = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FiDLearn//EN'].join('\r\n');
  const footer = '\r\nEND:VCALENDAR';
  const vevents = events.map(ev => {
    const dtstart = formatDateForICS(ev.date);
    const dt = new Date(ev.date + 'T00:00:00');
    const next = new Date(dt.getTime() + 24 * 60 * 60 * 1000);
    const dtend = next.toISOString().slice(0, 10).replace(/-/g, '');
    const uid = `${ev.id}@fidlearn.local`;
    return [
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `SUMMARY:${ev.title.replace(/\n/g, ' ')}`,
      `DTSTART;VALUE=DATE:${dtstart}`,
      `DTEND;VALUE=DATE:${dtend}`,
      `DESCRIPTION:Tipo=${ev.type} - ${ev.asignatura}`,
      'END:VEVENT'
    ].join('\r\n');
  }).join('\r\n');
  return header + '\r\n' + vevents + footer;
}

export default function ExportCalendarModal(props: { open: boolean; onClose: () => void; events: EventItem[] }) {
  const { open, onClose, events } = props;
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
      try { downloadICS(); } catch (e) {}
      setImporter('google');
      return;
    }
    try { downloadICS(); } catch (e) {}
    try { w.focus(); } catch (e) {}
    setImporter(null);
  }

  function openOutlookImport() {
    const w = window.open('https://outlook.live.com/calendar/0/deeplink/compose', '_blank');
    if (!w) {
      alert('No se pudo abrir Outlook. Revisa el bloqueador de popups.');
      try { downloadICS(); } catch (e) {}
      setImporter('outlook');
      return;
    }
    try { downloadICS(); } catch (e) {}
    try { w.focus(); } catch (e) {}
    setImporter(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/60 dark:bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="z-10 w-full max-w-lg p-6 rounded-lg shadow-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
        <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">Exportar calendario</h3>
        <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">Descarga un archivo <span className="font-medium">.ics</span> con todos tus eventos. Puedes importarlo en Google Calendar, Outlook o Apple Calendar.</p>

        <div className="flex flex-wrap gap-3">
          <button onClick={downloadICS} className="inline-flex items-center gap-2 px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-700 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">Descargar .ics</button>
          <button onClick={openGoogleImport} className="inline-flex items-center gap-2 px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">Importar en Google</button>
          <button onClick={openOutlookImport} className="inline-flex items-center gap-2 px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">Importar en Outlook</button>
        </div>

        {importer && (
          <div className="mt-4 p-4 rounded border border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            {importer === 'google' ? (
              <>
                <p className="text-sm text-gray-800 dark:text-gray-200">Se ha descargado el archivo <span className="font-medium">.ics</span>. Para importarlo en Google Calendar:</p>
                <ol className="text-sm list-decimal ml-5 mt-2 text-gray-700 dark:text-gray-300">
                  <li>Abre <strong>Google Calendar</strong>.</li>
                  <li>Haz clic en el icono de engranaje → <em>Configuración</em> → <em>Importar y exportar</em>.</li>
                  <li>En <em>Importar</em>, selecciona el archivo <span className="font-medium">fidlearn-calendar.ics</span> que acabas de descargar y el calendario destino.</li>
                  <li>Haz clic en <em>Importar</em>.</li>
                </ol>
                <div className="mt-3">
                  <button onClick={() => { const w = window.open('https://calendar.google.com/calendar/u/0/r/settings/import', '_blank'); if (!w) alert('No se pudo abrir Google Calendar. Revisa el bloqueador de popups.'); }} className="inline-flex items-center gap-2 px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700">Abrir importador de Google</button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-gray-800 dark:text-gray-200">Se ha descargado el archivo <span className="font-medium">.ics</span>. Para importarlo en Outlook (web):</p>
                <ol className="text-sm list-decimal ml-5 mt-2 text-gray-700 dark:text-gray-300">
                  <li>Abre <strong>Outlook</strong> web.</li>
                  <li>Ve a Calendario → Importar calendario.</li>
                  <li>Sube el archivo <span className="font-medium">fidlearn-calendar.ics</span> y sigue las instrucciones.</li>
                </ol>
                <div className="mt-3">
                  <button onClick={() => { const w = window.open('https://outlook.live.com/calendar/0/deeplink/compose', '_blank'); if (!w) alert('No se pudo abrir Outlook. Revisa el bloqueador de popups.'); }} className="inline-flex items-center gap-2 px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700">Abrir Outlook</button>
                </div>
              </>
            )}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="text-sm text-gray-600 dark:text-gray-300 hover:underline">Cerrar</button>
        </div>
      </div>
    </div>
  );
}
