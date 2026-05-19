import useUsuarios from '../hooks/useUsuarios';
import UsuariosSearchBar from '../components/UsuariosSearchBar';
import UsuariosTable from '../components/UsuariosTable';
import CsvImportModal from '../components/CsvImportModal';

export default function UsuariosPage() {
  const { items, search, setSearch, loading, showCsvModal, csvFile,setCsvFile,
    importing,importResult,isAdmin,handleSearch,handleImportCsv,resetCsvModal,closeCsvModal} = useUsuarios();

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-navy-900 dark:text-white">Usuarios</h2>

      <UsuariosSearchBar
        search={search}
        loading={loading}
        isAdmin={isAdmin}
        onSearchChange={setSearch}
        onSearch={handleSearch}
        onOpenCsvModal={resetCsvModal}
      />

      <UsuariosTable usuarios={items} loading={loading} />

      <CsvImportModal
        isOpen={showCsvModal}
        csvFile={csvFile}
        importing={importing}
        importResult={importResult}
        onFileChange={setCsvFile}
        onImport={handleImportCsv}
        onClose={closeCsvModal}
      />
    </div>
  );
}