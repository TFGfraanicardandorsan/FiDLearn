import { Link } from 'react-router-dom';
import { useTheme } from '../../../shared/context/ThemeContext';
import useLogin from '../hooks/useLogin';
import LoginForm from '../components/LoginForm';
import SocialLogin from '../components/SocialLogin';

export default function LoginPage() {
  const { dark, toggle } = useTheme();
  const { username, setUsername, password, setPassword, showPassword,
    toggleShowPassword,error,loading,handleSubmit,handleSSO } = useLogin();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-900 to-sky-600 dark:from-black dark:to-navy-950 px-4 transition-colors">
      <button
        onClick={toggle}
        className="fixed top-4 right-4 rounded-full bg-white/20 dark:bg-navy-900/50 p-2.5 text-white backdrop-blur-sm hover:bg-white/30 dark:hover:bg-navy-800/50 transition"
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

      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-xl transition-colors">
        <div className="mb-6 text-center">
          <div className="flex justify-center mb-6">
            <img src="/logo.png" alt="FiDLearn" className="h-24 w-auto object-contain" />
          </div>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Aula Virtual — Inicia sesión</p>
        </div>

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

        <SocialLogin onSSO={handleSSO} disabled={loading} />

        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-navy-900">
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="font-medium text-sky-600 dark:text-sky-400 hover:text-sky-500">
              Regístrate ahora
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
