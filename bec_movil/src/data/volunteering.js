export const STATUS = {
  PROXIMO: 'Próximo',
  COMPLETADO: 'Completado',
  CANCELADO: 'Cancelado',
};

export const myVolunteering = [
  {
    id: 'v1',
    titulo: 'Reparto de despensas en Corregidora',
    ubicacion: 'Comedor Comunitario Corregidora, Qro.',
    fecha: '2026-07-12',
    hora: '09:00 - 13:00',
    descripcion: 'Apoyo en el armado y reparto de despensas a familias de la zona.',
    estado: STATUS.PROXIMO,
  },
  {
    id: 'v2',
    titulo: 'Jornada de limpieza Albergue Esperanza',
    ubicacion: 'Albergue Esperanza, Querétaro.',
    fecha: '2026-05-18',
    hora: '10:00 - 14:00',
    descripcion: 'Limpieza general de dormitorios y áreas comunes del albergue.',
    estado: STATUS.COMPLETADO,
  },
  {
    id: 'v3',
    titulo: 'Recolección de ropa de invierno',
    ubicacion: 'Plaza Fundadores, Querétaro.',
    fecha: '2026-04-02',
    hora: '11:00 - 15:00',
    descripcion: 'Punto de acopio de ropa abrigadora para el albergue El Marqués.',
    estado: STATUS.CANCELADO,
  },
];

export const availableVolunteering = [
  {
    id: 'av1',
    titulo: 'Feria de salud comunitaria',
    ubicacion: 'Casa de Día El Marqués, Qro.',
    fecha: '2026-07-25',
    hora: '09:00 - 13:00',
    descripcion: 'Apoyo logístico en la feria de salud para adultos mayores del albergue.',
    estado: STATUS.PROXIMO,
    cupo: 6,
  },
  {
    id: 'av2',
    titulo: 'Pinta de murales en albergue',
    ubicacion: 'Albergue Esperanza, Querétaro.',
    fecha: '2026-08-02',
    hora: '10:00 - 16:00',
    descripcion: 'Actividad recreativa de pintura de murales con los residentes del albergue.',
    estado: STATUS.PROXIMO,
    cupo: 10,
  },
  {
    id: 'av3',
    titulo: 'Clasificación de donaciones',
    ubicacion: 'Bodega BEC, Corregidora.',
    fecha: '2026-07-19',
    hora: '16:00 - 19:00',
    descripcion: 'Apoyo clasificando ropa y víveres recién donados por categoría.',
    estado: STATUS.PROXIMO,
    cupo: 4,
  },
];
