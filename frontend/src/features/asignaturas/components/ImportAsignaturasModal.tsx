import { useEffect, useState } from 'react';
import { asignaturasApi } from '../api/asignaturas';
import type { Asignatura } from '../types';
import { AppIcon } from '../../../shared/components/AppIcon';

type Props = { open: boolean; onClose: () => void; onImported: () => void };

export default function ImportAsignaturasModal({ open, onClose, onImported }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: Asignatura[]; error: string | null } | null>(null);

  useEffect(() => {
    if (open) { setFile(null); setResult(null); }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleImport = async () => {
    if (!file) return;
    setImporting(true); setResult(null);
    try {
      const res = await asignaturasApi.importCsv(file);
      setResult({ imported: res.data, error: null });
      onImported();
    } catch (err: any) {
      setResult({ imported: [], error: err?.response?.data?.message || 'No se ha podido importar el archivo' });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/60 p-4 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="import-title" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-navy-950" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h3 id="import-title" className="text-lg font-bold text-navy-900 dark:text-white">Importar asignaturas</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Crea muchas asignaturas de una vez desde un CSV.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-navy-900"><AppIcon name="x" className="h-5 w-5" /></button>
        </div>

        <div className="mb-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-navy-900 dark:text-slate-300">
          <p className="mb-2 font-semibold">Columnas (separadas por <code>;</code>)</p>
          <code className="block overflow-x-auto rounded-lg bg-white px-3 py-2 text-xs dark:bg-navy-950">nombre;siglas;descripcion;url;aula;grado</code>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Obligatorias: <strong>nombre</strong> y <strong>siglas</strong>. En <strong>grado</strong> puedes poner su nombre o id; si lo dejas vacío se usa el primer grado.
            La primera fila es la cabecera. Si alguna fila es inválida no se importa ninguna.
          </p>
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-4 py-6 text-center transition hover:border-sky-400 hover:bg-sky-50/50 dark:border-navy-800 dark:hover:bg-navy-900">
          <AppIcon name="upload" className="h-6 w-6 text-sky-500" />
          <span className="text-sm font-semibold text-navy-900 dark:text-white">{file ? file.name : 'Elige un archivo .csv'}</span>
          <span className="text-xs text-slate-500">Máximo 500 filas</span>
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>

        {result?.error && <div role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">{result.error}</div>}
        {result && result.imported.length > 0 && (
          <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300">
            <p className="font-semibold">{result.imported.length} asignatura(s) importada(s)</p>
            <ul className="mt-1 max-h-32 list-disc overflow-y-auto pl-5 text-xs">
              {result.imported.map((a) => <li key={a.id}>{a.nombre} [{a.siglas}] · {a.gradoNombre}</li>)}
            </ul>
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-900">{result?.imported.length ? 'Hecho' : 'Cancelar'}</button>
          <button type="button" onClick={handleImport} disabled={!file || importing} className="rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-50">{importing ? 'Importando…' : 'Importar'}</button>
        </div>
      </div>
    </div>
  );
}
