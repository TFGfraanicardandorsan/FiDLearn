import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BACKEND_URL } from '../../../config/env';
import { rememberTenantForSso } from '../../../config/tenant';

type SSOProvider = 'google' | 'microsoft';

export default function useLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleShowPassword = () => setShowPassword((s) => !s);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ username, password });
      navigate('/');
    } catch (err: unknown) {
      // extraer mensaje de forma segura
      const msg = (err as any)?.response?.data?.message || (err as Error).message || 'Error al iniciar sesión';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  /** Navegación completa al proveedor; la vuelta la gestiona /login/sso. */
  const handleSSO = (provider: SSOProvider) => {
    setError('');
    setLoading(true);
    rememberTenantForSso();
    window.location.assign(`${BACKEND_URL}/oauth2/authorization/${provider}`);
  };

  return { username,setUsername,password,setPassword,showPassword,toggleShowPassword,
    error,loading,handleSubmit,handleSSO} as const;
}
