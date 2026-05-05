import { useEffect, useState } from 'react';
import { useAuth } from '../features/auth/context/AuthContext';

export default function ProfileSettingsPage() {
  const { user, updateEasyReadingMode } = useAuth();
  const [enabled, setEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setEnabled(user?.easyReadingMode ?? false);
  }, [user?.easyReadingMode]);

  const handleToggle = async (nextValue: boolean) => {
    setEnabled(nextValue);
    setSaving(true);
    setError('');

    try {
      await updateEasyReadingMode(nextValue);
    } catch (err) {
      setEnabled(user?.easyReadingMode ?? false);
      setError('No se pudo guardar la preferencia. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Perfil y accesibilidad</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Ajusta tus preferencias de lectura. Los cambios se guardan en tu cuenta y se aplican en toda la aplicación sin recargar la página.
        </p>
      </div>

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Easy Reading Mode</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-600 dark:text-gray-300">
              Cambia la tipografía global a OpenDyslexic para mejorar la legibilidad. La preferencia se sincroniza con tu perfil para que esté disponible en otros dispositivos.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-3 select-none">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Desactivado</span>
            <span className="relative inline-flex items-center">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={enabled}
                onChange={(e) => { void handleToggle(e.target.checked); }}
                disabled={saving}
                aria-describedby="easy-reading-help"
              />
              <span className="h-7 w-14 rounded-full bg-gray-300 transition peer-checked:bg-indigo-600 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-2 dark:bg-gray-600" />
              <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-7" />
            </span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Activado</span>
          </label>
        </div>

        <p id="easy-reading-help" className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          {saving ? 'Guardando cambios...' : enabled ? 'OpenDyslexic está activo en esta sesión.' : 'Actívalo cuando necesites una lectura más cómoda.'}
        </p>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {error}
          </p>
        )}

        <div className="mt-5 rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-600 dark:bg-gray-900/40 dark:text-gray-300">
          <p><span className="font-medium">Usuario:</span> {user?.username}</p>
          <p><span className="font-medium">Rol:</span> {user?.role?.replace('ROLE_', '')}</p>
        </div>
      </section>
    </div>
  );
}