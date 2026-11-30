import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../features/auth/context/AuthContext';
import { ThemeProvider } from '../shared/context/ThemeContext';
import PrivateRoute from '../shared/components/PrivateRoute';
import Layout from '../shared/layouts/Layout';
import LoginPage from '../features/auth/pages/LoginPage';
import RegisterPage from '../features/auth/pages/RegisterPage';
import SsoCallbackPage from '../features/auth/pages/SsoCallbackPage';
import UsuariosPage from '../features/auth/pages/UsuariosPage';
import AnunciosPage from '../features/anuncios/pages/AnunciosPage';
import ValoracionesPage from '../features/valoraciones/pages/ValoracionesPage';
import FidquestPage from '../features/fidquest/pages/FidquestPage';
import CalendarioPage from '../features/calendario/pages/CalendarioPage';
import CalificacionesGlobalPage from '../features/calificaciones/pages/CalificacionesGlobalPage';
import ProfileSettingsPage from '../features/perfil/pages/ProfileSettingsPage';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import LogrosPage from '../features/logros/pages/LogrosPage';
import ClasesPage from '../features/clases/pages/ClasesPage';
import GradosPage from '../features/grados/pages/GradosPage';
import MaterialesPage from '../features/materiales/pages/MaterialesPage';
import MensajesPage from '../features/mensajes/pages/MensajesPage';
import QuestionBanksPage from '../features/cuestionarios/pages/QuestionBanksPage';
import QuestionBankDetailPage from '../features/cuestionarios/pages/QuestionBankDetailPage';
import SalasPage from '../features/salas/pages/SalasPage';
import ChatPage from '../features/chat/pages/ChatPage';
import AsignaturasPage from '../features/asignaturas/pages/AsignaturasPage';
import AsignaturaDetailPage from '../features/asignaturas/pages/AsignaturaDetailPage';
import SeguimientoPage from '../features/seguimiento/pages/SeguimientoPage';


export default function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login/sso" element={<SsoCallbackPage />} />

          {/* Protected */}
          <Route
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="anuncios" element={<AnunciosPage />} />
            <Route path="asignaturas" element={<AsignaturasPage />} />
            <Route path="salas" element={<SalasPage />} />
            <Route path="asignaturas/:id" element={<AsignaturaDetailPage />} />
            <Route path="calendario" element={<CalendarioPage />} />
            <Route path="mensajes" element={<MensajesPage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="calificaciones" element={<CalificacionesGlobalPage />} />
            <Route path="seguimiento" element={<SeguimientoPage />} />
            <Route path="logros" element={<LogrosPage />} />
            <Route path="perfil" element={<ProfileSettingsPage />} />
            <Route path="usuarios" element={<UsuariosPage />} />
            <Route path="grados" element={<GradosPage />} />
            <Route path="clases" element={<ClasesPage />} />
            <Route path="valoraciones" element={<ValoracionesPage />} />
            <Route path="materiales" element={<MaterialesPage />} />
            <Route path="fidquest" element={<FidquestPage />} />
            <Route path="banks" element={<QuestionBanksPage />} />
            <Route path="banks/:id" element={<QuestionBankDetailPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}
