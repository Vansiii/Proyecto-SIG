# -*- coding: utf-8 -*-
# Construye UAGRM.gdb a partir del KML de Google My Maps.
# Ejecutar con el Python de ArcGIS:  C:\Python27\ArcGIS10.8\python.exe construir_uagrm_gdb.py
# Vuelve a crear la gdb desde cero cada vez (borra la anterior).
from __future__ import unicode_literals, print_function
import os, re, unicodedata
import xml.etree.ElementTree as ET
import arcpy
arcpy.env.addOutputsToMap = False

BASE = os.path.dirname(os.path.abspath(__file__))
KML = os.path.join(BASE, "uagrm_mymaps.kml")
GDB = os.path.join(BASE, "UAGRM.gdb")
NS = {"k": "http://www.opengis.net/kml/2.2"}
WGS84 = arcpy.SpatialReference(4326)
UTM20S = arcpy.SpatialReference(32720)  # WGS84 / UTM zona 20S: areas en m2

# ---------- leer KML ----------
def coords(el):
    pts = []
    for tok in el.text.split():
        x, y = tok.split(",")[:2]
        pts.append(arcpy.Point(float(x), float(y)))
    return pts

def leer_kml():
    doc = ET.parse(KML).getroot()
    out = []
    for folder in doc.iter("{%s}Folder" % NS["k"]):
        capa = folder.find("k:name", NS).text.strip()
        for pm in folder.findall("k:Placemark", NS):
            nombre = (pm.findtext("k:name", "", NS) or "").strip()
            poly = pm.find(".//k:Polygon/k:outerBoundaryIs//k:coordinates", NS)
            pt = pm.find(".//k:Point/k:coordinates", NS)
            if poly is not None:
                g = arcpy.Polygon(arcpy.Array(coords(poly)), WGS84)
            elif pt is not None:
                g = arcpy.PointGeometry(coords(pt)[0], WGS84)
            else:
                continue  # LineString de la ruta "Indicaciones": se descarta
            out.append((capa, nombre, g.projectAs(UTM20S)))
    return out

# ---------- clasificacion por nombre ----------
FACULTADES = [
    # (sigla, nombre, palabra clave en el nombre del poligono)
    ("FCSH", u"Facultad de Ciencias de la Salud Humana", "salud"),
    ("FCJ",  u"Facultad de Ciencias Jurídicas, Políticas y Sociales", "juridicas"),
    ("FCEE", u"Facultad de Ciencias Económicas y Empresariales", "economicas"),
    ("FCP",  u"Facultad de Contaduría Pública y Ciencias Financieras", "contaduria"),
    ("FCV",  u"Facultad de Ciencias Veterinarias", "veterinaria"),
]

def sin_tildes(s):
    return unicodedata.normalize("NFKD", unicode(s)).encode("ascii", "ignore").decode().lower()

def clasificar_modulo(nombre):
    n = sin_tildes(nombre)
    m = re.match(r"modulo (\d+)\s*([a-z])?$", n)
    codigo = (m.group(1) + (m.group(2) or "").upper()) if m else None
    if "servicios" in n:            tipo = "Servicios"
    elif n.startswith("modulo"):    tipo = "Aulas"
    elif n.startswith(("fac", "ciencias")): tipo = "Facultad"
    elif "biblioteca" in n:         tipo = "Biblioteca"
    elif "estadio" in n:            tipo = "Deportivo"
    elif "curichi" in n:            tipo = "Area verde"
    else:                           tipo = "Otro"
    fac = next((s for s, _, k in FACULTADES if k in n), None)
    return codigo, tipo, fac

def clasificar_organo(nombre):
    n = sin_tildes(nombre)
    for clave, tipo in [("defensor", "Defensoria"), ("electoral", "Electoral"),
                        ("tribunal", "Judicial"), ("contraloria", "Control"),
                        ("canal", "Medios"), ("guarderia", "Bienestar social")]:
        if clave in n:
            return tipo
    return "Otro"

def titulo(nombre):
    # ponytail: solo arregla mayusculas y "Fac." -> "Facultad"; tildes/textos finos se corrigen a mano en ArcMap
    s = re.sub(r"^Fac\. ", "Facultad ", nombre.strip())
    s = " ".join(w if w.isupper() and len(w) > 1 else w.capitalize() for w in s.split())
    for w in ("De", "La", "Del", "Y"):
        s = re.sub(r"(?<=\s)%s(?=\s)" % w, w.lower(), s)
    return s

# ---------- esquema ----------
def esquema():
    if arcpy.Exists(GDB):
        arcpy.Delete_management(GDB)
    arcpy.CreateFileGDB_management(BASE, "UAGRM.gdb")
    arcpy.env.workspace = GDB

    dominios = {
        "dom_tipo_modulo": ["Aulas", "Facultad", "Biblioteca", "Servicios", "Deportivo", "Area verde", "Otro"],
        "dom_tipo_organo": ["Defensoria", "Electoral", "Judicial", "Control", "Medios", "Bienestar social", "Otro"],
        "dom_estado": ["Bueno", "Regular", "Malo", "En construccion", "Sin dato"],
    }
    for d, vals in dominios.items():
        arcpy.CreateDomain_management(GDB, d, d, "TEXT", "CODED")
        for v in vals:
            arcpy.AddCodedValueToDomain_management(GDB, d, v, v)

    arcpy.CreateFeatureDataset_management(GDB, "Campus", UTM20S)
    arcpy.CreateTable_management(GDB, "Facultad")
    arcpy.CreateFeatureclass_management(GDB + "/Campus", "Modulo", "POLYGON", spatial_reference=UTM20S)
    arcpy.CreateFeatureclass_management(GDB + "/Campus", "OrganoEspecial", "POINT", spatial_reference=UTM20S)
    arcpy.CreateFeatureclass_management(GDB + "/Campus", "Infraestructura", "POINT", spatial_reference=UTM20S)

    campos = {
        "Facultad": [("sigla", "TEXT", 10, "Sigla"), ("nombre", "TEXT", 120, "Nombre"),
                     ("decano", "TEXT", 100, "Decano/a"), ("telefono", "TEXT", 30, "Teléfono")],
        "Campus/Modulo": [("codigo", "TEXT", 10, "Código"), ("nombre", "TEXT", 100, "Nombre"),
                          ("tipo", "TEXT", 20, "Tipo"), ("sigla_facultad", "TEXT", 10, "Facultad"),
                          ("pisos", "SHORT", None, "Nº pisos"), ("aulas", "SHORT", None, "Nº aulas"),
                          ("laboratorios", "SHORT", None, "Nº laboratorios"), ("banos", "SHORT", None, "Nº baños"),
                          ("estado", "TEXT", 20, "Estado"), ("area_m2", "DOUBLE", None, "Área (m²)"),
                          ("perimetro_m", "DOUBLE", None, "Perímetro (m)"),
                          ("lat", "DOUBLE", None, "Latitud"), ("lon", "DOUBLE", None, "Longitud"),
                          ("observacion", "TEXT", 255, "Observación")],
        "Campus/OrganoEspecial": [("nombre", "TEXT", 100, "Nombre"), ("tipo", "TEXT", 20, "Tipo"),
                                  ("responsable", "TEXT", 100, "Responsable"), ("telefono", "TEXT", 30, "Teléfono"),
                                  ("horario", "TEXT", 60, "Horario"),
                                  ("modulo_cercano", "TEXT", 100, "Módulo más cercano"),
                                  ("dist_modulo_m", "DOUBLE", None, "Distancia al módulo (m)"),
                                  ("lat", "DOUBLE", None, "Latitud"), ("lon", "DOUBLE", None, "Longitud")],
        "Campus/Infraestructura": [("nombre", "TEXT", 100, "Nombre"), ("tipo", "TEXT", 30, "Tipo"),
                                   ("lat", "DOUBLE", None, "Latitud"), ("lon", "DOUBLE", None, "Longitud")],
    }
    for t, flds in campos.items():
        for nombre, tipo, largo, alias in flds:
            arcpy.AddField_management(t, nombre, tipo, field_length=largo, field_alias=alias)

    arcpy.AssignDomainToField_management("Campus/Modulo", "tipo", "dom_tipo_modulo")
    arcpy.AssignDomainToField_management("Campus/Modulo", "estado", "dom_estado")
    arcpy.AssignDomainToField_management("Campus/OrganoEspecial", "tipo", "dom_tipo_organo")
    arcpy.AddIndex_management("Facultad", "sigla", "idx_fac_sigla", "UNIQUE")
    arcpy.AddIndex_management("Campus/Modulo", "sigla_facultad", "idx_mod_fac")

    # Facultad 1 --- N Modulo (por sigla)
    arcpy.CreateRelationshipClass_management("Facultad", "Campus/Modulo", "Campus/Facultad_Modulo", "SIMPLE",
                                             "Modulos", "Facultad", "NONE", "ONE_TO_MANY", "NONE",
                                             "sigla", "sigla_facultad")

# ---------- campos extra de OrganoEspecial ----------
ORGANO_EXTRA = [
    ("sigla", "TEXT", 15, "Sigla"), ("cod_organo", "TEXT", 10, "Código"),
    ("descripcion", "TEXT", 255, "Descripción"), ("direccion", "TEXT", 150, "Dirección"),
    ("piso", "SHORT", None, "Piso"), ("oficina", "TEXT", 20, "Oficina"),
    ("dias_atencion", "TEXT", 30, "Días de atención"),
    ("hora_apertura", "TEXT", 5, "Hora apertura (HH:MM)"), ("hora_cierre", "TEXT", 5, "Hora cierre (HH:MM)"),
    ("cargo_responsable", "TEXT", 60, "Cargo del responsable"),
    ("nro_funcionarios", "SHORT", None, "Nº funcionarios"), ("estado", "TEXT", 20, "Estado"),
]

def agregar_campos_organo():
    # Agrega solo los campos que faltan: sirve sobre una gdb ya cargada sin borrar datos.
    fc = GDB + "/Campus/OrganoEspecial"
    existentes = set(f.name.lower() for f in arcpy.ListFields(fc))
    for nombre, tipo, largo, alias in ORGANO_EXTRA:
        if nombre not in existentes:
            arcpy.AddField_management(fc, nombre, tipo, field_length=largo, field_alias=alias)
    arcpy.AssignDomainToField_management(fc, "estado", "dom_estado")
    with arcpy.da.UpdateCursor(fc, ["OID@", "cod_organo", "estado"]) as c:
        for oid, cod, est in c:
            c.updateRow((oid, cod or "OE-%02d" % oid, est or "Sin dato"))

# ---------- carga ----------
def latlon(g):
    c = g.centroid if g.type == "polygon" else g.firstPoint
    p = arcpy.PointGeometry(c, UTM20S).projectAs(WGS84).firstPoint
    return round(p.Y, 7), round(p.X, 7)

def cargar(features):
    with arcpy.da.InsertCursor(GDB + "/Facultad", ["sigla", "nombre"]) as c:
        for s, n, _ in FACULTADES:
            c.insertRow((s, n))

    modulos = []
    with arcpy.da.InsertCursor(GDB + "/Campus/Modulo",
                               ["SHAPE@", "codigo", "nombre", "tipo", "sigla_facultad", "estado",
                                "area_m2", "perimetro_m", "lat", "lon"]) as c:
        for capa, nombre, g in features:
            if capa == "Modulos" and g.type == "polygon":
                cod, tipo, fac = clasificar_modulo(nombre)
                nom = titulo(nombre)
                c.insertRow((g, cod, nom, tipo, fac, "Sin dato",
                             round(g.area, 2), round(g.length, 2)) + latlon(g))
                modulos.append((nom, g))

    with arcpy.da.InsertCursor(GDB + "/Campus/OrganoEspecial",
                               ["SHAPE@", "nombre", "tipo", "modulo_cercano", "dist_modulo_m", "lat", "lon"]) as c:
        for capa, nombre, g in features:
            if capa == "Organos Especiales" and g.type == "point":
                cerca, dist = min(((n, g.distanceTo(m)) for n, m in modulos), key=lambda x: x[1])
                c.insertRow((g, titulo(nombre), clasificar_organo(nombre), cerca, round(dist, 1)) + latlon(g))

    # Puntos que estaban en la capa Modulos (p.ej. Puente Universitario) -> Infraestructura
    with arcpy.da.InsertCursor(GDB + "/Campus/Infraestructura", ["SHAPE@", "nombre", "tipo", "lat", "lon"]) as c:
        for capa, nombre, g in features:
            if capa == "Modulos" and g.type == "point":
                c.insertRow((g, titulo(nombre), "Puente" if "puente" in nombre.lower() else "Otro") + latlon(g))

# ---------- verificacion ----------
def verificar():
    n = lambda t: int(arcpy.GetCount_management(GDB + "/" + t)[0])
    assert n("Campus/Modulo") == 38, n("Campus/Modulo")
    assert n("Campus/OrganoEspecial") == 6, n("Campus/OrganoEspecial")
    assert n("Campus/Infraestructura") == 1
    oe = GDB + "/Campus/OrganoEspecial"
    assert set(c[0] for c in ORGANO_EXTRA) <= set(f.name for f in arcpy.ListFields(oe))
    assert arcpy.Describe(oe).spatialReference.factoryCode == 32720
    assert n("Facultad") == 5
    with arcpy.da.SearchCursor(GDB + "/Campus/Modulo", ["nombre", "codigo", "area_m2"]) as c:
        for nom, cod, area in c:
            assert area > 0, nom
            if nom.startswith("Modulo") and "Servicios" not in nom:
                assert cod, nom
    assert clasificar_modulo(u"Modulo 280 A") == ("280A", "Aulas", None)
    assert clasificar_modulo(u"Fac. de Ciencias Economicas") == (None, "Facultad", "FCEE")
    print("OK: UAGRM.gdb creada y verificada")

if __name__ == "__main__":
    feats = leer_kml()
    esquema()
    cargar(feats)
    agregar_campos_organo()
    verificar()
