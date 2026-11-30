import { Link } from 'react-router-dom';
import { useTheme } from '../../../shared/context/ThemeContext';
import useLogin from '../hooks/useLogin';
import LoginForm from '../components/LoginForm';

export default function LoginPage() {
  const { dark, toggle } = useTheme();
  const { username, setUsername, password, setPassword, showPassword,
    toggleShowPassword,error,loading,handleSubmit } = useLogin();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black lg:grid lg:grid-cols-[1.05fr_0.95fr]">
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

      <section className="relative hidden overflow-hidden bg-navy-950 p-12 text-white lg:flex lg:flex-col lg:justify-between"><img src="/logo.png" alt="FiDLearn" className="relative z-10 h-16 w-fit object-contain brightness-0 invert" /><div className="relative z-10 max-w-xl pb-12"><p className="text-sm font-bold uppercase tracking-[0.2em] text-sky-300">Tu aula, sin complicaciones</p><h1 className="mt-5 text-5xl font-bold leading-tight tracking-tight">Sabe qué toca.<br />Aprende a tu ritmo.</h1><p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">Asignaturas, tareas, fechas y mensajes organizados para que puedas centrarte en aprender.</p><div className="mt-10 grid grid-cols-3 gap-3 text-sm">{['Todo en un lugar', 'Próximos pasos claros', 'Accesible para ti'].map((benefit, index) => <div key={benefit} className="rounded-2xl border border-white/10 bg-white/[0.06] p-4"><span className="mb-3 flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 font-bold">{index + 1}</span>{benefit}</div>)}</div></div><div className="absolute -bottom-40 -right-32 h-[32rem] w-[32rem] rounded-full bg-sky-500/20 blur-3xl" /></section>

      <main className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10"><div className="w-full max-w-md">
        <div className="mb-8"><img src="/logo.png" alt="FiDLearn" className="mb-10 h-16 w-auto object-contain lg:hidden" /><p className="text-sm font-bold text-sky-600 dark:text-sky-400">Te damos la bienvenida</p><h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 dark:text-white">Entra en tu aula</h2><p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400">Usa el usuario y la contraseña de tu cuenta FiDLearn.</p></div>

        <LoginForm
          username={username}
          password={password}
          showPassword={showPassword}
          loading={loading}
          error={error}
          onUsernameChange={setUsername}
          onPasswordChange={setPassword}
          onToggleShowPassword={toggleShowPassword}
          onSubmit={handleSubmit}
        />

        <div className="mt-8 border-t border-gray-200 pt-6 dark:border-navy-900">
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="font-medium text-sky-600 dark:text-sky-400 hover:text-sky-500">
              Crear una cuenta
            </Link>
          </p>
        </div>
      </div>
      </main>
    </div>
  );
}
