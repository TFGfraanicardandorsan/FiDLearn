import type { Usuario } from '../types';

type ImportResult = {
  importados: Usuario[];
  errores: string[];
} | null;

type Props = {
  isOpen: boolean;
  csvFile: File | null;
  importing: boolean;
  importResult: ImportResult;
  onFileChange: (file: File | null) => void;
  onImport: () => void;
  onClose: () => void;
};

export default function CsvImportModal({
  isOpen,
  csvFile,
  importing,
  importResult,
  onFileChange,
  onImport,
  onClose,
}: Props) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Importar usuarios desde CSV</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            title="Cerrar"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mb-4 rounded-lg bg-sky-50 p-4 text-sm text-sky-800 dark:bg-sky-900/30 dark:text-sky-300 border border-sky-100 dark:border-sky-900/50">
          <p className="mb-2 font-semibold">Formato del CSV (separado por ;)</p>
          <code className="block rounded bg-white/50 p-2 text-xs dark:bg-navy-900 dark:text-gray-300">
            username;password;nombre;apellido;email;telefono;rol;grado
          </code>
          <p className="mt-2 text-xs">
            <strong>Campos obligatorios:</strong> username, password, nombre, apellido, email
            <br />
            <strong>Campos opcionales:</strong> telefono, rol
            <br />
            <strong>Roles válidos:</strong> ESTUDIANTE (por defecto), PROFESOR, ADMIN
          </p>
        </div>

        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Seleccionar archivo CSV
          </label>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => {
              const files = e.target.files;
              onFileChange(files && files.length > 0 ? files[0] : null);
            }}
            className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700 dark:text-gray-300"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={onImport}
            disabled={!csvFile || importing}
            className="flex-1 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {importing ? 'Importando...' : 'Importar'}
          </button>
          <button
            onClick={onClose}
            className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-navy-900 hover:bg-gray-200 transition dark:bg-navy-900 dark:text-gray-300 dark:hover:bg-navy-800"
          >
            Cerrar
          </button>
        </div>

        {importResult && (
          <div className="mt-4 space-y-3">
            {importResult.importados.length > 0 && (
              <div className="rounded-lg bg-green-50 p-3 dark:bg-green-900/30">
                <p className="text-sm font-semibold text-green-800 dark:text-green-300">
                  {String.fromCharCode(9989)} {importResult.importados.length} usuario(s) importado(s) correctamente
                </p>
                <ul className="mt-1 list-disc pl-5 text-xs text-green-700 dark:text-green-400">
                  {importResult.importados.map((u) => (
                    <li key={u.id}>
                      {u.username} - {u.nombre} {u.apellido} ({u.role?.replace('ROLE_', '')})
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {importResult.errores.length > 0 && (
              <div className="rounded-lg bg-red-50 p-3 dark:bg-red-900/30">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-red-800 dark:text-red-300">
                    {String.fromCharCode(10060)} {importResult.errores.length} error(es)
                  </p>
                  <button
                    onClick={() => {
                      if (!importResult) return;
                      const blob = new Blob([importResult.errores.join('\n')], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'errores_importacion.txt';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="text-xs text-red-600 hover:underline dark:text-red-400"
                  >
                    Exportar a TXT
                  </button>
                </div>
                <div className="mt-2 max-h-40 overflow-y-auto text-xs text-red-700 dark:text-red-400">
                  <table className="w-full">
                    <tbody>
                      {importResult.errores.map((err, i) => (
                        <tr key={i} className="border-b border-red-200 dark:border-red-800">
                          <td className="py-1">{err}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
