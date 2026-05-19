type Props = {
  onSSO: (provider: 'google' | 'microsoft' | 'saml') => void;
  disabled?: boolean;
};

export default function SocialLogin({ onSSO, disabled }: Props) {
  return (
    <div className="mt-4">
      <p className="mb-3 text-center text-sm text-gray-500 dark:text-gray-400">O inicia sesión con</p>
      <div className="flex gap-2">
        <button
          onClick={() => onSSO('google')}
          disabled={disabled}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50 transition"
        >
          Google
        </button>
        <button
          onClick={() => onSSO('microsoft')}
          disabled={disabled}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50 transition"
        >
          Microsoft
        </button>
      </div>
    </div>
  );
}
