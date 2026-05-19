import type { Asignatura } from '../../../types';

export default function EquipoDocente({ asignatura }: { asignatura: Asignatura | null }) {
    return (
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-navy-900">
            <h4 className="text-md font-bold text-navy-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="text-sky-500">📧</span> Equipo Docente
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {asignatura?.profesoresDetalle && asignatura.profesoresDetalle.length > 0 ? (
                asignatura.profesoresDetalle.map(function(profesor) {
                  return (
                    <div key={profesor.id} className="flex items-center p-4 bg-gray-50 dark:bg-navy-900/50 rounded-xl border border-gray-100 dark:border-navy-800 hover:border-sky-200 dark:hover:border-sky-900/50 transition-colors group">
                      <div className="h-10 w-10 rounded-full bg-sky-100 dark:bg-sky-900/30 flex items-center justify-center text-sky-600 dark:text-sky-400 font-bold text-sm">
                        {profesor.nombre.charAt(0)}{profesor.apellido.charAt(0)}
                      </div>
                      <div className="ml-3 overflow-hidden">
                        <p className="text-sm font-semibold text-navy-900 dark:text-white truncate">
                          {profesor.nombre} {profesor.apellido}
                        </p>
                        <a 
                          href={'mailto:' + profesor.email} 
                          className="text-xs text-sky-600 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-300 flex items-center gap-1 transition-colors"
                        >
                          {profesor.email}
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity">↗</span>
                        </a>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500 italic">No hay profesores asignados</p>
              )}
            </div>
          </div>
    );
}
