import { useEffect, useMemo, useState } from 'react';
import type { Logro } from '../types';
import { logrosApi } from '../api/logros';
import { LOGRO_CATEGORIES, type LogroFilter } from '../types';

export function useLogros() {
  const [logros, setLogros] = useState<Logro[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<LogroFilter>('TODOS');

  useEffect(function () {
    logrosApi.getAll()
      .then(function (res) {
        setLogros(res.data);
      })
      .catch(function () {})
      .finally(function () {
        setLoading(false);
      });
  }, []);

  const summary = useMemo(function () {
    const obtenidos = logros.filter(function (logro) {
      return logro.obtenido;
    }).length;

    const total = logros.length;
    const porcentaje = total > 0 ? Math.round((obtenidos * 100) / total) : 0;

    return { obtenidos, total, porcentaje };
  }, [logros]);

  const filteredLogros = useMemo(function () {
    return filter === 'TODOS'
      ? logros
      : logros.filter(function (logro) {
          return logro.categoria === filter;
        });
  }, [filter, logros]);

  return { logros, loading, filter, setFilter, categories: LOGRO_CATEGORIES, filteredLogros, summary };
}