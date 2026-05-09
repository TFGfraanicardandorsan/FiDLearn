import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

type SSOProvider = 'google' | 'microsoft' | 'saml';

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

  const handleSSO = async (provider: SSOProvider) => {
    setError('');
    setLoading(true);
    try {
      // placeholder: en el futuro iniciar flujo SSO (redirect, popup, etc.)
      // por ahora lanzamos un error controlado para indicar que no está implementado
      throw new Error(`SSO (${provider}) no implementado aún`);
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const msg = (err as any)?.message || 'Error en SSO';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return { username,setUsername,password,setPassword,showPassword,toggleShowPassword,
    error,loading,handleSubmit,handleSSO} as const;
}
