---
name: arcmap-interop
description: Interoperabilidad con ArcMap/ArcGIS del SIG UAGRM - importar capas de otros grupos (File Geodatabase .gdb, Shapefile, Map/Layer Package .mpk/.lpk, KML/KMZ, GeoJSON, CSV) a PostGIS con GDAL, reproyectar (p. ej. UTM 20S EPSG:32720 → 4326), resolver codificación y dominios, y exportar capas en formatos que ArcMap abre. Úsala en CU-12, CU-13, T-005 y T-070..T-074, o con cualquier archivo .gdb/.shp/.mxd/.lyr.
---

# Interoperabilidad con ArcMap

Decisiones: D13 (GDAL en el contenedor `api`) y D15 (capas externas genéricas en `capa_externa` / `entidad_externa`). Contrato: `.claude/docs/STEERING.md §4` (endpoints `/api/interop/*`, `/api/capas-externas/*` y `/api/exportar`).

## Qué aceptamos y qué no

| Archivo de ArcMap | ¿Se importa? | Cómo |
|---|---|---|
| **File Geodatabase** (`.gdb`, carpeta) | ✅ | Comprimir la carpeta `.gdb` en `.zip`. Driver OpenFileGDB |
| **Shapefile** | ✅ | `.zip` con `.shp .shx .dbf .prj` (+ `.cpg` si existe) |
| **Map Package** `.mpk` / **Layer Package** `.lpk` | ✅ | Son archivos 7z: se extraen y se importan los `.gdb`/`.shp` de dentro |
| KML / KMZ | ✅ | Driver LIBKML/KML |
| GeoJSON | ✅ | Directo |
| CSV o tabla exportada a Excel → CSV con `lat`/`lon` o `x`/`y` | ✅ | Se elige columnas y SRID |
| Personal Geodatabase `.mdb` | ❌ | Pedir en ArcMap: *clic derecho → Export → To Geodatabase (FGDB)* |
| `.mxd` (documento de mapa) | ❌ | No contiene datos, solo referencias. Pedir **File → Share As → Map Package (.mpk)** |
| `.lyr` (archivo de capa) | ❌ | Solo tiene simbología y una ruta. Pedir el `.mpk`/`.lpk` o la `.gdb` |
| Rásters, anotaciones, topologías y redes de la gdb | ⏭️ Se omiten | Se informa en el análisis |

Este texto se muestra en la Dropzone (CU-12) como ayuda para los otros grupos.

## Pipeline de importación (CU-12)

```
subir (multer, ≤ 100 MB) → descomprimir seguro (7z) → detectar datasets → ogrinfo -json (capas, campos, SRS, conteo, extensión)
   → [admin revisa: elige capas, nombre, grupo de origen, campo etiqueta, SRID si falta .prj, codificación]
   → ogr2ogr → GeoJSON 4326 temporal → INSERT por lotes en entidad_externa (transacción) → ST_MakeValid → estilo por defecto
```

### Comandos (siempre `execFile` con arreglo de argumentos, **nunca** shell)

```js
// Análisis
execFile('ogrinfo', ['-json', '-so', '-al', '-oo', `ENCODING=${enc}`, ruta], { timeout: 60_000 });
// Conversión de una capa
execFile('ogr2ogr', ['-f', 'GeoJSON', salida, ruta, nombreCapa,
  '-t_srs', 'EPSG:4326', '-lco', 'RFC7946=YES',
  '-nlt', 'CONVERT_TO_LINEAR',  // curvas de la FGDB → segmentos
  '-dim', 'XY',                 // descarta Z/M
  '-resolveDomains',            // dominios codificados de ArcMap → texto
  ...(sinPrj ? ['-s_srs', `EPSG:${sridElegido}`] : []),
  ...(esShapefile ? ['-oo', `ENCODING=${enc}`] : [])], { timeout: 120_000 });
```

- `nombreCapa` **debe** salir de la lista que devolvió `ogrinfo` (lista blanca). Nunca se pasa texto libre del usuario.
- Codificación: si hay `.cpg` se respeta. Si no, el default es **CP1252** (ArcMap en Windows en español) y el admin lo puede cambiar en la revisión (vista previa de 5 filas para comprobar las tildes).
- Sin `.prj`: el admin elige el SRID. El default sugerido es **32720** (UTM 20S, el de `UAGRM.gdb`). Valida que la extensión reproyectada caiga cerca de Santa Cruz; si no, avisa "¿SRID correcto?".

### Seguridad (no negociable)

- Lista blanca de extensiones: `.zip .7z .mpk .lpk .kml .kmz .geojson .json .csv`.
- Antes de extraer, lista el contenido (`7z l -slt`) y rechaza rutas absolutas o con `..` (zip slip). Límite descomprimido 500 MB y 10 000 archivos (zip bomb).
- Directorio temporal por carga (`os.tmpdir()/sig-interop/<uuid>`) que se borra al importar, al cancelar o pasada 1 h.
- Solo admin (`requireAuth`). Registrar quién importó y cuándo.

## Modelo de datos (D15)

```sql
CREATE TABLE capa_externa (
  id_capa SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  grupo_origen VARCHAR(120),               -- "Grupo 4 · Módulo de Facultades"
  descripcion TEXT,
  formato_origen VARCHAR(20) NOT NULL CHECK (formato_origen IN ('filegdb','shapefile','mpk','lpk','kml','geojson','csv')),
  archivo_origen VARCHAR(255),
  capa_origen VARCHAR(120),                -- nombre de la capa dentro del archivo
  srid_origen INTEGER,
  tipo_geometria VARCHAR(20) NOT NULL,     -- Point | LineString | Polygon (Multi*)
  campos JSONB NOT NULL DEFAULT '[]',      -- [{nombre, tipo, alias}]
  campo_etiqueta VARCHAR(60),
  estilo JSONB NOT NULL DEFAULT '{}',      -- {color, opacidad, grosor}
  visible_publico BOOLEAN NOT NULL DEFAULT FALSE,
  total_entidades INTEGER NOT NULL DEFAULT 0,
  importado_por INTEGER REFERENCES usuario(id_usuario) ON DELETE SET NULL,
  importado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE entidad_externa (
  id_entidad BIGSERIAL PRIMARY KEY,
  id_capa INTEGER NOT NULL REFERENCES capa_externa(id_capa) ON DELETE CASCADE,
  geom GEOMETRY(Geometry, 4326) NOT NULL,
  propiedades JSONB NOT NULL DEFAULT '{}'
);
CREATE INDEX entidad_externa_geom_gix ON entidad_externa USING GIST (geom);
CREATE INDEX entidad_externa_id_capa_idx ON entidad_externa (id_capa);
```

Las capas externas **no** se mezclan con las tablas propias (`organo_especial`, `ambiente`…): son información de otros grupos, de solo consulta en el mapa público. Si algún día hay que "adoptar" una capa externa como datos propios, será una tarea aparte.

## Exportación para ArcMap (CU-13)

| Formato | Comando clave | Nota para ArcMap 10.8 |
|---|---|---|
| **Shapefile (.zip)**, recomendado | `ogr2ogr -f "ESRI Shapefile" -lco ENCODING=UTF-8` | Escribe `.cpg` UTF-8 y ArcMap respeta las tildes. **Nombres de campo ≤ 10 caracteres**: mapear explícitamente (`superficie_m2` → `sup_m2`) e incluir un `LEEME.txt` con el diccionario de campos |
| **File Geodatabase (.zip)** | `ogr2ogr -f OpenFileGDB` (GDAL ≥ 3.6) | Conserva nombres largos y varias capas en un archivo |
| KML | `ogr2ogr -f KML` | Para Google Earth y My Maps |
| GeoJSON | directo desde PostGIS | Web y QGIS |

- Parámetro `srid=4326|32720`: con **32720** ArcMap mide áreas y distancias en metros sin reproyectar.
- Un shapefile admite **un solo tipo de geometría**: se exporta un `.shp` por capa y tipo.
- Se exportan órganos (puntos), ambientes (polígonos), senderos (líneas), puntos de interés y las capas externas visibles.

## Pruebas obligatorias (con datos reales del repo)

- **Ida:** comprimir `Proyecto SIG/UAGRM.gdb` → analizar → se esperan las capas `Modulo` (38 polígonos), `OrganoEspecial` (6 puntos) e `Infraestructura` (1 punto), y la tabla `Facultad` sin geometría marcada como "omitida". SRS 32720, coordenadas reproyectadas cerca de lat −17.77, lon −63.19, tildes correctas.
- **Vuelta:** exportar a Shapefile y FileGDB → reimportar el resultado con el mismo pipeline → mismos conteos y atributos.
- Shapefile sin `.prj` → pide SRID. Zip con `../evil` → rechazado. Archivo `.mxd` → mensaje con la instrucción del `.mpk`.
- Manual (T-074): abrir los exportados en **ArcMap 10.8** del equipo y verificar que se superponen sobre `UAGRM.mxd`.
