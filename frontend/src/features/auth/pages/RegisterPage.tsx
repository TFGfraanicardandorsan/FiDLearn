import { Link } from 'react-router-dom';
import { useTheme } from '../../../shared/context/ThemeContext';
import useRegister from '../hooks/useRegister';
import RegisterForm from '../components/RegisterForm';

export default function RegisterPage() {
  const { dark, toggle } = useTheme();
  const { form, updateField, showPassword,toggleShowPassword,showConfirmPassword,
    toggleShowConfirmPassword,error,loading,handleSubmit } = useRegister();

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-black sm:px-6 lg:py-12">
      <button
        onClick={toggle}
        className="fixed right-4 top-4 z-20 rounded-xl bg-white p-2.5 text-gray-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 dark:bg-navy-900 dark:text-white dark:ring-navy-800"
        title={dark ? 'Modo claro' : 'Modo oscuro'}
      >
        {dark ? (
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        ) : (
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>

      <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-navy-900 dark:bg-navy-950"><div className="bg-navy-950 px-6 py-8 text-white sm:px-10"><img src="/logo.png" alt="FiDLearn" className="h-14 w-auto object-contain brightness-0 invert" /><p className="mt-8 text-sm font-bold uppercase tracking-[0.18em] text-sky-300">Nueva cuenta</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Prepara tu espacio de aprendizaje</h1><p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Completa tus datos una sola vez. Después entrarás directamente en tu panel de estudiante.</p></div><div className="p-6 sm:p-10">

        <RegisterForm
          form={form}
          showPassword={showPassword}
          showConfirmPassword={showConfirmPassword}
          loading={loading}
          error={error}
          onFieldChange={updateField}
          onToggleShowPassword={toggleShowPassword}
          onToggleShowConfirmPassword={toggleShowConfirmPassword}
          onSubmit={handleSubmit}
        />

        <p className="mt-8 border-t border-gray-200 pt-6 text-center text-sm text-gray-500 dark:border-navy-900 dark:text-gray-400">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-sky-600 dark:text-sky-400 hover:text-sky-500">
            Volver al inicio de sesión
          </Link>
        </p></div>
      </div>
    </div>
  );
}
