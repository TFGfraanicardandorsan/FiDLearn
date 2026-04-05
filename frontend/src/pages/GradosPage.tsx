import React, { useEffect, useState } from 'react';
import { gradosApi, asignaturasApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import type { Grado, Asignatura } from '../types';
import GradoModal from '../components/GradoModal';
import AsignaturaModal from '../components/AsignaturaModal';

export default function GradosPage() {
  const [grados, setGrados] = useState<Grado[]>([]);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [showGradoModal, setShowGradoModal] = useState(false);
  const [editGrado, setEditGrado] = useState<Grado | null>(null);
  const [showAsignaturaModal, setShowAsignaturaModal] = useState<{ open: boolean; grado: Grado | null }>({ open: false, grado: null });
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [singleSelector, setSingleSelector] = useState(false);
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const isAdmin = !!(auth.user && auth.user.role === 'ROLE_ADMIN');

  useEffect(() => {
    refresh();
    asignaturasApi.getAll().then((r) => setAsignaturas(r.data)).catch(() => {});
  }, []);

  function refresh() {
    gradosApi.getAll().then((r) => setGrados(r.data)).catch(() => {});
  }

  function handleCreateGrado(data: Omit<Grado, 'id'>) {
    gradosApi.create(data).then(() => {
      setShowGradoModal(false);
      refresh();
    });
  }

  function openEdit(g: Grado) {
    setEditGrado(g);
    setSelected(new Set(g.asignaturaIds || []));
  }

  function toggleAsignatura(id: number) {
    setSelected((prev) => {
      const copy = new Set(prev);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      return copy;
    });
  }

  function saveEdit() {
    if (!editGrado) return;
    const original = new Set(editGrado.asignaturaIds || []);
    const added = Array.from(selected).filter((x) => !original.has(x));
    const removed = Array.from(original).filter((x) => !selected.has(x));
    setLoading(true);
    Promise.all([
      ...added.map((aid) => gradosApi.addAsignatura(editGrado.id, aid)),
      ...removed.map((aid) => gradosApi.removeAsignatura(editGrado.id, aid)),
    ])
      .then(() => {
        setLoading(false);
        setEditGrado(null);
        refresh();
      })
      .catch(() => setLoading(false));
  }

  async function handleDeleteSelected() {
    if (selected.size === 0) {
      alert('No hay asignaturas seleccionadas para eliminar.');
      return;
    }
    if (!confirm('¿Eliminar todas las asignaturas seleccionadas? Esta acción no se puede deshacer.')) return;
    // If in single selector mode, disable it so multiple deletions make sense
    if (singleSelector) setSingleSelector(false);
    const ids = Array.from(selected);
    setLoading(true);
    const results = await Promise.allSettled(ids.map((id) => asignaturasApi.delete(id)));
    const succeeded = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.length - succeeded;
    // Remove succeeded ids from state
    const succeededIds = ids.filter((_, i) => results[i].status === 'fulfilled');
    setAsignaturas(prev => prev.filter(a => !succeededIds.includes(a.id)));
    setSelected(prev => {
      const copy = new Set(prev);
      succeededIds.forEach(id => copy.delete(id));
      return copy;
    });
    setLoading(false);
    refresh();
    alert(`Eliminadas: ${succeeded}. Fallidas: ${failed}`);
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Grados universitarios</h2>
      <div className="mb-4 flex gap-2">
        <button onClick={() => setShowGradoModal(true)} className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2">
          <span role="img" aria-label="Grado">
            🎓
          </span>{' '}
          Nuevo grado
        </button>
      </div>

      <table className="min-w-full mb-4">
        <thead>
          <tr>
            <th className="px-4 py-2 text-left">Nombre</th>
            <th className="px-4 py-2 text-left">Curso académico</th>
            <th className="px-4 py-2 text-left">Centro</th>
            <th className="px-4 py-2 text-left">Asignaturas</th>
            <th className="px-4 py-2 text-left">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {grados.map((g) => (
            <tr key={g.id} className="border">
              <td className="px-4 py-2">{g.nombre}</td>
              <td className="px-4 py-2">{g.cursoAcademico}</td>
              <td className="px-4 py-2">{g.centroImparticion || 'N/A'}</td>
              <td className="px-4 py-2">{g.asignaturaIds?.length ?? 0}</td>
              <td className="px-4 py-2 flex gap-2">
                <button className="text-xs text-green-600 hover:underline" onClick={() => setShowAsignaturaModal({ open: true, grado: g })}>
                  Nueva asignatura
                </button>
                <button className="text-xs text-indigo-600 hover:underline" onClick={() => openEdit(g)}>
                  Editar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showGradoModal && <GradoModal open={showGradoModal} onClose={() => setShowGradoModal(false)} onSubmit={handleCreateGrado} />}

      {showAsignaturaModal.open && showAsignaturaModal.grado && (
        <AsignaturaModal
          open={showAsignaturaModal.open}
          onClose={() => setShowAsignaturaModal({ open: false, grado: null })}
          grado={showAsignaturaModal.grado}
          onSubmit={(data) => {
            asignaturasApi.create(data).then(() => {
              setShowAsignaturaModal({ open: false, grado: null });
              refresh();
            });
          }}
        />
      )}

      {editGrado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Asignaturas para {editGrado.nombre}</h3>
                <p className="text-sm text-gray-500 mt-1">Selecciona las asignaturas asociadas a este grado. Puedes eliminar individualmente las asignaturas.</p>
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto mb-4 space-y-2">
              {asignaturas.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition">
                  <label className="flex items-center gap-3 flex-1">
                    {singleSelector ? (
                      <input type="radio" name={`asig-single-${editGrado.id}`} checked={selected.has(a.id)} onChange={() => setSelected(new Set([a.id]))} className="mr-2" />
                    ) : (
                      <input type="checkbox" checked={selected.has(a.id)} onChange={() => toggleAsignatura(a.id)} className="mr-2" />
                    )}
                    <div>
                      <div className="text-sm font-medium text-gray-800 dark:text-gray-100">{a.nombre}</div>
                      {a.siglas && <div className="text-xs text-gray-500">{a.siglas}</div>}
                    </div>
                  </label>

                  {/* delete button removed per request */}
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center gap-3">
              <div>
                <button
                  onClick={handleDeleteSelected}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 disabled:opacity-50"
                  disabled={loading || selected.size === 0}
                >
                  Eliminar seleccionadas
                </button>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setEditGrado(null)} className="px-4 py-2 border rounded-lg text-sm text-gray-700 hover:bg-gray-50" disabled={loading}>
                  Cancelar
                </button>
                <button onClick={saveEdit} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700" disabled={loading}>
                  Guardar cambios
                </button>
              </div>
import { gradosApi } from '../api/endpoints';
import type { Grado } from '../types';

export default function GradosPage(): JSX.Element {
    const [grados, setGrados] = useState<Grado[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [q, setQ] = useState('');
    const [centro, setCentro] = useState<string | undefined>(undefined);
    const [centros, setCentros] = useState<string[]>([]);
    const [centroQuery, setCentroQuery] = useState('');
    const [suggestionsVisible, setSuggestionsVisible] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
    const [isImporting, setIsImporting] = useState(false);
    const [importResult, setImportResult] = useState<{ success: boolean; message: string } | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [creatingGradoId, setCreatingGradoId] = useState<number | null>(null);
    const [asigForm, setAsigForm] = useState({ nombre: '', siglas: '', descripcion: '', aula: '' });
    const fileInputRef = React.useRef<HTMLInputElement | null>(null);

    const PAGE_SIZE = 10;
    const debounceRef = React.useRef<number | undefined>(undefined);

    const fetchPage = async (pageNumber: number) => {
        setIsLoading(true);
        try {
            // Backend expects 0-based page index
            let resp;
            if (q || centro) {
                resp = await gradosApi.search(q || undefined, centro || undefined, pageNumber - 1, PAGE_SIZE);
            } else {
                resp = await gradosApi.getPage(pageNumber - 1, PAGE_SIZE);
            }
            const items = resp.data?.items ?? [];
            const total = resp.data?.total ?? 0;
            setGrados(items);
            setTotalPages(Math.max(1, Math.ceil(total / PAGE_SIZE)));
        } catch (err) {
            console.error('Error fetching grados:', err);
            setGrados([]);
            setTotalPages(1);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPage(page);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [page]);

    // fetch centros once
    useEffect(() => {
        (async () => {
            try {
                const r = await gradosApi.getCentros();
                setCentros(r.data ?? []);
            } catch (e) {
                console.error('Error fetching centros', e);
            }
        })();
    }, []);

    // debounce search when q or centro changes
    useEffect(() => {
        window.clearTimeout(debounceRef.current);
        debounceRef.current = window.setTimeout(() => {
            setPage(1);
            fetchPage(1);
        }, 300) as unknown as number;
        return () => window.clearTimeout(debounceRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [q, centro]);

    const handleImport = async (file?: File) => {
        const f = file ?? fileInputRef.current?.files?.[0];
        if (!f) return;
        setIsImporting(true);
        setImportResult(null);
        try {
            // get total count before import (using current filters)
            let beforeResp: any = null;
            if (q || centro) {
                beforeResp = await gradosApi.search(q || undefined, centro || undefined, 0, 1);
            } else {
                beforeResp = await gradosApi.getPage(0, 1);
            }
            const beforeTotal = beforeResp.data?.total ?? 0;

            // pass the File directly; the API client builds the FormData
            await gradosApi.importCsv(f);

            // refresh page and compute delta
            await fetchPage(1);
            let afterResp: any = null;
            if (q || centro) {
                afterResp = await gradosApi.search(q || undefined, centro || undefined, 0, 1);
            } else {
                afterResp = await gradosApi.getPage(0, 1);
            }
            const afterTotal = afterResp.data?.total ?? 0;
            const added = Math.max(0, afterTotal - beforeTotal);

            setImportResult({ success: true, message: `Importación completada. Grados agregados: ${added}` });
        } catch (e) {
            console.error('Error importing csv', e);
            setImportResult({ success: false, message: 'Error en la importación' });
        } finally {
            setIsImporting(false);
        }
    };

    const handleNextPage = () => setPage((p) => Math.min(p + 1, totalPages));
    const handlePreviousPage = () => setPage((p) => Math.max(p - 1, 1));

    const handleCreateAsignatura = async () => {
        if (!creatingGradoId) return;
        try {
            await gradosApi.createAsignaturaInGrado(creatingGradoId, asigForm);
            setShowCreateModal(false);
            setCreatingGradoId(null);
            // refresh
            fetchPage(page);
        } catch (e) {
            console.error('Error creating asignatura', e);
            alert('Error al crear la asignatura');
        }
    };

    return (
        <div>
            <h1>Gestión de Grados</h1>

            {importResult && (
                <div style={{ marginTop: 8 }} role="status" aria-live="polite">
                    <div style={{ padding: 10, borderRadius: 8, background: importResult.success ? '#ecfdf5' : '#fff1f2', color: importResult.success ? '#0f5132' : '#7f1d1d' }}>
                        {importResult.message}
                    </div>
                </div>
            )}

            {isLoading && (
                <div className="loading-banner" role="status" aria-live="polite" style={{ marginTop: 8 }}>
                    <span className="spinner" aria-hidden="true" style={{ marginRight: 8 }}></span>
                    Cargando grados, por favor espera...
                </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <input
                    className="search-input"
                    placeholder="Buscar por nombre..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    style={{ flex: 1 }}
                />
                <div style={{ position: 'relative' }}>
                    <input
                        className="centro-input"
                        placeholder="Filtrar por centro..."
                        value={centroQuery}
                        onChange={(e) => { setCentroQuery(e.target.value); setSuggestionsVisible(true); setHighlightedIndex(-1); }}
                        onKeyDown={(e) => {
                            if (!suggestionsVisible) return;
                            const filtered = centros.filter((c) => c.toLowerCase().includes(centroQuery.toLowerCase())).slice(0,20);
                            if (e.key === 'ArrowDown') {
                                e.preventDefault();
                                setHighlightedIndex((i) => Math.min(i + 1, filtered.length - 1));
                            } else if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                setHighlightedIndex((i) => Math.max(i - 1, 0));
                            } else if (e.key === 'Enter') {
                                e.preventDefault();
                                if (highlightedIndex >= 0 && filtered[highlightedIndex]) {
                                    const sel = filtered[highlightedIndex];
                                    setCentro(sel);
                                    setCentroQuery(sel);
                                    setSuggestionsVisible(false);
                                }
                            } else if (e.key === 'Escape') {
                                setSuggestionsVisible(false);
                            }
                        }}
                        style={{ minWidth: 220 }}
                    />
                    {centro && (
                        <button className="btn-clear" style={{ marginLeft: 6 }} onClick={() => { setCentro(undefined); setCentroQuery(''); }}>
                            Limpiar
                        </button>
                    )}
                    {suggestionsVisible && centroQuery && (
                        <ul className="centro-suggestions" role="listbox">
                            {centros
                                .filter((c) => c.toLowerCase().includes(centroQuery.toLowerCase()))
                                .slice(0, 20)
                                .map((c, idx) => (
                                    <li
                                        key={c}
                                        role="option"
                                        aria-selected={highlightedIndex === idx}
                                        className={`centro-suggestion-item ${highlightedIndex === idx ? 'highlighted' : ''}`}
                                        onMouseEnter={() => setHighlightedIndex(idx)}
                                        onMouseLeave={() => setHighlightedIndex(-1)}
                                        onClick={() => { setCentro(c); setCentroQuery(c); setSuggestionsVisible(false); setHighlightedIndex(-1); }}
                                    >
                                        {c}
                                    </li>
                                ))}
                        </ul>
                    )}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        style={{ display: 'none' }}
                        onChange={(e) => handleImport(e.target.files?.[0])}
                    />
                                        <button className="btn-import" onClick={() => fileInputRef.current?.click()}>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="icon icon-upload" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                                <polyline points="7 10 12 5 17 10" />
                                                <line x1="12" y1="5" x2="12" y2="19" />
                                            </svg>
                                            <span style={{ marginLeft: 6 }}>Importar CSV</span>
                                        </button>
                </div>
            </div>

            {isLoading ? (
                <div className="grado-table">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Curso</th>
                            <th>Centro</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {Array.from({ length: PAGE_SIZE }).map((_, i) => (
                            <tr key={i} className="grado-row">
                                <td className="placeholder-td">&nbsp;</td>
                                <td className="placeholder-td">&nbsp;</td>
                                <td className="placeholder-td">&nbsp;</td>
                                <td className="placeholder-td">&nbsp;</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </div>
            ) : (
                <div className="grado-table">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Curso</th>
                            <th>Centro</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {grados.length === 0 ? (
                            <tr>
                                <td colSpan={4}>No hay grados para mostrar.</td>
                            </tr>
                        ) : (
                            grados.map((grado) => (
                                <tr key={grado.id} className="grado-row">
                                    <td>{grado.nombre}</td>
                                    <td>{grado.cursoAcademico}</td>
                                    <td>{grado.centroImparticion ?? ''}</td>
                                    <td>
                                        <button
                                            className="btn-add"
                                            onClick={() => {
                                                setCreatingGradoId(grado.id as number);
                                                setAsigForm({ nombre: '', siglas: '', descripcion: '', aula: '' });
                                                setShowCreateModal(true);
                                            }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M12 5v14"></path>
                                                <path d="M5 12h14"></path>
                                            </svg>
                                            <span style={{ marginLeft: 6 }}>Añadir asignatura</span>
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
                </div>
            )}

            {isImporting && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: 'white', padding: 20, borderRadius: 8 }}>
                        <p>Se está procesando tu petición, por favor espera...</p>
                    </div>
                </div>
            )}

            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="modal-card">
                        <div className="modal-header">
                            <h3 className="modal-title">Añadir asignatura</h3>
                            <button className="modal-close" aria-label="Cerrar" onClick={() => { setShowCreateModal(false); setCreatingGradoId(null); }}>✕</button>
                        </div>
                        <div className="modal-body">
                            <label className="modal-label">Nombre</label>
                            <input className="modal-input" placeholder="Nombre" value={asigForm.nombre} onChange={(e) => setAsigForm({ ...asigForm, nombre: e.target.value })} />

                            <div style={{ display: 'flex', gap: 8 }}>
                                <div style={{ flex: 1 }}>
                                    <label className="modal-label">Siglas</label>
                                    <input className="modal-input" placeholder="Siglas" value={asigForm.siglas} onChange={(e) => setAsigForm({ ...asigForm, siglas: e.target.value })} />
                                </div>
                                <div style={{ width: 160 }}>
                                    <label className="modal-label">Aula (Teoría)</label>
                                    <input className="modal-input" placeholder="Aula" value={asigForm.aula} onChange={(e) => setAsigForm({ ...asigForm, aula: e.target.value })} />
                                </div>
                            </div>

                            <label className="modal-label">Descripción</label>
                            <textarea className="modal-textarea" placeholder="Descripción ampliada" value={asigForm.descripcion} onChange={(e) => setAsigForm({ ...asigForm, descripcion: e.target.value })} />
                        </div>
                        <div className="modal-actions">
                            <button className="pagination-button" onClick={() => { setShowCreateModal(false); setCreatingGradoId(null); }}>Cancelar</button>
                            <button className="btn-add" onClick={handleCreateAsignatura}>Crear y asignar</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="pagination" style={{ marginTop: 12 }}>
                <button
                    className={`pagination-button ${page === 1 ? 'disabled' : ''}`}
                    onClick={handlePreviousPage}
                    disabled={page === 1}
                    aria-disabled={page === 1}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="icon icon-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6" />
                    </svg>
                    <span style={{ marginLeft: 6 }}>Anterior</span>
                </button>

                <span className="pagination-info">
                    Página {page} de {totalPages}
                </span>

                <button
                    className={`pagination-button ${page === totalPages ? 'disabled' : ''}`}
                    onClick={handleNextPage}
                    disabled={page === totalPages}
                    aria-disabled={page === totalPages}
                >
                    <span style={{ marginRight: 6 }}>Siguiente</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="icon icon-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
