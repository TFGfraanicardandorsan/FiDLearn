import { useState, useEffect } from 'react';
import { tutoriasApi } from '../api/tutorias';
import type { HorarioTutoria, SolicitudTutoria, CreateHorarioTutoria } from '../types';
import { getInitialHorarioForm } from '../utils/getInitialHorarioForm';

interface Props {
  asignaturaId: number;
  canManageContent: boolean;
}

export default function TutoriasPanel({ asignaturaId, canManageContent }: Props) {
  const [horariosTutoria, setHorariosTutoria] = useState<HorarioTutoria[]>([]);
  const [solicitudesTutoria, setSolicitudesTutoria] = useState<SolicitudTutoria[]>([]);
  const [showHorarioForm, setShowHorarioForm] = useState(false);
  const [horarioForm, setHorarioForm] = useState<Partial<CreateHorarioTutoria>>(getInitialHorarioForm());
  const [selectedHorario, setSelectedHorario] = useState<HorarioTutoria | null>(null);
  const [showSolicitudForm, setShowSolicitudForm] = useState(false);
  const [solicitudForm, setSolicitudForm] = useState({ fecha: '', horaInicio: '', horaFin: '' });
  const [tutoriaError, setTutoriaError] = useState('');

  useEffect(function () {
    if (!asignaturaId) return;
    loadHorariosTutoria();
    loadSolicitudesTutoria();
  }, [asignaturaId]);

  function loadHorariosTutoria() {
    tutoriasApi.getHorariosByAsignatura(asignaturaId).then(function (r) {
      setHorariosTutoria(r.data);
    }).catch(function () {});
  }

  function loadSolicitudesTutoria() {
    if (canManageContent) {
      tutoriasApi.getSolicitudesByAsignatura(asignaturaId).then(function (r) {
        setSolicitudesTutoria(r.data);
      }).catch(function () {});
    } else {
      tutoriasApi.getMisSolicitudes().then(function (r: any) {
        setSolicitudesTutoria(r.data.filter(function (s: SolicitudTutoria) {
          return s.asignaturaId === asignaturaId;
        }));
      }).catch(function () {});
    }
  }

  async function handleCrearHorario(e: React.FormEvent) {
  e.preventDefault();
  try {
    setTutoriaError('');
    await tutoriasApi.crearHorario({
      titulo: horarioForm.titulo,
      diasSemana: horarioForm.diasSemana!,
      horaInicio: horarioForm.horaInicio! + ':00',
      horaFin: horarioForm.horaFin! + ':00',
      fechaInicio: horarioForm.fechaInicio!,
      fechaFin: horarioForm.fechaFin!,
      duracionMaximaMinutos:
        horarioForm.duracionMaximaMinutos || undefined,
      asignaturaId: Number(asignaturaId),
    });
    setShowHorarioForm(false);
    setHorarioForm(getInitialHorarioForm());
    loadHorariosTutoria();
  } catch (err: any) {
    setTutoriaError( err.response?.data?.message || 'Error al crear el horario');
  }
}

async function handleSubmitTutoria(e: React.FormEvent, horarioId: number) {
  e.preventDefault();
  setTutoriaError('');
  try {
    await tutoriasApi.solicitarTutoria({
      horarioId,
      fecha: solicitudForm.fecha,
      horaInicio: `${solicitudForm.horaInicio}:00`,
      horaFin: `${solicitudForm.horaFin}:00`,
    });

    setShowSolicitudForm(false);
    setSelectedHorario(null);
    loadSolicitudesTutoria();
  } catch (err: any) {
    setTutoriaError(err.response?.data?.message || 'Error al solicitar');
  }
}

  return (
        <div className="animate-in fade-in duration-300 space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white">Sesiones de Tutoría</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">Reserva de citas personalizadas con el profesorado</p>
            </div>
            {canManageContent && (
              <button
                onClick={function () { setShowHorarioForm(!showHorarioForm); setTutoriaError(''); }}
                className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5"
              >
                {showHorarioForm ? 'Cancelar' : '+ Publicar Horario'}
              </button>
            )}
          </div>

          {tutoriaError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-900/20 p-4 border border-red-100 dark:border-red-900/50 text-sm font-bold text-red-600 dark:text-red-400 animate-pulse">{tutoriaError}</div>
          )}

          {/* ===== TEACHER: Create horario form ===== */}
          {canManageContent && showHorarioForm && (
            <form
              onSubmit={handleCrearHorario}
              className="space-y-6 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-xl border border-sky-100 dark:border-sky-900/30 transition-all animate-in slide-in-from-top-4"
            >
              <h4 className="text-sm font-black text-navy-900 dark:text-white uppercase tracking-widest border-b border-gray-100 dark:border-navy-900 pb-4">Configurar Ventana de Atención</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Título Descriptivo (Opcional)</label>
                  <input type="text" value={horarioForm.titulo || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { titulo: e.target.value })); }} placeholder="Ej: Consultas Examen Final" className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500 transition-all" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Días Disponibles</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'MONDAY', label: 'L' }, { id: 'TUESDAY', label: 'M' }, { id: 'WEDNESDAY', label: 'X' }, { id: 'THURSDAY', label: 'J' }, { id: 'FRIDAY', label: 'V' }
                    ].map(d => (
                      <label key={d.id} className={'flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-all cursor-pointer font-black text-xs ' + ((horarioForm.diasSemana || []).includes(d.id) ? 'bg-sky-500 border-sky-500 text-white shadow-lg' : 'bg-gray-50 dark:bg-navy-900 border-gray-100 dark:border-navy-800 text-gray-400')}>
                        <input
                          type="checkbox"
                          checked={(horarioForm.diasSemana || []).includes(d.id)}
                          onChange={(e) => {
                            const current = horarioForm.diasSemana || [];
                            const newDias = e.target.checked ? [...current, d.id] : current.filter(day => day !== d.id);
                            setHorarioForm({ ...horarioForm, diasSemana: newDias });
                          }}
                          className="hidden"
                        />
                        {d.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Hora Inicio</label>
                  <input type="time" value={horarioForm.horaInicio || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { horaInicio: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Hora Fin</label>
                  <input type="time" value={horarioForm.horaFin || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { horaFin: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Desde</label>
                  <input type="date" value={horarioForm.fechaInicio || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { fechaInicio: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Hasta</label>
                  <input type="date" value={horarioForm.fechaFin || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { fechaFin: e.target.value })); }} required className="w-full rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Límite de Tiempo por Estudiante (Minutos)</label>
                <div className="flex items-center gap-4">
                  <input type="number" min="5" max="480" value={horarioForm.duracionMaximaMinutos || ''} onChange={function (e) { setHorarioForm(Object.assign({}, horarioForm, { duracionMaximaMinutos: e.target.value ? Number(e.target.value) : undefined })); }} placeholder="Sin límite temporal" className="flex-1 rounded-lg border border-gray-300 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-2 text-navy-900 dark:text-white focus:border-sky-500" />
                  <p className="text-[10px] text-gray-400 font-medium italic">Recomendado: 15-30 min para una atención eficiente</p>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button type="submit" className="rounded-xl bg-sky-500 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 hover:bg-sky-600 transition-all transform hover:-translate-y-0.5">Publicar Ventana de Tutorías</button>
              </div>
            </form>
          )}

          {/* ===== List of horarios ===== */}
          {horariosTutoria.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-navy-950 p-12 text-center shadow-sm border border-gray-100 dark:border-navy-900 transition-colors">
              <div className="text-4xl mb-4 opacity-30">🗓️</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No hay horarios de tutoría disponibles actualmente</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {horariosTutoria.map(function (h) {
                const diaNombre: Record<string, string> = { MONDAY: 'Lun', TUESDAY: 'Mar', WEDNESDAY: 'Mié', THURSDAY: 'Jue', FRIDAY: 'Vie', SATURDAY: 'Sáb', SUNDAY: 'Dom' };
                return (
                  <div key={h.id} className="rounded-2xl bg-white dark:bg-navy-950 shadow-lg p-6 border border-gray-100 dark:border-navy-900 transition-all hover:border-sky-200 dark:hover:border-sky-900/50">
                    <div className="flex items-start justify-between flex-wrap gap-4">
                      <div className="flex gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-900/20 flex items-center justify-center text-sky-500 text-2xl">📅</div>
                        <div>
                          <h4 className="text-md font-bold text-navy-900 dark:text-white uppercase tracking-tight">
                            {h.titulo || 'Mesa de Tutoría'}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            {(h.diasSemana || []).map(d => (
                              <span key={d} className="bg-gray-100 dark:bg-navy-900 text-[9px] font-black px-2 py-0.5 rounded text-gray-500 dark:text-gray-400">{diaNombre[d] || d}</span>
                            ))}
                            <span className="text-gray-300 dark:text-navy-800 mx-1">|</span>
                            <p className="text-xs font-bold text-sky-600 dark:text-sky-400">
                              {h.horaInicio.substring(0, 5)} — {h.horaFin.substring(0, 5)}
                            </p>
                          </div>
                          <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-2">{h.fechaInicio} ➔ {h.fechaFin} · Por {h.profesorNombre}</p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        {canManageContent ? (
                          <button
                            onClick={function () { if(confirm('¿Eliminar este horario?')) tutoriasApi.deleteHorario(h.id).then(function () { loadHorariosTutoria(); }); }}
                            className="bg-red-50 dark:bg-red-900/10 text-red-500 p-2.5 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm border border-red-100 dark:border-red-900/30"
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        ) : (
                          <button
                            onClick={function () { setSelectedHorario(h); setShowSolicitudForm(true); setSolicitudForm({ fecha: '', horaInicio: h.horaInicio.substring(0, 5), horaFin: h.horaFin.substring(0, 5) }); setTutoriaError(''); }}
                            className="rounded-xl bg-navy-900 dark:bg-navy-800 px-5 py-2.5 text-xs font-black text-white shadow-lg hover:bg-sky-500 transition-all uppercase tracking-widest"
                          >
                            Solicitar Cita
                          </button>
                        )}
                      </div>
                    </div>

                    {/* ===== TEACHER: see bookings for this horario ===== */}
                    {canManageContent && solicitudesTutoria.filter(function (s) { return s.horarioId === h.id; }).length > 0 && (
                      <div className="mt-6 pt-6 border-t border-gray-100 dark:border-navy-900">
                        <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Solicitudes Recibidas:</h5>
                        <div className="grid gap-3">
                          {solicitudesTutoria.filter(function (s) { return s.horarioId === h.id; }).map(function (s) {
                            const statusColors: Record<string, string> = { CONFIRMADA: 'bg-green-100 text-green-700', CANCELADA: 'bg-red-100 text-red-700', PENDIENTE: 'bg-amber-100 text-amber-700' };
                            return (
                              <div key={s.id} className="flex items-center justify-between rounded-xl bg-gray-50/50 dark:bg-navy-900/50 p-4 border border-gray-50 dark:border-navy-900/50">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-white dark:bg-navy-950 flex items-center justify-center font-bold text-[10px] border border-gray-100 dark:border-navy-800 shadow-sm">{s.estudianteNombre[0]}</div>
                                  <div>
                                    <p className="text-xs font-bold text-navy-900 dark:text-white uppercase tracking-tight">{s.estudianteNombre}</p>
                                    <p className="text-[10px] text-gray-400 font-bold">{s.fecha} · <span className="text-sky-500">{s.horaInicio.substring(0, 5)}–{s.horaFin.substring(0, 5)}</span></p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className={'rounded-lg px-2.5 py-1 text-[9px] font-black uppercase tracking-widest ' + (statusColors[s.estado] || 'bg-gray-100')}>
                                    {s.estado}
                                  </span>
                                  {s.estado === 'PENDIENTE' && (
                                    <div className="flex gap-2">
                                      <button onClick={function () { tutoriasApi.confirmarSolicitud(s.id).then(function () { loadSolicitudesTutoria(); }); }} className="bg-white dark:bg-navy-900 p-2 rounded-lg text-green-500 hover:bg-green-500 hover:text-white transition-all shadow-sm border border-green-100 dark:border-green-900/30">✓</button>
                                      <button onClick={function () { tutoriasApi.cancelarSolicitud(s.id).then(function () { loadSolicitudesTutoria(); }); }} className="bg-white dark:bg-navy-900 p-2 rounded-lg text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-sm border border-red-100 dark:border-red-900/30">✕</button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* ===== STUDENT: booking form for this horario ===== */}
                    {!canManageContent && showSolicitudForm && selectedHorario && selectedHorario.id === h.id && (
                      <form
                        onSubmit={(e) => handleSubmitTutoria(e, h.id)}
                        className="mt-6 pt-6 border-t border-gray-100 dark:border-navy-900 space-y-4 animate-in slide-in-from-top-2"
                      >
                        <h5 className="text-[10px] font-black text-navy-900 dark:text-white uppercase tracking-widest">Solicitar Nueva Cita</h5>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Fecha</label>
                            <input type="date" value={solicitudForm.fecha} onChange={function (e) { setSolicitudForm(Object.assign({}, solicitudForm, { fecha: e.target.value })); }} required className="w-full rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-1.5 text-xs text-navy-900 dark:text-white focus:border-sky-500" />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Hora Inicio</label>
                            <input type="time" value={solicitudForm.horaInicio} onChange={function (e) { setSolicitudForm(Object.assign({}, solicitudForm, { horaInicio: e.target.value })); }} required className="w-full rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-1.5 text-xs text-navy-900 dark:text-white focus:border-sky-500" />
                          </div>
                          <div>
                            <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Hora Fin</label>
                            <input type="time" value={solicitudForm.horaFin} onChange={function (e) { setSolicitudForm(Object.assign({}, solicitudForm, { horaFin: e.target.value })); }} required className="w-full rounded-lg border border-gray-200 dark:border-navy-800 bg-white dark:bg-navy-900 px-3 py-1.5 text-xs text-navy-900 dark:text-white focus:border-sky-500" />
                          </div>
                        </div>
                        <div className="flex justify-end gap-3">
                          <button type="button" onClick={function () { setShowSolicitudForm(false); setSelectedHorario(null); setTutoriaError(''); }} className="px-4 py-2 text-[10px] font-black uppercase text-gray-400 hover:text-navy-900 dark:hover:text-white transition-colors">Cerrar</button>
                          <button type="submit" className="rounded-xl bg-sky-500 px-6 py-2 text-xs font-black text-white shadow-lg hover:bg-sky-600 transition-all uppercase tracking-widest">Enviar Solicitud</button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ===== STUDENT: My tutoring requests ===== */}
          {!canManageContent && solicitudesTutoria.length > 0 && (
            <div className="pt-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-xl bg-navy-900 dark:bg-navy-800 text-white shadow-lg">📋</div>
                <h4 className="text-lg font-bold text-navy-900 dark:text-white">Estado de Mis Solicitudes</h4>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {solicitudesTutoria.map(function (s) {
                  const statusConfig: Record<string, { bg: string, text: string, icon: string }> = { 
                    CONFIRMADA: { bg: 'bg-green-50 dark:bg-green-900/10', text: 'text-green-600', icon: '✓' }, 
                    CANCELADA: { bg: 'bg-red-50 dark:bg-red-900/10', text: 'text-red-600', icon: '✕' }, 
                    PENDIENTE: { bg: 'bg-amber-50 dark:bg-amber-900/10', text: 'text-amber-600', icon: '⌛' } 
                  };
                  const conf = statusConfig[s.estado] || { bg: 'bg-gray-50', text: 'text-gray-500', icon: '?' };
                  return (
                    <div key={s.id} className={'rounded-2xl p-6 border shadow-sm transition-all hover:shadow-md ' + conf.bg + ' ' + (s.estado === 'CONFIRMADA' ? 'border-green-100 dark:border-green-900/50' : 'border-gray-100 dark:border-navy-900')}>
                      <div className="flex justify-between items-start mb-4">
                        <span className={'text-2xl ' + conf.text}>{conf.icon}</span>
                        <span className={'text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-white dark:bg-navy-950 shadow-sm border border-gray-100 dark:border-navy-800 ' + conf.text}>{s.estado}</span>
                      </div>
                      <p className="text-xs font-black text-navy-900 dark:text-white uppercase tracking-tight mb-1">{s.fecha}</p>
                      <p className="text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest mb-3">{s.horaInicio.substring(0, 5)} — {s.horaFin.substring(0, 5)}</p>
                      <div className="pt-3 border-t border-navy-100/30 dark:border-navy-800/50">
                        <p className="text-[9px] text-gray-400 font-black uppercase tracking-tighter">Profesorado Asignado:</p>
                        <p className="text-xs font-bold text-navy-800 dark:text-gray-300 mt-0.5">{s.profesorNombre}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
}