import { httpClient } from './httpClient';

export const noticiasApi = {
  listar: () => httpClient.get('/noticias/'),
};
