import { API_BASE_URL } from '../config/env';
import { tokenStorage } from './tokenStorage';

const TIMEOUT_MS = 10000;

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// AuthContext se registra aquí al montar. httpClient no puede importar el contexto de
// React directamente (crearía un ciclo), así que usa este callback para avisar "la
// sesión ya no sirve" cuando el refresh token falla — sin esto, el usuario se queda
// atorado en una pantalla autenticada viendo errores en vez de volver a Login.
let onSessionExpired = null;
export function setSessionExpiredHandler(fn) {
  onSessionExpired = fn;
}

// El detail de FastAPI/Pydantic llega como string (errores de negocio) o como lista de
// {loc, msg} (errores de validación) — se normaliza a un texto legible para el usuario.
function mensajeDesdeDetail(detail) {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    const partes = detail.map((error) => error?.msg || JSON.stringify(error));
    return partes.length ? partes.join(' ') : 'Datos inválidos.';
  }
  return 'Ocurrió un error inesperado.';
}

async function refrescarSesion() {
  const { refreshToken } = await tokenStorage.getTokens();
  if (!refreshToken) return false;

  try {
    const respuesta = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!respuesta.ok) {
      await tokenStorage.clearTokens();
      return false;
    }
    const datos = await respuesta.json();
    await tokenStorage.setTokens({ accessToken: datos.access_token, refreshToken: datos.refresh_token });
    return true;
  } catch {
    return false;
  }
}

async function request(path, { method = 'GET', body, isForm = false, isMultipart = false, auth = true, reintentado = false } = {}) {
  const headers = {};
  if (!isMultipart) {
    headers['Content-Type'] = isForm ? 'application/x-www-form-urlencoded' : 'application/json';
  }
  if (auth) {
    const { accessToken } = await tokenStorage.getTokens();
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  }

  let payload;
  if (isMultipart) payload = body; // FormData: fetch arma el boundary solo, no tocar Content-Type
  else if (isForm) payload = new URLSearchParams(body).toString();
  else if (body !== undefined) payload = JSON.stringify(body);

  // Capa 3: fallas de red (WiFi, IP mal configurada, Docker apagado) — fetch no las
  // convierte en respuesta, lanzan excepción directo. El AbortController cubre el caso
  // donde el servidor ni siquiera responde: sin esto, el spinner podía girar para
  // siempre (RNF02 pide que la app responda en un tiempo razonable).
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let respuesta;
  try {
    respuesta = await fetch(`${API_BASE_URL}${path}`, { method, headers, body: payload, signal: controller.signal });
  } catch (error) {
    console.log('Error de red:', error);
    const mensaje =
      error.name === 'AbortError'
        ? 'El servidor tardó demasiado en responder. Intenta de nuevo.'
        : 'No fue posible conectar con el servidor. Verifica tu conexión.';
    throw new ApiError(0, mensaje);
  } finally {
    clearTimeout(timeoutId);
  }

  if (respuesta.status === 401 && auth) {
    if (!reintentado) {
      const refrescado = await refrescarSesion();
      if (refrescado) {
        return request(path, { method, body, isForm, isMultipart, auth, reintentado: true });
      }
    }
    // Sin refresh token, refresh fallido, o el reintento con token nuevo sigue en 401:
    // en cualquier caso la sesión ya no es válida — hay que sacar al usuario.
    onSessionExpired?.();
  }

  // Capa 2: fetch NO lanza excepción con 401/404/422 — sin este chequeo explícito la
  // app trataría cualquier respuesta como éxito aunque el servidor haya rechazado la petición.
  if (!respuesta.ok) {
    console.log('Error del servidor:', respuesta.status);
    let detail = null;
    try {
      const json = await respuesta.json();
      detail = json.detail;
    } catch {
      // sin cuerpo JSON (ej. 500 crudo) — se queda con el mensaje genérico de abajo
    }
    throw new ApiError(respuesta.status, detail ? mensajeDesdeDetail(detail) : 'Ocurrió un error inesperado.');
  }

  if (respuesta.status === 204) return null;
  const texto = await respuesta.text();
  return texto ? JSON.parse(texto) : null;
}

export const httpClient = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  put: (path, body, opts) => request(path, { ...opts, method: 'PUT', body }),
  delete: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
  postForm: (path, body, opts) => request(path, { ...opts, method: 'POST', body, isForm: true }),
  postMultipart: (path, formData, opts) => request(path, { ...opts, method: 'POST', body: formData, isMultipart: true }),
};
