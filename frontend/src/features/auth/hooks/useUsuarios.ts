import { useEffect, useState } from 'react';
import { usuariosApi } from '../api/endpointsApi';
import type { Usuario } from '../types';

type ImportResult = {
  importados: Usuario[];
  errores: string[];
} | null;

export default function useUsuarios() {
  const [items, setItems] = useState<Usuario[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult>(null);
  const [userRole, setUserRole] = useState('');

  const loadUsuarios = () => {
    setLoading(true);
    usuariosApi
      .getAll()
      .then((res) => {
        setItems(res.data);
      })
      .catch(() => {})
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadUsuarios();
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        const parsed = JSON.parse(stored);
        setUserRole(parsed.role || '');
      }
    } catch {
      // silently fail
    }
  }, []);

  const handleSearch = () => {
    setLoading(true);
    const promise = search.trim() ? usuariosApi.search(search) : usuariosApi.getAll();
    promise
      .then((res) => {
        setItems(res.data);
      })
      .catch(() => {})
      .finally(() => {
        setLoading(false);
      });
  };

  const handleImportCsv = () => {
    if (!csvFile) return;
    setImporting(true);
    setImportResult(null);
    usuariosApi
      .importCsv(csvFile)
      .then((res) => {
        setImportResult(res.data);
        loadUsuarios();
      })
      .catch((err: unknown) => {
        const msg = (err as any)?.response?.data?.message || (err as Error).message || 'Error al importar';
        setImportResult({ importados: [], errores: [msg] });
      })
      .finally(() => {
        setImporting(false);
      });
  };

  const resetCsvModal = () => {
    setShowCsvModal(true);
    setImportResult(null);
    setCsvFile(null);
  };

  const closeCsvModal = () => {
    setShowCsvModal(false);
  };

  const isAdmin = userRole === 'ROLE_ADMIN';

  return { items, search,setSearch,loading,showCsvModal,csvFile,setCsvFile,
    importing,importResult,isAdmin,handleSearch,handleImportCsv,resetCsvModal,closeCsvModal} as const;
}
