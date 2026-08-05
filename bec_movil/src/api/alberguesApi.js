import { httpClient } from './httpClient';

export const alberguesApi = {
  // Trae direccion.estado_id de cada albergue — se usa para el filtro "Cerca de mí"
  // en Voluntariados disponibles, comparando contra el estado del usuario.
  listar: () => httpClient.get('/albergues/'),
};
