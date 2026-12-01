// CU-05: tipos de ambiente y clases por superficie (STEERING §4: < 100 / 100–500 / > 500 m²).
export const TIPOS_AMBIENTE = {
  oficina: 'Oficina',
  sala_atencion: 'Sala de atención',
  sala_cuidado_infantil: 'Sala de cuidado infantil',
  estudio_tv: 'Estudio de televisión',
  otro: 'Otro',
}

export const CLASES = {
  pequeno: { etiqueta: 'Pequeño', rango: '< 100 m²' },
  mediano: { etiqueta: 'Mediano', rango: '100–500 m²' },
  grande: { etiqueta: 'Grande', rango: '> 500 m²' },
}
