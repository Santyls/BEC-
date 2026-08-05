import { httpClient } from './httpClient';

export const usuariosApi = {
  obtenerPerfil: () => httpClient.get('/usuarios/me'),

  actualizarPerfil: (cambios) => httpClient.put('/usuarios/me', cambios),

  actualizarPassword: (passwordActual, passwordNueva) =>
    httpClient.put('/usuarios/me/password', {
      password_actual: passwordActual,
      password_nueva: passwordNueva,
    }),

  actualizarDireccion: (direccion) => httpClient.put('/usuarios/me/direccion', direccion),

  // `archivo` es { uri, name, type } — lo que entregan expo-image-picker / <input type="file"> en web.
  subirFoto: (archivo) => {
    const formData = new FormData();
    formData.append('archivo', archivo);
    return httpClient.postMultipart('/usuarios/me/foto', formData);
  },
};
