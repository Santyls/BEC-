import { httpClient } from './httpClient';

export const donacionesApi = {
  misDonaciones: (categoriaId) =>
    httpClient.get(categoriaId ? `/donaciones/me?categoria_id=${categoriaId}` : '/donaciones/me'),
};
