import type { Usuario } from '../types';

type Props = {
  usuarios: Usuario[];
  loading: boolean;
};

const getRoleColor = (role: string | undefined): string => {
  if (role === 'ROLE_ADMIN') return 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300';
  if (role === 'ROLE_PROFESOR') return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300';
  return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300';
};

export default function UsuariosTable({ usuarios, loading }: Props) {
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
      </div>
    );
  }

  if (usuarios.length === 0) {
    return <p className="py-12 text-center text-gray-500 dark:text-gray-400">No se encontraron usuarios</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm dark:bg-navy-950 border border-gray-200 dark:border-navy-900">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-navy-900">
        <thead className="bg-gray-50 dark:bg-navy-900/50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
              Nombre
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
              Usuario
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
              Email
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
              Grado
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
              Lectura
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
              Rol
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">
              Puntuación
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-navy-900">
          {usuarios.map((u) => (
            <tr key={u.id} className="hover:bg-gray-50 transition dark:hover:bg-navy-900/40">
              <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-navy-900 dark:text-white">
                {u.nombre} {u.apellido}
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">{u.username}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">{u.email}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">{u.gradoNombre || '-'}</td>
              <td className="whitespace-nowrap px-6 py-4 text-sm">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    u.easyReadingMode
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  {u.easyReadingMode ? 'Easy Reading Mode' : 'Normal'}
                </span>
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-sm">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${getRoleColor(u.role)}`}>
                  {u.role?.replace('ROLE_', '')}
                </span>
              </td>
              <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                <span className="inline-flex items-center gap-1">
                  {String.fromCharCode(11088)} {u.puntuacion?.toFixed(1) ?? '0.0'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
