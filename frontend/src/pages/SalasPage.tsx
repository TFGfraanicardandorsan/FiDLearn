import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { asignaturasApi, salasApi } from '@/api/endpoints';
import {
  Asignatura,
  Sala,
  SalaCreateRequest,
  SalaTokenRequest,
  SalaTokenResponse,
} from '../types';

export function SalasPage({ asignaturaId }: { asignaturaId?: number }) {
  const params = useParams<{ id?: string }>();
  const resolvedParamId = params.id ? Number(params.id) : null;
  const initialAsignaturaId = asignaturaId ?? (Number.isNaN(resolvedParamId ?? NaN) ? null : resolvedParamId);
  const [asignaturas, setAsignaturas] = useState<Asignatura[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [tokenResponse, setTokenResponse] = useState<SalaTokenResponse | null>(null);
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [selectedSalaId, setSelectedSalaId] = useState<number | null>(null);
  const [selectedPersonaId, setSelectedPersonaId] = useState<number | null>(null);
  const [currentAsignaturaId, setCurrentAsignaturaId] = useState<number | null>(initialAsignaturaId);
  const salaSeleccionada = useMemo(
    () => salas.find((s) => s.id === selectedSalaId) ?? null,
    [salas, selectedSalaId]
  );

  useEffect(() => {
    asignaturasApi.getAll().then((res) => setAsignaturas(res.data));
  }, []);

  useEffect(() => {
    if (asignaturaId && asignaturaId !== currentAsignaturaId) {
      setCurrentAsignaturaId(asignaturaId);
    } else if (!asignaturaId && resolvedParamId && resolvedParamId !== currentAsignaturaId) {
      setCurrentAsignaturaId(resolvedParamId);
    }
  }, [asignaturaId, resolvedParamId, currentAsignaturaId]);

  useEffect(() => {
    if (!currentAsignaturaId && asignaturas.length) {
      setCurrentAsignaturaId(asignaturas[0].id);
    }
  }, [asignaturas, currentAsignaturaId]);

  useEffect(() => {
    if (!currentAsignaturaId) {
      setSalas([]);
      setSelectedSalaId(null);
      setSelectedPersonaId(null);
      return;
    }
    salasApi.listarPorAsignatura(currentAsignaturaId).then((res) => {
      setSalas(res.data);
      if (res.data.length) {
        const primeraSala = res.data[0];
        setSelectedSalaId(primeraSala.id);
        if (primeraSala.asignaciones.length) {
          setSelectedPersonaId(primeraSala.asignaciones[0].personaId);
        } else {
          setSelectedPersonaId(null);
        }
      } else {
        setSelectedSalaId(null);
        setSelectedPersonaId(null);
      }
    });
  }, [currentAsignaturaId]);

  const handleToken = async () => {
    if (!selectedSalaId || !selectedPersonaId) {
      return;
    }
    const payload: SalaTokenRequest = {
      salaId: selectedSalaId,
      personaId: selectedPersonaId,
    };
    const { data } = await salasApi.generarToken(payload);
    const decodeJwt = (token: string) => {
      try {
        return JSON.parse(atob(token.split('.')[1]));
      } catch {
        return null;
      }
    };
    setTokenResponse(data);
    const encodedToken = encodeURIComponent(data.token);
    const nextEmbedUrl = `https://localhost:8443/${data.jitsiRoom}?jwt=${encodedToken}`;
    setEmbedUrl(nextEmbedUrl);
    console.log('payload', payload);
    console.log('token data', data);
    console.log(nextEmbedUrl);
    console.log('jwt claims', decodeJwt(data.token)); // usando una función helper
  };

  return (
    <div>
      <h2>Salas</h2>
      <CrearSalaForm />
      <section>
        <label>
          Asignatura:
          <select
            value={currentAsignaturaId ?? ''}
            disabled={!asignaturas.length}
            onChange={(event) => {
              const parsed = Number(event.target.value);
              setCurrentAsignaturaId(Number.isNaN(parsed) ? null : parsed);
            }}
          >
            <option value="" disabled>
              {asignaturas.length ? 'Selecciona una asignatura' : 'Cargando asignaturas...'}
            </option>
            {asignaturas.map((asignatura) => (
              <option key={asignatura.id} value={asignatura.id}>
                {asignatura.nombre}
              </option>
            ))}
          </select>
        </label>
      </section>
      <section>
        <label>
          Sala:
          <select
            value={selectedSalaId ?? ''}
            onChange={(event) => setSelectedSalaId(Number(event.target.value))}
          >
            <option value="" disabled>
              Selecciona una sala
            </option>
            {salas.map((sala) => (
              <option key={sala.id} value={sala.id}>
                {sala.titulo} ({sala.estado})
              </option>
            ))}
          </select>
        </label>
        {salaSeleccionada && (
          <label>
            Persona asignada:
            <select
              value={selectedPersonaId ?? ''}
              disabled={salaSeleccionada.asignaciones.length === 0}
              onChange={(event) => setSelectedPersonaId(Number(event.target.value))}
            >
              <option value="" disabled>
                {salaSeleccionada.asignaciones.length === 0
                  ? 'No hay asignaciones'
                  : 'Selecciona una persona'}
              </option>
              {salaSeleccionada.asignaciones.map((asignacion) => (
                <option key={asignacion.personaId} value={asignacion.personaId}>
                  {asignacion.personaNombre} ({asignacion.rol})
                </option>
              ))}
            </select>
          </label>
        )}
      </section>
      <button type="button" onClick={handleToken}>
        Generar token
      </button>
      {tokenResponse && (
        <div>
          <p>Token: {tokenResponse.token}</p>
          <p>Expira en: {tokenResponse.expiraEn}</p>
          <p>Jitsi room: {tokenResponse.jitsiRoom}</p>
        </div>
      )}
      {embedUrl && (
        <div style={{ border: '1px solid #ccc', marginTop: 16 }}>
          <iframe
            title="Jitsi meeting"
            src={embedUrl}
            style={{ width: '100%', height: 480 }}
            allow="camera; microphone; fullscreen"
          />
          <div style={{ display: 'flex', gap: 8, padding: '8px 0' }}>
            <button type="button" onClick={() => window.open(embedUrl, '_blank')}>
              Abrir en nueva pestaña con el JWT
            </button>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(embedUrl)}
            >
              Copiar enlace de unión
            </button>
          </div>
        </div>
      )}
      <ul>
        {salas.map((s) => (
          <li key={s.id}>
            {s.titulo} ({s.estado}) — {s.jitsiRoom}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CrearSalaForm() {
  const [tituloBase, setTituloBase] = useState('Estudio');
  const [porcentaje, setPorcentaje] = useState(30);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload: SalaCreateRequest = {
      asignaturaId: 1,
      profesorId: 5,
      porcentajeSalas: porcentaje,
      horaInicio: '2026-03-18T10:00:00',
      horaFin: '2026-03-18T12:00:00',
      tituloBase,
    };
    const { data } = await salasApi.crear(payload);
    console.log('Salas creadas', data);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={tituloBase} onChange={(e) => setTituloBase(e.target.value)} placeholder="Título base" />
      <input
        type="number"
        value={porcentaje}
        min={1}
        max={100}
        onChange={(e) => setPorcentaje(+e.target.value)}
      />
      <button type="submit">Crear salas</button>
    </form>
  );
}

