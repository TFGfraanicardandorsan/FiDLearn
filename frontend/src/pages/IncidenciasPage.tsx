import { useState, useEffect, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { incidenciasApi, archivosApi } from '../api/endpoints';
import type { Incidencia, CreateIncidencia } from '../types';

export default function IncidenciasPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [incidencias, setIncidencias] = useState<Incidencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'all' | 'my' | 'create'>('all'); // Admins default to all, others to my
  const [selectedIncidencia, setSelectedIncidencia] = useState<Incidencia | null>(null);

  // Form states
  const [createForm, setCreateForm] = useState<CreateIncidencia>({
    titulo: '', descripcion: '', priority: 'MEDIA', etiquetas: ''
  });
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (!isAdmin && view === 'all') {
      setView('my');
    }
    loadIncidencias();
  }, [view, isAdmin]);

  function loadIncidencias() {
    setLoading(true);
    incidenciasApi.getAll().then((res) => {
      if (view === 'my') {
        setIncidencias(res.data.filter(i => i.creadorUsername === user?.username));
      } else {
        setIncidencias(res.data);
      }

      // Update selected incidence with fresh data if open
      if (selectedIncidencia) {
        const updated = res.data.find(i => i.id === selectedIncidencia.id);
        if (updated) setSelectedIncidencia(updated);
      }
    })
      .catch(() => alert('Error loading incidencias'))
      .finally(() => setLoading(false));
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await incidenciasApi.create(createForm);
      const newInc = res.data;

      // Upload attachments if any
      if (attachments.length > 0) {
        // Limit to 5
        const toUpload = attachments.slice(0, 5);
        await Promise.all(toUpload.map(async (file) => {
          const fileRes = await archivosApi.upload(file);
          await incidenciasApi.addAdjunto(newInc.id, fileRes.data.url, file.name);
        }));
      }

      alert('Incidencia creada exitosamente');
      setCreateForm({ titulo: '', descripcion: '', priority: 'MEDIA', etiquetas: '' });
      setAttachments([]);
      setView('my');
      loadIncidencias();
    } catch (err) {
      alert('Error creating incidencia');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setAttachments(prev => [...prev, ...newFiles].slice(0, 5)); // max 5
    }
  }

  async function handleAddComment(e: FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || !selectedIncidencia) return;
    try {
      const res = await incidenciasApi.addComentario(selectedIncidencia.id, newComment);
      setSelectedIncidencia(res.data);
      setNewComment('');
      loadIncidencias();
    } catch (err) {
      alert('Error añadiendo comentario');
    }
  }

  async function handleUpdateStatus(status: string) {
    if (!selectedIncidencia) return;
    try {
      const res = await incidenciasApi.updateStatus(selectedIncidencia.id, status);
      setSelectedIncidencia(res.data);
      loadIncidencias();
    } catch (err) {
      alert('Error actualizando estado');
    }
  }

  async function handleUpdatePriority(priority: string) {
    if (!selectedIncidencia) return;
    try {
      const res = await incidenciasApi.updatePriority(selectedIncidencia.id, priority);
      setSelectedIncidencia(res.data);
      loadIncidencias();
    } catch (err) {
      alert('Error actualizando prioridad');
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ABIERTA': return 'bg-red-500';
      case 'EN_PROGRESO': return 'bg-yellow-400';
      case 'RESUELTA': return 'bg-green-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ABIERTA': return 'Abierta';
      case 'EN_PROGRESO': return 'En Progreso';
      case 'RESUELTA': return 'Resuelta';
      default: return status;
    }
  };

  return (
    <div className="flex h-full bg-gray-50 dark:bg-gray-900 overflow-hidden font-sans">
      {/* LOCAL SIDEBAR */}
      <div className="w-64 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 hidden md:flex flex-col">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <span>🛡️</span> Panel de incidencias
          </h2>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {isAdmin && (
            <button
              onClick={() => { setView('all'); setSelectedIncidencia(null); }}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition ${view === 'all' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'}`}
            >
              📊 Todas las incidencias
            </button>
          )}
          <button
            onClick={() => { setView('my'); setSelectedIncidencia(null); }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition ${view === 'my' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'}`}
          >
            📋 Mis incidencias
          </button>
          <button
            onClick={() => { setView('create'); setSelectedIncidencia(null); }}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition flex justify-between items-center ${view === 'create' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'}`}
          >
            <span>➕ Reportar incidencia</span>
          </button>
        </nav>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col md:flex-row min-w-0">

        {/* LIST VIEW (Visible if not creating) */}
        {view !== 'create' && (
          <div className={`${selectedIncidencia ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex-col`}>
            <div className="p-4 border-b border-gray-100 dark:border-gray-800">
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-300 uppercase tracking-wider">{view === 'all' ? 'All Incidences' : 'My Incidences'}</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {loading ? (
                <div className="p-4 text-sm text-gray-500">Cargando...</div>
              ) : incidencias.length === 0 ? (
                <div className="p-4 text-sm text-gray-500">No se han encontrado incidencias.</div>
              ) : (
                incidencias.map((inc) => (
                  <div
                    key={inc.id}
                    onClick={() => setSelectedIncidencia(inc)}
                    className={`p-3 rounded-lg cursor-pointer border ${selectedIncidencia?.id === inc.id ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 dark:border-indigo-500' : 'border-transparent hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">INC-{inc.id}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-gray-500 dark:text-gray-400">{getStatusText(inc.status)}</span>
                        <span className={`w-2 h-2 rounded-full ${getStatusColor(inc.status)}`}></span>
                      </div>
                    </div>
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1 truncate">{inc.titulo}</h4>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-gray-400 truncate">{inc.creadorNombre}</span>
                      <span className="text-xs text-gray-400">{new Date(inc.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* DETAIL VIEW OR CREATE FORM */}
        <div className={`${!selectedIncidencia && view !== 'create' ? 'hidden md:flex items-center justify-center' : 'flex'} flex-1 flex-col bg-gray-50 dark:bg-gray-900 overflow-y-auto`}>

          {/* Create Form */}
          {view === 'create' && (
            <div className="max-w-3xl w-full mx-auto p-6 md:p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Reportar una nueva incidencia</h2>
              <form onSubmit={handleCreate} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Título</label>
                  <input type="text" value={createForm.titulo} onChange={e => setCreateForm({ ...createForm, titulo: e.target.value })} required placeholder="Ejemplo: El proyector no funciona en el aula A" className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descripción</label>
                  <textarea value={createForm.descripcion} onChange={e => setCreateForm({ ...createForm, descripcion: e.target.value })} required rows={5} placeholder="Proporciona detalles sobre el problema..." className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 font-mono text-sm focus:ring-1 focus:ring-indigo-500 outline-none"></textarea>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Prioridad</label>
                    <select value={createForm.priority} onChange={e => setCreateForm({ ...createForm, priority: e.target.value as any })} className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 outline-none">
                      <option value="BAJA">Baja</option>
                      <option value="MEDIA">Media</option>
                      <option value="ALTA">Alta</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Etiquetas (separadas por comas)</label>
                    <input type="text" value={createForm.etiquetas} onChange={e => setCreateForm({ ...createForm, etiquetas: e.target.value })} placeholder="ejemplo: IT, Urgent" className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 outline-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Adjuntos (Max 5)</label>
                  <div className="flex gap-3 flex-wrap">
                    {attachments.map((file, i) => (
                      <div key={i} className="w-20 h-20 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg flex flex-col justify-center items-center text-xs text-center p-1 overflow-hidden relative group">
                        <span className="truncate w-full block absolute bottom-1 px-1 bg-white/80 dark:bg-gray-800/80">{file.name}</span>
                        <button type="button" onClick={() => setAttachments(attachments.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100">&times;</button>
                      </div>
                    ))}
                    {attachments.length < 5 && (
                      <label className="w-20 h-20 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex justify-center items-center text-gray-400 hover:text-indigo-500 hover:border-indigo-500 cursor-pointer transition">
                        <span className="text-2xl">+</span>
                        <input type="file" onChange={handleFileChange} multiple className="hidden" />
                      </label>
                    )}
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button type="submit" disabled={isSubmitting} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-50">
                    {isSubmitting ? 'Submitting...' : 'Submit Incidence'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Detail View */}
          {selectedIncidencia && view !== 'create' && (
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">

              {/* Main Detailed Content */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="flex items-center gap-3 mb-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-medium">INC-{selectedIncidencia.id}</span>
                  <span>•</span>
                  <span>{new Date(selectedIncidencia.createdAt).toLocaleString()}</span>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">{selectedIncidencia.titulo}</h2>

                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 mb-8 whitespace-pre-wrap font-sans text-gray-700 dark:text-gray-300 max-w-full">
                  {selectedIncidencia.descripcion}
                </div>

                {/* Attachments */}
                {selectedIncidencia.adjuntos.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">File attachments</h3>
                    <div className="flex gap-3 flex-wrap">
                      {selectedIncidencia.adjuntos.map(adj => (
                        <a key={adj.id} href={adj.url} target="_blank" rel="noreferrer" className="w-24 h-24 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden flex flex-col hover:border-indigo-500 transition relative group bg-gray-50 dark:bg-gray-800">
                          <div className="flex-1 flex justify-center items-center text-gray-400">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                          </div>
                          <div className="h-6 bg-gray-100 dark:bg-gray-700 text-[10px] px-1 truncate flex items-center text-gray-600 dark:text-gray-300">
                            {adj.nombreArchivo}
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Creator info */}
                <div className="flex items-center justify-between border-t border-b border-gray-200 dark:border-gray-800 py-4 my-8">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Creator</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedIncidencia.creadorNombre}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Last Updated</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{new Date(selectedIncidencia.updatedAt).toLocaleString()}</p>
                  </div>
                </div>

                {/* Comments */}
                <div>
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Comments</h3>
                  <div className="space-y-4 mb-6">
                    {selectedIncidencia.comentarios.length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400 italic">No comments yet.</p>
                    ) : selectedIncidencia.comentarios.map(c => (
                      <div key={c.id} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg p-4 shadow-sm">
                        <div className="flex justify-between items-baseline mb-2">
                          <span className="font-semibold text-sm text-gray-900 dark:text-white">{c.creadorNombre}</span>
                          <span className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{c.comentario}</p>
                      </div>
                    ))}
                  </div>

                  {/* Add comment */}
                  <form onSubmit={handleAddComment} className="mt-4">
                    <textarea value={newComment} onChange={e => setNewComment(e.target.value)} required rows={3} placeholder="Add a new comment..." className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-3 text-sm focus:ring-1 focus:ring-indigo-500 outline-none resize-none mb-2"></textarea>
                    <div className="flex justify-end">
                      <button type="submit" className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-4 py-1.5 rounded-lg text-sm font-medium transition">Comment</button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Admin Side Controls */}
              <div className="w-full lg:w-64 bg-gray-50 dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 p-6">
                <div className="sticky top-6">
                  {isAdmin && (
                    <div className="mb-8">
                      <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">Admin Controls</h4>
                      {selectedIncidencia.status !== 'RESUELTA' ? (
                        <button onClick={() => handleUpdateStatus('RESUELTA')} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg shadow-sm transition mb-2">
                          Resolve Incidence
                        </button>
                      ) : (
                        <button onClick={() => handleUpdateStatus('EN_PROGRESO')} className="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-white font-medium py-2 px-4 rounded-lg shadow-sm transition mb-2">
                          Re-open
                        </button>
                      )}
                      {selectedIncidencia.status === 'ABIERTA' && (
                        <button onClick={() => handleUpdateStatus('EN_PROGRESO')} className="w-full bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-medium py-2 px-4 rounded-lg shadow-sm transition">
                          Mark In Progress
                        </button>
                      )}
                    </div>
                  )}

                  <div className="mb-6">
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Priority</h4>
                    {isAdmin ? (
                      <div className="flex bg-white dark:bg-gray-800 rounded-lg p-1 border border-gray-200 dark:border-gray-700">
                        {['BAJA', 'MEDIA', 'ALTA'].map(p => (
                          <button key={p} onClick={() => handleUpdatePriority(p)} className={`flex-1 text-xs py-1.5 rounded-md capitalize font-medium ${selectedIncidencia.priority === p ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}>
                            {p.toLowerCase()}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className={`inline-block px-2.5 py-1 rounded text-xs font-medium ${selectedIncidencia.priority === 'ALTA' ? 'bg-red-100 text-red-700' : selectedIncidencia.priority === 'MEDIA' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-700'}`}>
                        {selectedIncidencia.priority}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedIncidencia.etiquetas ? selectedIncidencia.etiquetas.split(',').map(tag => (
                        <span key={tag} className="px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded text-xs">
                          {tag.trim()}
                        </span>
                      )) : <span className="text-xs text-gray-400">No tags</span>}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {!selectedIncidencia && view !== 'create' && (
            <div className="text-center text-gray-500 dark:text-gray-400">
              <span className="text-4xl block mb-2">📋</span>
              <p>Selecciona una incidencia para ver los detalles</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
