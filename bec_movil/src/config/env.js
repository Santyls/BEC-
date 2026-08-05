// Apunta al droplet público (bec-public) alojado en DigitalOcean, ya no al
// servidor local — la app funciona desde cualquier red, no solo en la misma
// WiFi que la PC. El hostname "24-144-123-16.nip.io" resuelve automáticamente
// a esa misma IP (servicio de DNS público, sin configurar nada) — se usa así,
// en vez de la IP directa, porque permite tener un certificado SSL real
// (Let's Encrypt) en lugar de uno autofirmado, que la app móvil rechaza.
export const API_BASE_URL = 'https://24-144-123-16.nip.io:8446';
