import { httpClient } from './httpClient';

export const catalogosApi = {
  estados: () => httpClient.get('/catalogos/estados'),
  generos: () => httpClient.get('/catalogos/generos'),
  categoriasDonacion: () => httpClient.get('/catalogos/categorias'),
  // Autocompleta estado/municipio/colonia a partir del CP (catálogo SEPOMEX).
  buscarCodigoPostal: (codigoPostal) => httpClient.get(`/catalogos/cp/${codigoPostal}`),
};
