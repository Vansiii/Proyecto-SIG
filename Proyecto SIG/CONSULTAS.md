# UAGRM.gdb – estructura y consultas

Fuente: mapa de Google My Maps "Uagrm" (`uagrm_mymaps.kml`).
Volver a generar la gdb: en ArcMap, abrir la ventana Python y ejecutar

```python
p=r'D:\Proyecto SIG\construir_uagrm_gdb.py'; execfile(p, {'__file__': p, '__name__': '__main__'})
```

> En esta PC el script NO corre desde Python por fuera de ArcMap (las herramientas de
> geoprocesamiento se cuelgan). Ejecutarlo desde la ventana Python de ArcMap.
> Quitar antes del mapa las capas de UAGRM.gdb (si no, queda bloqueada).
> Ojo: regenerar BORRA los datos cargados a mano (pisos, aulas, etc.).

## Estructura

Sistema de coordenadas: WGS 84 / UTM zona 20S (EPSG 32720), en metros.

| Elemento | Tipo | Registros | Campos clave |
|---|---|---|---|
| `Facultad` | tabla | 5 | sigla (única), nombre, decano, telefono |
| `Campus/Modulo` | polígono | 38 | codigo, nombre, tipo, sigla_facultad, pisos, aulas, laboratorios, banos, estado, area_m2, perimetro_m, lat, lon |
| `Campus/OrganoEspecial` | punto | 6 | cod_organo (OE-01…), sigla, nombre, tipo, descripcion, direccion, piso, oficina, responsable, cargo_responsable, telefono, horario, dias_atencion, hora_apertura, hora_cierre, nro_funcionarios, estado, modulo_cercano, dist_modulo_m, lat, lon |
| `Campus/Infraestructura` | punto | 1 | nombre, tipo (Puente) |
| `Campus/Facultad_Modulo` | relación 1‑N | – | Facultad.sigla → Modulo.sigla_facultad |

Dominios (listas desplegables al editar): `dom_tipo_modulo`, `dom_tipo_organo`, `dom_estado`.

Campos calculados desde el mapa: codigo, tipo, area_m2, perimetro_m, lat/lon, modulo_cercano, dist_modulo_m.
Asignado por el nombre: sigla_facultad (solo si el nombre lo dice: Salud, Jurídicas, Económicas, Contaduría, Veterinaria).
**Vacíos, para llenar con Editor**: pisos, aulas, laboratorios, banos, estado (está en "Sin dato"), decano, responsable, horario, telefono, y la facultad de los módulos numerados.

## Consultas (Selection ▸ Select By Attributes)

Capa `Modulo`:
```sql
tipo = 'Aulas'                              -- módulos de aulas
sigla_facultad = 'FCSH'                     -- edificios de Ciencias de la Salud
area_m2 > 1000                              -- edificios grandes
codigo LIKE '28%'                           -- módulos 280A, 280B, 282
sigla_facultad IS NULL AND tipo = 'Aulas'   -- módulos sin facultad asignada (por completar)
estado = 'Malo' AND aulas >= 10             -- cuando se carguen datos
```

Capa `OrganoEspecial`:
```sql
tipo IN ('Judicial', 'Control', 'Defensoria')
dist_modulo_m < 50
hora_apertura <= '08:00' AND hora_cierre >= '18:00'   -- abiertos de 8 a 18 (formato HH:MM)
piso = 1 AND estado = 'Bueno'
```

Para agregar campos a una gdb ya cargada sin borrar datos (ventana Python de ArcMap, con la tabla cerrada y sin sesión de edición):
```python
p=r'D:\Proyecto SIG\construir_uagrm_gdb.py'; ns={'__file__': p, '__name__': 'modulo'}; execfile(p, ns); ns['agregar_campos_organo']()
```

## Consultas espaciales (Selection ▸ Select By Location)

- Órganos a menos de 200 m de un módulo: objetivo `OrganoEspecial`, origen `Modulo` (con el módulo seleccionado), método *within a distance*, 200 m.
- Módulos cerca del puente: objetivo `Modulo`, origen `Infraestructura`, *within a distance* 150 m.

## Resúmenes

- Área total por tipo: clic derecho sobre `tipo` en la tabla ▸ *Summarize* ▸ area_m2 *Sum*.
- Módulos por facultad: abrir la tabla `Facultad`, seleccionar una fila ▸ *Related Tables* ▸ `Facultad_Modulo`.

Python (ventana de ArcMap):
```python
import collections
s = collections.Counter()
for tipo, a in arcpy.da.SearchCursor(r'D:\Proyecto SIG\UAGRM.gdb\Campus\Modulo', ['tipo', 'area_m2']):
    s[tipo] += a
print(s)
```

## Llenar OrganoEspecial desde Excel

1. Abrir `OrganoEspecial.xlsx`, hoja **OrganoEspecial**. Solo se editan las celdas amarillas
   (Tipo y Estado con lista desplegable, horas en formato HH:MM). Guardar y **cerrar** el Excel.
2. En ArcMap: cerrar la tabla de atributos y, en la ventana Python:
   ```python
   p=r'D:\Proyecto SIG\organos_excel.py'; ns={'__file__': p, '__name__': 'x'}; execfile(p, ns); ns['importar']()
   ```
   Si un dato está mal no se importa nada y se indica la fila a corregir.
   Una celda vacía en el Excel deja el campo vacío en la gdb.

Volver a generar el Excel con lo que hay en la gdb (sobrescribe `OrganoEspecial.xlsx`):
`ns['exportar']()` en ArcMap y luego `python crear_excel_organos.py` (Python 3 con openpyxl).
