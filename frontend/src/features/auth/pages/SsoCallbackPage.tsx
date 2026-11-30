import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loading from '../../../shared/components/Loading';

/**
 * Vuelta del inicio de sesión institucional. El backend redirige aquí con la
 * sesión en el fragmento (#token=…), que nunca llega a ningún servidor.
 */
export default function SsoCallbackPage() {
  const { completeLogin } = useAuth();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const token = params.get('token');
    const username = params.get('username');
    const role = params.get('role');
    // Borramos el token de la barra de direcciones y del historial
    window.history.replaceState(null, '', window.location.pathname);
    if (!token || !username || !role) { setFailed(true); return; }
    completeLogin({ token, username, role, easyReadingMode: params.get('easyReadingMode') === 'true' });
    navigate('/', { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!failed) return <Loading />;
  return (
    <div className="flex min-h-screen items-center justify-center p-6 text-center">
      <div>
        <p className="font-semibold text-navy-900 dark:text-white">No hemos podido completar el inicio de sesión.</p>
        <Link to="/login" className="mt-3 inline-block text-sm font-semibold text-sky-600 hover:underline">Volver al inicio de sesión</Link>
      </div>
    </div>
  );
}
