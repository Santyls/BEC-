import { httpClient } from './httpClient';
import { tokenStorage } from './tokenStorage';

export const authApi = {
  async login(correo, password) {
    const datos = await httpClient.postForm(
      '/auth/login?plataforma=movil',
      { username: correo, password },
      { auth: false }
    );
    await tokenStorage.setTokens({ accessToken: datos.access_token, refreshToken: datos.refresh_token });
  },

  registrar({ nombre, apellidoPaterno, apellidoMaterno, correo, password, terminosAceptados }) {
    return httpClient.post(
      '/auth/registro',
      {
        nombre,
        apellido_paterno: apellidoPaterno,
        apellido_materno: apellidoMaterno,
        correo,
        password,
        terminos_aceptados: terminosAceptados,
      },
      { auth: false }
    );
  },

  // No hay recuperación de contraseña por correo: la restablece recepción o el
  // administrador (ver ForgotPasswordScreen).

  async logout() {
    const { refreshToken } = await tokenStorage.getTokens();
    if (refreshToken) {
      try {
        await httpClient.post('/auth/logout', { refresh_token: refreshToken }, { auth: false });
      } catch {
        // Cerrar sesión debe ser idempotente localmente aunque el server ya no responda.
      }
    }
    await tokenStorage.clearTokens();
  },
};
