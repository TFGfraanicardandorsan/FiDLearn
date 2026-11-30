import React from 'react';
import type { RegisterRequest } from '../types';

type RegisterFormState = RegisterRequest & {
  confirmPassword: string;
};

type Props = {
  form: RegisterFormState;
  showPassword: boolean;
  showConfirmPassword: boolean;
  loading: boolean;
  error?: string;
  onFieldChange: (field: keyof RegisterFormState, value: string) => void;
  onToggleShowPassword: () => void;
  onToggleShowConfirmPassword: () => void;
  onSubmit: (e?: React.FormEvent) => void;
};

const inputClass =
  'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 transition-colors focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20 dark:border-navy-700 dark:bg-navy-900 dark:text-white';

const PasswordIcon = ({ visible }: { visible: boolean }) => {
  if (visible) {
    return (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
        />
      </svg>
    );
  }
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );
};

export default function RegisterForm({
  form,
  showPassword,
  showConfirmPassword,
  loading,
  error,
  onFieldChange,
  onToggleShowPassword,
  onToggleShowConfirmPassword,
  onSubmit,
}: Props) {
  return (
    <>
      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/30 dark:text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-5"><div><h2 className="text-lg font-bold text-navy-900 dark:text-white">Tus datos</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Los usaremos para identificarte en tus clases.</p></div><div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Nombre</label>
            <input
              type="text"
              value={form.nombre}
              onChange={(e) => onFieldChange('nombre', e.target.value)}
              required
              autoComplete="given-name"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Apellido</label>
            <input
              type="text"
              value={form.apellido}
              onChange={(e) => onFieldChange('apellido', e.target.value)}
              required
              autoComplete="family-name"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2"><div>
          <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => onFieldChange('email', e.target.value)}
            required
            autoComplete="email"
            className={inputClass}
          />
        </div><div><label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Teléfono <span className="font-normal text-gray-400">(opcional)</span></label>
          <input
            type="tel"
            value={form.telefono}
            onChange={(e) => onFieldChange('telefono', e.target.value)}
            className={inputClass}
            autoComplete="tel"
          />
        </div></div><div className="border-t border-gray-200 pt-5 dark:border-navy-900"><h2 className="text-lg font-bold text-navy-900 dark:text-white">Datos de acceso</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Elige cómo quieres entrar en FiDLearn.</p></div>

        <div>
          <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Usuario</label>
          <input
            type="text"
            value={form.username}
            onChange={(e) => onFieldChange('username', e.target.value)}
            required
            autoComplete="username"
            placeholder="Elige un nombre de usuario"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">Contraseña</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => onFieldChange('password', e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className={inputClass + ' pr-10'}
            />
            <button
              type="button"
              onClick={onToggleShowPassword}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-navy-700 dark:hover:text-gray-300"
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              <PasswordIcon visible={showPassword} />
            </button>
          </div>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
            Min. 8 caracteres, mayúscula, minúscula, número y carácter especial
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-navy-900 dark:text-gray-300">
            Confirmar contraseña
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={(e) => onFieldChange('confirmPassword', e.target.value)}
              required
              autoComplete="new-password"
              className={inputClass + ' pr-10'}
            />
            <button
              type="button"
              onClick={onToggleShowConfirmPassword}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-navy-700 dark:hover:text-gray-300"
              aria-label={showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              <PasswordIcon visible={showConfirmPassword} />
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-navy-900 py-3.5 font-bold text-white shadow-sm transition hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-sky-500 dark:hover:bg-sky-600"
        >
          {loading ? 'Creando tu espacio…' : 'Crear mi cuenta'}
        </button>
      </form>
    </>
  );
}
