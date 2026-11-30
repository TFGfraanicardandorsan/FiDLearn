import { useEffect, useState } from 'react';
import { seguimientoApi } from '../api/seguimiento';
import type { AlertaConfig } from '../types';

type Campo = { key: keyof AlertaConfig; label: string; hint: string; step?: number; min?: number; max?: number };

const GRUPOS: { titulo: string; campos: Campo[] }[] = [
  { titulo: 'Asistencia', campos: [
    { key: 'asistenciaAviso', label: 'Aviso por debajo de (%)', hint: 'Riesgo medio', min: 0, max: 100 },
    { key: 'asistenciaCritica', label: 'Crítico por debajo de (%)', hint: 'Riesgo alto', min: 0, max: 100 },
    { key: 'minClases', label: 'Clases mínimas registradas', hint: 'Antes no se valora la asistencia', min: 1 },
  ] },
  { titulo: 'Entregas', campos: [
    { key: 'vencidasAviso', label: 'Aviso con tareas vencidas sin entregar', hint: 'Riesgo medio', min: 1 },
    { key: 'vencidasCritico', label: 'Crítico con tareas vencidas sin entregar', hint: 'Riesgo alto', min: 1 },
  ] },
  { titulo: 'Rendimiento', campos: [
    { key: 'notaAprobado', label: 'Nota de aprobado (sobre 10)', hint: 'Media por debajo: alerta', step: 0.5, min: 0, max: 10 },
    { key: 'caidaNota', label: 'Bajada de nota relevante (puntos)', hint: 'Últimas 3 notas frente a las anteriores', step: 0.5, min: 0.5, max: 10 },
  ] },
  { titulo: 'Actividad', campos: [
    { key: 'diasInactividadAviso', label: 'Aviso tras días sin actividad', hint: 'Riesgo medio', min: 1 },
    { key: 'diasInactividadCritico', label: 'Crítico tras días sin actividad', hint: 'Riesgo alto', min: 1 },
  ] },
];

/** Umbrales de la alerta temprana (solo administración). */
export default function UmbralesForm({ onSaved }: { onSaved: () => void }) {
  const [config, setConfig] = useState<AlertaConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => { seguimientoApi.config().then((r) => setConfig(r.data)).catch(() => setMsg({ ok: false, text: 'No se ha podido cargar la configuración.' })); }, []);

  if (!config) return msg ? <p className="text-sm text-red-600">{msg.text}</p> : null;

  const set = (key: keyof AlertaConfig, value: number | boolean) => setConfig({ ...config, [key]: value });

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    try {
      const r = await seguimientoApi.guardarConfig(config);
      setConfig(r.data);
      setMsg({ ok: true, text: 'Umbrales guardados. Las alertas ya usan los nuevos valores.' });
      onSaved();
    } catch (err: any) {
      const detalle = err?.response?.data?.message;
      setMsg({ ok: false, text: detalle || 'No se han podido guardar los umbrales.' });
    } finally { setSaving(false); }
  };

  const enviarAviso = async () => {
    setMsg(null);
    try {
      const r = await seguimientoApi.avisoSemanal();
      setMsg({ ok: true, text: `Aviso enviado: ${r.data.notificaciones} docente(s) notificados.` });
    } catch { setMsg({ ok: false, text: 'No se ha podido enviar el aviso.' }); }
  };

  return (
    <form onSubmit={guardar} className="space-y-6">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Cada señal que supera un umbral suma puntos: con 25 el alumno pasa a riesgo medio y con 50 a riesgo alto. Las reglas son siempre visibles para el profesorado.
      </p>
      <div className="grid gap-5 lg:grid-cols-2">
        {GRUPOS.map((g) => (
          <fieldset key={g.titulo} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-navy-900 dark:bg-navy-950">
            <legend className="px-1 text-sm font-bold uppercase tracking-wider text-slate-500">{g.titulo}</legend>
            <div className="space-y-4">
              {g.campos.map((c) => (
                <label key={c.key} className="flex items-center justify-between gap-4">
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-navy-900 dark:text-white">{c.label}</span>
                    <span className="block text-xs text-slate-500">{c.hint}</span>
                  </span>
                  <input type="number" required step={c.step ?? 1} min={c.min} max={c.max} value={config[c.key] as number}
                    onChange={(e) => set(c.key, Number(e.target.value))}
                    className="w-24 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-right text-sm tabular-nums dark:border-navy-800 dark:bg-navy-900 dark:text-white" />
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-navy-900 dark:bg-navy-950">
        <input type="checkbox" checked={config.avisoSemanal} onChange={(e) => set('avisoSemanal', e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-sky-500" />
        <span>
          <span className="block text-sm font-semibold text-navy-900 dark:text-white">Aviso semanal al profesorado</span>
          <span className="block text-xs text-slate-500">Cada lunes, cada docente recibe una notificación con sus alumnos en riesgo.</span>
        </span>
      </label>

      {msg && <div role="status" className={`rounded-xl p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300'}`}>{msg.text}</div>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={() => void enviarAviso()} className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-navy-900">Enviar el aviso ahora</button>
        <button type="submit" disabled={saving} className="rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-sky-600 disabled:opacity-50">{saving ? 'Guardando…' : 'Guardar umbrales'}</button>
      </div>
    </form>
  );
}
