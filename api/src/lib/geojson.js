export const featureCollection = (filas, geomKey = "geom") => ({
  type: "FeatureCollection",
  features: filas.map(({ [geomKey]: geometry, ...properties }) => ({
    type: "Feature",
    geometry,
    properties,
  })),
});
