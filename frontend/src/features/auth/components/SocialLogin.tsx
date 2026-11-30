type Provider = 'google' | 'microsoft';

type Props = {
  /** Solo se muestran los proveedores que la institución tiene configurados */
  providers: Provider[];
  onSSO: (provider: Provider) => void;
  disabled?: boolean;
};

const LABELS: Record<Provider, string> = { google: 'Google', microsoft: 'Microsoft' };

function ProviderIcon({ provider }: { provider: Provider }) {
  if (provider === 'microsoft') {
    return (
      <svg aria-hidden="true" viewBox="0 0 21 21" className="h-4 w-4">
        <path fill="#f25022" d="M1 1h9v9H1z" /><path fill="#7fba00" d="M11 1h9v9h-9z" />
        <path fill="#00a4ef" d="M1 11h9v9H1z" /><path fill="#ffb900" d="M11 11h9v9h-9z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      <path fill="#4285F4" d="M22.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h6a5.1 5.1 0 0 1-2.2 3.4v2.8h3.6c2-1.9 3.2-4.7 3.2-8Z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.8 14c-.2-.7-.4-1.3-.4-2s.2-1.3.4-2V7.1H2.1a11 11 0 0 0 0 9.8L5.8 14Z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1L5.8 10c.9-2.7 3.3-4.6 6.2-4.6Z" />
    </svg>
  );
}

export default function SocialLogin({ providers, onSSO, disabled }: Props) {
  if (providers.length === 0) return null;
  return (
    <div className="mt-6">
      <div className="mb-4 flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-navy-800" /> o con tu cuenta del centro <span className="h-px flex-1 bg-slate-200 dark:bg-navy-800" />
      </div>
      <div className="grid gap-2 sm:grid-flow-col">
        {providers.map((p) => (
          <button key={p} type="button" onClick={() => onSSO(p)} disabled={disabled}
            className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 dark:border-navy-800 dark:bg-navy-950 dark:text-white dark:hover:bg-navy-900">
            <ProviderIcon provider={p} /> {LABELS[p]}
          </button>
        ))}
      </div>
    </div>
  );
}
