type LogrosHeaderProps ={
  obtenidos: number;
  total: number;
  porcentaje: number;
}

export default function LogrosHeader({ obtenidos, total, porcentaje }: LogrosHeaderProps) {
  return (
    <div className="rounded-xl border border-navy-700/30 bg-gradient-to-r from-navy-950 to-navy-800 p-6 text-white shadow-lg">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold">Tu Progreso de Logros</h3>
          <p className="mt-1 text-sky-100">{obtenidos} de {total} logros desbloqueados</p>
        </div>
        <div className="text-4xl font-bold text-sky-400">{porcentaje}%</div>
      </div>
      <div className="mt-4 h-3 w-full rounded-full border border-white/5 bg-white/10">
        <div
          className="h-3 rounded-full bg-sky-500 shadow-[0_0_10px_rgba(14,165,233,0.5)] transition-all duration-1000"
          style={{ width: porcentaje + '%' }}
        />
      </div>
    </div>
  );
}