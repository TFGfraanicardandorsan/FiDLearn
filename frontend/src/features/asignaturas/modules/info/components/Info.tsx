import type { Asignatura } from '../../../types';
import EquipoDocente from '../../profesores/components/EquipoDocente';

export default function Info({ asignatura }: { asignatura: Asignatura | null }  ) {
  return (
    <div className="space-y-6 rounded-2xl bg-white dark:bg-navy-950 p-8 shadow-lg border border-gray-100 dark:border-navy-900 transition-colors">
          <div className="border-b border-gray-100 dark:border-navy-900 pb-4">
            <h3 className="text-xl font-bold text-navy-900 dark:text-white">Información de la asignatura</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Detalles técnicos y académicos</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors"><strong>Nombre:</strong> {asignatura ? asignatura.nombre : ''}</p>
              <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors"><strong>Siglas:</strong> {asignatura ? asignatura.siglas : ''}</p>
              <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors leading-relaxed"><strong>Descripción:</strong> {asignatura && asignatura.descripcion ? asignatura.descripcion : 'Sin descripción'}</p>
              {asignatura && asignatura.aula && <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors"><strong>Aula:</strong> {asignatura.aula}</p>}
            </div>
            <div className="space-y-4">
              {asignatura && asignatura.url && (
                <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors">
                  <strong>URL:</strong> <a href={asignatura.url} target="_blank" rel="noopener noreferrer" className="text-sky-500 hover:text-sky-600 font-bold transition-colors">{asignatura.url}</a>
                </p>
              )}
              <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors"><strong>Grado:</strong> {asignatura && asignatura.gradoNombre ? asignatura.gradoNombre : 'N/A'}</p>
              <p className="text-sm text-navy-900 dark:text-gray-300 transition-colors"><strong>Coordinador:</strong> {asignatura && asignatura.creadorNombre ? asignatura.creadorNombre : 'N/A'}</p>
              <div className="flex gap-4 pt-2">
                <div className="bg-sky-50 dark:bg-sky-900/10 px-3 py-2 rounded-xl border border-sky-100 dark:border-sky-900/20">
                  <p className="text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-widest">Profesores</p>
                  <p className="text-lg font-bold text-navy-900 dark:text-white">{asignatura && asignatura.profesorIds ? asignatura.profesorIds.length : 0}</p>
                </div>
                <div className="bg-navy-50 dark:bg-navy-900/50 px-3 py-2 rounded-xl border border-navy-100 dark:border-navy-900">
                  <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Estudiantes</p>
                  <p className="text-lg font-bold text-navy-900 dark:text-white">{asignatura && asignatura.estudianteIds ? asignatura.estudianteIds.length : 0}</p>
                </div>
              </div>
            </div>
          </div>
          {/* Equipo Docente section */}
          <EquipoDocente asignatura={asignatura} />
        </div>
  );    
}