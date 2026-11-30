import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppIcon, type IconName } from './AppIcon';

type GuideStep = { title: string; description: string; path: string; action: string; icon: IconName };

const steps: GuideStep[] = [
  { title: 'Empieza en Inicio', description: 'Aquí verás qué requiere tu atención: próximas entregas, avisos y el acceso a tus asignaturas.', path: '/', action: 'Ir a Inicio', icon: 'home' },
  { title: 'Todo parte de tus asignaturas', description: 'Entra en una asignatura para encontrar materiales, tareas, tutorías y tus notas de esa materia.', path: '/asignaturas', action: 'Ver asignaturas', icon: 'book' },
  { title: 'Planifica sin sorpresas', description: 'Consulta el calendario para organizar entregas, evaluaciones y clases desde un único lugar.', path: '/calendario', action: 'Abrir calendario', icon: 'calendar' },
];

export function StudentGuide({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  if (!open) return null;
  const current = steps[step];
  const finish = (goToStep: boolean) => { onClose(); setStep(0); if (goToStep) navigate(current.path); };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-navy-950/65 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="guide-title">
      <div className="w-full max-w-lg rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-navy-950 sm:rounded-3xl sm:p-8">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">Guía rápida · {step + 1} de {steps.length}</p><h2 id="guide-title" className="mt-2 text-2xl font-bold tracking-tight text-navy-900 dark:text-white">Tu primer recorrido</h2></div>
          <button onClick={() => finish(false)} className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-navy-900 dark:hover:bg-navy-900 dark:hover:text-white" aria-label="Cerrar guía">✕</button>
        </div>
        <div className="rounded-2xl bg-sky-50 p-5 dark:bg-sky-900/20">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm dark:bg-navy-900 dark:text-sky-400"><AppIcon name={current.icon} className="h-6 w-6" /></span>
          <h3 className="mt-4 text-lg font-bold text-navy-900 dark:text-white">{current.title}</h3><p className="mt-2 leading-6 text-gray-600 dark:text-gray-300">{current.description}</p>
        </div>
        <div className="mt-6 flex items-center gap-2" aria-label="Progreso de la guía">{steps.map((_, index) => <span key={index} className={`h-1.5 flex-1 rounded-full ${index <= step ? 'bg-sky-500' : 'bg-gray-200 dark:bg-navy-800'}`} />)}</div>
        <div className="mt-7 flex items-center justify-between gap-3">
          <button onClick={() => step === 0 ? finish(false) : setStep((value) => value - 1)} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-navy-900">{step === 0 ? 'Omitir' : 'Anterior'}</button>
          {step < steps.length - 1 ? <button onClick={() => setStep((value) => value + 1)} className="rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-navy-800 dark:bg-sky-500">Siguiente</button> : <button onClick={() => finish(true)} className="rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-600">{current.action}</button>}
        </div>
      </div>
    </div>
  );
}
