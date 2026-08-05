import { httpClient } from './httpClient';

export const voluntariadosApi = {
  misInscripciones: () => httpClient.get('/inscripciones/me'),
  disponibles: () => httpClient.get('/voluntariados/disponibles'),
  inscribirse: (voluntariadoId) => httpClient.post('/inscripciones/', { voluntariado_id: voluntariadoId }),
  cancelar: (inscripcionId) => httpClient.put(`/inscripciones/${inscripcionId}/cancelar`),
};
