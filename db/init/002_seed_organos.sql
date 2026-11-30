-- Seed de los 6 Órganos Especiales (D11). Fuente: Proyecto SIG/organos_datos.json, tildes reparadas.
-- Campos vacíos en la fuente quedan NULL (la UI muestra "(sin dato)"); nada se inventa.
-- teléfono del CEU: la fuente dice "3365533 (central UAGRM)"; se guarda solo el número (VARCHAR(20)).
INSERT INTO organo_especial (nombre, tipo, descripcion, responsable, horario, telefono, ubicacion) VALUES
  ('Defensor Universitario UAGRM', 'defensoria_universitaria',
   'Vela por el respeto de los derechos de todos los miembros de la comunidad universitaria; defiende la institucionalidad y los derechos, garantías y libertades.',
   'Fernando Sandoval Dorado', 'Lun-Vie 08:00-12:00 y 14:00-18:00', '72140120',
   ST_SetSRID(ST_MakePoint(-63.1908956, -17.7782507), 4326)),
  ('Corte Electoral Permanente UAGRM', 'corte_electoral',
   'Organismo electoral independiente de los órganos de gobierno: organiza, conduce y controla los procesos electorales universitarios y resuelve impugnaciones de su competencia (resoluciones inapelables).',
   'Gustavo Adolfo Siles Severiche', 'Lun-Vie 08:00-15:00', '3365533',
   ST_SetSRID(ST_MakePoint(-63.1927139, -17.7776865), 4326)),
  ('Canal 11 TV Universitaria', 'canal_tv',
   'Canal 11 Televisión Universitaria de la UAGRM, primer canal de televisión de Santa Cruz (1 de marzo de 1973); difunde las actividades de la universidad.',
   'Juan Américo Claros', 'Lun-Vie 08:30-12:00 y 15:00-18:00', '75341624',
   ST_SetSRID(ST_MakePoint(-63.1974868, -17.7776056), 4326)),
  ('Guardería Universitaria Gabrielito', 'guarderia',
   'Guardería para hijos de estudiantes, docentes y administrativos de la UAGRM, de 1 año 3 meses a 5 años; depende de la Facultad de Humanidades y funciona según el calendario académico.',
   NULL, 'Mañana 07:30-12:10; tarde 13:45-18:30', '3346526',
   ST_SetSRID(ST_MakePoint(-63.192022, -17.7760182), 4326)),
  ('Tribunal de Justicia Universitaria', 'tribunal_justicia',
   'Órgano disciplinario paritario (docentes y estudiantes): conoce, procesa y sanciona a autoridades, docentes, estudiantes y administrativos. Dos instancias: Primera Instancia (TPI) y Superior y de Apelaciones (TSA).',
   'Víctor Hugo Guzmán Unzueta (TPI); José Luis Coplot López (TSA)', NULL, NULL,
   ST_SetSRID(ST_MakePoint(-63.1922366, -17.7774261), 4326)),
  ('Contraloría Universitaria', 'contraloria',
   'Órgano independiente de los órganos de gobierno universitario; controla los sistemas de administración y los programas de desarrollo, operativos y financieros de la Universidad (Estatuto Orgánico).',
   NULL, NULL, NULL,
   ST_SetSRID(ST_MakePoint(-63.1925556, -17.7788056), 4326));
