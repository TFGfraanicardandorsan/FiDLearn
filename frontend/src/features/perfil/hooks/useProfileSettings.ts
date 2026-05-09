import { useEffect, useState } from 'react';
import { useAuth } from '../../auth/context/AuthContext';

export function useProfileSettings() {
  const { user, updateEasyReadingMode } = useAuth();
  const [enabled, setEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setEnabled(user?.easyReadingMode ?? false);
  }, [user?.easyReadingMode]);

  const handleToggle = async (nextValue: boolean) => {
    setEnabled(nextValue);
    setSaving(true);
    setError('');

    try {
      await updateEasyReadingMode(nextValue);
    } catch (err) {
      setEnabled(user?.easyReadingMode ?? false);
      setError('No se pudo guardar la preferencia. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return { user, enabled, saving, error, handleToggle };
}
