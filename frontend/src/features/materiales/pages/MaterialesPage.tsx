import { useState, type FormEvent } from 'react';
import type { Material } from '../types';
import { useMateriales } from '../hooks/useMateriales';
import MaterialesForm from '../components/MaterialesForm';
import MaterialesGrid from '../components/MaterialesGrid';
import { EMPTY_MATERIAL_FORM, MATERIAL_TYPES, type MaterialFormValues, type MaterialUpsertPayload } from '../types';

type ApiLikeError = {
  response?: {
    data?: {
      message?: string;
    };
  };
};

export default function MaterialesPage() {
  const { materiales, asignaturas, loading, saveMaterial, deleteMaterial } = useMateriales();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState<MaterialFormValues>(EMPTY_MATERIAL_FORM);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const payload: MaterialUpsertPayload = {
      titulo: form.titulo,
      descripcion: form.descripcion,
      urlRecurso: form.urlRecurso,
      tipo: form.tipo,
      asignaturaId: form.asignaturaId ? Number(form.asignaturaId) : null,
    };

    try {
      await saveMaterial(payload, editId);
      setShowForm(false);
      setEditId(null);
      setForm(EMPTY_MATERIAL_FORM);
    } catch (err) {
      const apiErr = err as ApiLikeError;
      setError(apiErr.response?.data?.message || 'Error al guardar material');
    }
  };

  const handleEdit = (material: Material) => {
    setForm({
      titulo: material.titulo,
      descripcion: material.descripcion || '',
      urlRecurso: material.urlRecurso || '',
      tipo: material.tipo as MaterialFormValues['tipo'],
      asignaturaId: material.asignaturaId ? String(material.asignaturaId) : '',
    });
    setEditId(material.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este material?')) return;
    try {
      await deleteMaterial(id);
    } catch {
      // Keep existing UX: fail silently on delete.
    }
  };

  const handleOpenNewForm = () => {
    setShowForm(true);
    setEditId(null);
    setError('');
    setForm(EMPTY_MATERIAL_FORM);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditId(null);
    setError('');
    setForm(EMPTY_MATERIAL_FORM);
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-navy-900 dark:text-white">Materiales</h2>
          <p className="text-gray-500 dark:text-gray-400">Gestiona tus materiales educativos</p>
        </div>
        <button
          onClick={handleOpenNewForm}
          className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 transition shadow-sm"
        >
          + Nuevo Material
        </button>
      </div>

      {showForm && (
        <MaterialesForm
          editId={editId}
          error={error}
          form={form}
          asignaturas={asignaturas}
          tipos={MATERIAL_TYPES}
          onSubmit={handleSubmit}
          onCancel={handleCancelForm}
          onFormChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
        />
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        </div>
      ) : (
        <MaterialesGrid materiales={materiales} onEdit={handleEdit} onDelete={handleDelete} />
      )}
    </div>
  );
}
