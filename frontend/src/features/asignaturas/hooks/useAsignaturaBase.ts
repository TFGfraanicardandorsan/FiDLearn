import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { asignaturasApi } from "../api/asignaturas";
import { gradosApi } from "../../grados/api/grados";
import { usuariosApi } from "../../auth/api/endpointsApi";
import type { Asignatura } from "../types";
import type { Grado } from "../../grados/types";

export function useAsignaturaBase(id?: string, isNew?: boolean) {
  const navigate = useNavigate();

  const [asignatura, setAsignatura] = useState<Asignatura | null>(null);
  const [gradosList, setGradosList] = useState<Grado[]>([]);
  const [meId, setMeId] = useState<number | null>(null);

  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState<Partial<Asignatura>>({
    nombre: "",
    descripcion: "",
    url: "",
    aula: "",
    siglas: "",
    gradoId: 0,
  });

  function update(field: string, value: any) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  useEffect(() => {
    // ===== asignatura =====
    if (!isNew && id) {
      asignaturasApi
        .getById(Number(id))
        .then((r) => {
          setAsignatura(r.data);
          setForm(r.data);
        })
        .catch(() => setError("No encontramos esta asignatura o no tienes acceso."))
        .finally(() => setLoading(false));
    }

    // ===== usuario actual =====
    usuariosApi
      .me()
      .then((r) => setMeId(r.data.id))
      .catch(() => {});

    // ===== grados =====
    gradosApi
      .getAll()
      .then((r) => {
        setGradosList(r.data);

        if (isNew && r.data.length > 0) {
          update("gradoId", r.data[0].id);
        }
      })
      .catch(() => {});
  }, [id, isNew]);

  // ===== submit =====
  async function handleSubmitAsignatura(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (isNew) {
        const res = await asignaturasApi.create(form);
        navigate(`/asignaturas/${res.data.id}`);
      } else {
        const res = await asignaturasApi.update(Number(id), form);
        setAsignatura(res.data);
        setForm(res.data);
        setEditing(false);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || "No se ha podido guardar la asignatura");
    } finally {
      setSaving(false);
    }
  }

  function cancelEditing() {
    if (asignatura) setForm(asignatura);
    setError("");
    setEditing(false);
  }

  return { asignatura, setAsignatura, gradosList, meId, form, update, loading, error,
    saving, handleSubmitAsignatura, navigate, editing, setEditing, cancelEditing };
}
