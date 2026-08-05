import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';
import { usuariosApi } from '../api/usuariosApi';
import { tokenStorage } from '../api/tokenStorage';
import { ApiError, setSessionExpiredHandler } from '../api/httpClient';
import { isValidEmail, isEmpty } from '../utils/validators';
import { mostrarMensaje } from '../utils/alerts';

const AuthContext = createContext(null);

// rol_id=3 en BEC_API. bec_movil es solo para Ciudadano — Admin/Recepcionista tienen sus
// propios portales web (BEC_PAL/BEC_PRF) y varios endpoints usados aquí (ej. /donaciones/me)
// asumen que quien llama es un ciudadano viendo lo suyo.
const ROL_CIUDADANO = 3;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // Sesión persistida (expo-secure-store / localStorage): si ya hay tokens guardados de
  // un login anterior, se intenta restaurar sin pedir credenciales de nuevo.
  useEffect(() => {
    (async () => {
      const { accessToken } = await tokenStorage.getTokens();
      if (accessToken) {
        try {
          const perfil = await usuariosApi.obtenerPerfil();
          if (perfil.rol_id === ROL_CIUDADANO) {
            setUser(perfil);
          } else {
            await tokenStorage.clearTokens();
          }
        } catch {
          await tokenStorage.clearTokens();
        }
      }
      setInitializing(false);
    })();
  }, []);

  // httpClient avisa aquí cuando el refresh token ya no sirve (expiró, fue revocado, o
  // la sesión sigue en 401 aun con un token nuevo) — sin esto el usuario se quedaba
  // atorado en una pantalla autenticada viendo errores en vez de volver a Login.
  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser((prev) => {
        if (!prev) return prev;
        mostrarMensaje('Sesión expirada', 'Por seguridad, vuelve a iniciar sesión.');
        return null;
      });
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  const login = useCallback(async (correo, password) => {
    if (isEmpty(correo) || isEmpty(password)) {
      return { success: false, error: 'Ingresa tu correo y contraseña.' };
    }
    if (!isValidEmail(correo)) {
      return { success: false, error: 'Ingresa un correo electrónico válido.' };
    }

    try {
      await authApi.login(correo.trim(), password);
      const perfil = await usuariosApi.obtenerPerfil();

      if (perfil.rol_id !== ROL_CIUDADANO) {
        await authApi.logout();
        return { success: false, error: 'Esta aplicación es exclusiva para ciudadanos.' };
      }

      setUser(perfil);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof ApiError ? error.message : 'No fue posible iniciar sesión.' };
    }
  }, []);

  const register = useCallback(async (form) => {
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

    try {
      await authApi.registrar({
        nombre: nombre.trim(),
        apellidoPaterno: apellidoPaterno.trim(),
        apellidoMaterno: apellidoMaterno.trim(),
        correo: correo.trim(),
        password,
        terminosAceptados: aceptaTerminos,
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof ApiError ? error.message : 'No fue posible crear tu cuenta.' };
    }
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

  // Se llama tras editar perfil/dirección/foto/contraseña para que el resto de la app
  // (ej. el saludo en Home) refleje el cambio sin pedir reiniciar sesión.
  const refreshUser = useCallback(async () => {
    const perfil = await usuariosApi.obtenerPerfil();
    setUser(perfil);
    return perfil;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      initializing,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, initializing, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
