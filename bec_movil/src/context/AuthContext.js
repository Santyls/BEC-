import { createContext, useContext, useMemo, useState } from 'react';
import { isValidEmail, isEmpty } from '../utils/validators';

const AuthContext = createContext(null);

function buildFakeProfile(correo) {
  return {
    nombre: 'Juan',
    apellidoPaterno: 'Pérez',
    apellidoMaterno: 'García',
    correo,
    telefono: '4421234567',
    edad: '28',
    direccion: {
      estado: 'Querétaro',
      municipio: 'Querétaro',
      colonia: 'Centro',
      calle: 'Av. Reforma',
      numExterior: '123',
    },
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      login: (correo, password) => {
        if (isEmpty(correo) || isEmpty(password)) {
          return { success: false, error: 'Ingresa tu correo y contraseña.' };
        }
        if (!isValidEmail(correo)) {
          return { success: false, error: 'Ingresa un correo electrónico válido.' };
        }
        setUser(buildFakeProfile(correo.trim()));
        return { success: true };
      },
      register: (form) => {
        const { nombre, apellidoPaterno, apellidoMaterno, correo, password, confirmPassword, aceptaTerminos } = form;
        if ([nombre, apellidoPaterno, apellidoMaterno, correo, password, confirmPassword].some(isEmpty)) {
          return { success: false, error: 'Completa todos los campos.' };
        }
        if (!isValidEmail(correo)) {
          return { success: false, error: 'Ingresa un correo electrónico válido.' };
        }
        if (password.length < 6) {
          return { success: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
        }
        if (password !== confirmPassword) {
          return { success: false, error: 'Las contraseñas no coinciden.' };
        }
        if (!aceptaTerminos) {
          return { success: false, error: 'Debes aceptar los términos y condiciones.' };
        }
        return { success: true };
      },
      logout: () => setUser(null),
      updatePersonalData: (partial) => setUser((prev) => ({ ...prev, ...partial })),
      updateAddress: (partial) =>
        setUser((prev) => ({ ...prev, direccion: { ...prev.direccion, ...partial } })),
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
