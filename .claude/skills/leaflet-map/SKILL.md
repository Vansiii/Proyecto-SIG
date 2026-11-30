---
name: leaflet-map
description: Patrones de Leaflet y react-leaflet para el SIG UAGRM - capas GeoJSON de órganos, ambientes, senderos y puntos; estilos por tipo; leyenda; control de capas; centrar/resaltar; dibujo y edición con leaflet-draw. Úsala en cualquier trabajo sobre el mapa (CU-03, CU-06, CU-07, CU-09, CU-11).
---

# Leaflet en el SIG

## Reglas de oro

1. **Coordenadas:** GeoJSON = `[lng, lat]`; Leaflet = `[lat, lng]`. `<GeoJSON>` convierte solo. Convierte a mano solo en `shared/lib/geo.js` (`toLatLng`, `toLngLat`). Si el mapa aparece en el océano Índico, están invertidas.
2. **`MapContainer` no reacciona a cambios de `center`/`zoom`.** Mueve el mapa con `useMap()`:
   ```jsx
   function VolarA({ bounds }) { const map = useMap(); useEffect(() => { if (bounds) map.flyToBounds(bounds, { padding: [24, 24] }); }, [bounds, map]); return null; }
   ```
3. **`<GeoJSON>` no se re-renderiza al cambiar `data`.** Usa `key` que cambie con los datos (p. ej. `dataUpdatedAt` de TanStack Query).
4. **Estilos desde `shared/config/tiposOrgano.js`** (valores de `.claude/docs/DESIGN_SYSTEM.md` §2.4 y §9), nunca colores sueltos. Leyenda y capas leen la misma fuente. Animaciones y z-index: skill `ui-design-system`.
5. **Íconos:** los íconos por defecto se rompen con Vite. Usa `L.divIcon` con SVG/Tailwind o importa las imágenes de `leaflet/dist/images`.
6. Importa `leaflet/dist/leaflet.css` una sola vez (en `main.jsx`). El contenedor necesita altura explícita (`h-dvh` o `h-full` con padre dimensionado).

## Configuración

```js
// shared/config/tiposOrgano.js
export const TIPOS_ORGANO = { // fuente: DESIGN_SYSTEM §2.4
  corte_electoral:          { etiqueta: 'Corte Electoral Universitaria',      color: '#2F6FED', glifo: Vote },
  defensoria_universitaria: { etiqueta: 'Defensoría Universitaria',           color: '#0E9F6E', glifo: ShieldCheck },
  guarderia:                { etiqueta: 'Guardería Universitaria',            color: '#F59E0B', glifo: Baby },
  canal_tv:                 { etiqueta: 'Canal 11 TV Universitaria',          color: '#8B5CF6', glifo: Tv },
  tribunal_justicia:        { etiqueta: 'Tribunal de Justicia Universitaria', color: '#DB2777', glifo: Scale },
  contraloria:              { etiqueta: 'Contraloría Universitaria',          color: '#0891B2', glifo: FileSearch },
};
export const TIPOS_PUNTO = { entrada: {...}, extintor: {...}, centro_medico: {...}, servicio: {...} };
export const TIPOS_VIA   = { peatonal: {...}, vehicular: {...}, escalera: {...}, rampa: {...} };
```

## Capas (CU-06)

```jsx
<MapContainer center={CAMPUS.centro} zoom={CAMPUS.zoom} className="h-full w-full">
  <TileLayer url={TILE_URL} attribution="&copy; OpenStreetMap" eventHandlers={{ tileerror: onTeselaError }} />
  <LayersControl position="topright">
    <LayersControl.Overlay checked name="Órganos Especiales">
      <GeoJSON key={v} data={capas.ambientes} style={(f) => estiloAmbiente(f.properties.tipoOrgano)}
               onEachFeature={(f, layer) => layer.on('click', () => onSeleccionar(f.properties.idOrgano))} />
    </LayersControl.Overlay>
    {/* senderos (líneas por tipo de vía), puntos (pointToLayer con divIcon) */}
  </LayersControl>
</MapContainer>
```
- CU-06 A1: en `tileerror` (varias seguidas) oculta la `TileLayer`, pon fondo neutro (`bg-slate-100`) y muestra aviso.
- Resaltar (CU-07): guarda el id seleccionado en estado y aplícalo en `style` (borde más grueso) + `flyToBounds` con `L.geoJSON(feature).getBounds()`.
- Popups/fichas: preferir el `Drawer`/panel de React (P-02) sobre `bindPopup` para contenido rico.

## Dibujo (CU-03, CU-11) — hook `useLeafletDraw`

```js
import 'leaflet-draw'; import 'leaflet-draw/dist/leaflet.draw.css';
export function useLeafletDraw({ formas, onCreado, onEditado, capaInicial }) {
  const map = useMap();
  useEffect(() => {
    const grupo = new L.FeatureGroup().addTo(map);
    capaInicial?.eachLayer((l) => grupo.addLayer(l)); // A2: editar vértices existentes
    const control = new L.Control.Draw({ draw: { polygon: formas.includes('polygon') && { allowIntersection: false, showArea: true }, marker: formas.includes('marker'), polyline: formas.includes('polyline'), rectangle: false, circle: false, circlemarker: false }, edit: { featureGroup: grupo } });
    map.addControl(control);
    const creado = (e) => { grupo.addLayer(e.layer); onCreado(e.layer.toGeoJSON(), e.layerType); };
    const editado = (e) => e.layers.eachLayer((l) => onEditado(l.toGeoJSON()));
    map.on(L.Draw.Event.CREATED, creado).on(L.Draw.Event.EDITED, editado);
    return () => { map.off(L.Draw.Event.CREATED, creado).off(L.Draw.Event.EDITED, editado); map.removeControl(control); map.removeLayer(grupo); };
  }, [map]); // eslint-disable-line react-hooks/exhaustive-deps — se monta una vez por sesión de edición
}
```
- `allowIntersection: false` evita autointersecciones en el cliente, pero **la validación real es en la BD** (`ST_IsValid`, `ST_Within`). Muestra el error `422` resaltando la geometría.
- Envía siempre GeoJSON (`toGeoJSON()`) a la API, nunca `LatLng`.

## Ruta (CU-09)

`<GeoJSON data={ruta}>` con casing (blanco 10 px) y línea `primary` 6 px, animada con M7 (skill `ui-design-system`), marcadores de seguridad desde `seguridad` (FeatureCollection), y `flyToBounds` a la ruta. Origen elegido en mapa: `useMapEvents({ click })` mientras el modo "elegir inicio" esté activo.
