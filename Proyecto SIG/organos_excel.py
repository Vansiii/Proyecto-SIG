# -*- coding: utf-8 -*-
# Mensajes sin tildes: la consola de ArcMap es ASCII.
# Ida y vuelta de la tabla OrganoEspecial con Excel.
# Ejecutar en la ventana Python de ArcMap (fuera de ArcMap arcpy se cuelga en esta PC):
#   p=r'D:\Proyecto SIG\organos_excel.py'; ns={'__file__': p, '__name__': 'x'}; execfile(p, ns)
#   ns['importar']()     # Excel -> UAGRM.gdb  (cierra antes el Excel y la tabla de atributos)
#   ns['exportar']()     # UAGRM.gdb -> organos_datos.json (luego crear_excel_organos.py arma el .xlsx)
from __future__ import unicode_literals, print_function
import os, re, io, json
import arcpy

BASE = os.path.dirname(os.path.abspath(__file__))
GDB = os.path.join(BASE, "UAGRM.gdb")
FC = os.path.join(GDB, "Campus", "OrganoEspecial")
XLSX = os.path.join(BASE, "OrganoEspecial.xlsx")
JSON = os.path.join(BASE, "organos_datos.json")

CLAVE = "cod_organo"
EDITABLES = ["nombre", "sigla", "tipo", "descripcion", "direccion", "piso", "oficina",
             "responsable", "cargo_responsable", "telefono", "horario", "dias_atencion",
             "hora_apertura", "hora_cierre", "nro_funcionarios", "estado"]
SOLO_LECTURA = ["modulo_cercano", "dist_modulo_m", "lat", "lon"]
ENTEROS = ("piso", "nro_funcionarios")
HORAS = ("hora_apertura", "hora_cierre")
DOMINIOS = {"tipo": "dom_tipo_organo", "estado": "dom_estado"}


def exportar():
    campos = [CLAVE] + EDITABLES + SOLO_LECTURA
    filas = [dict(zip(campos, r)) for r in arcpy.da.SearchCursor(FC, campos)]
    dominios = dict((d.name, sorted(d.codedValues)) for d in arcpy.da.ListDomains(GDB)
                    if d.name in DOMINIOS.values())
    with io.open(JSON, "w", encoding="utf-8") as f:
        f.write(json.dumps({"filas": filas, "dominios": dominios}, ensure_ascii=False, indent=1))
    print("Exportado:", JSON, len(filas), "filas")


def _limpiar(campo, v):
    """Devuelve el valor listo para la gdb o lanza ValueError."""
    if v is None or (isinstance(v, basestring) and not v.strip()):
        return None
    if campo in ENTEROS:
        if float(v) != int(float(v)) or float(v) < 0:
            raise ValueError("debe ser un entero >= 0")
        return int(float(v))
    if campo in HORAS:
        if isinstance(v, float):  # Excel guardo la hora como fraccion del dia
            m = int(round(v * 24 * 60))
            v = "%02d:%02d" % (m // 60 % 24, m % 60)
        v = v.strip()
        if not re.match(r"^([01]\d|2[0-3]):[0-5]\d$", v):
            raise ValueError("usar formato HH:MM, p.ej. 08:00")
        return v
    if isinstance(v, float) and v == int(v):  # telefono escrito como numero
        v = int(v)
    return unicode(v).strip()


def importar():
    arcpy.env.overwriteOutput = True
    arcpy.env.addOutputsToMap = False
    tmp = "in_memory/organos_xlsx"
    arcpy.ExcelToTable_conversion(XLSX, tmp, "OrganoEspecial")
    cols = [f.name for f in arcpy.ListFields(tmp)]
    faltan = [c for c in [CLAVE] + EDITABLES if c not in cols]
    if faltan:
        raise RuntimeError("Faltan columnas en el Excel: %s" % ", ".join(faltan))

    validos = dict((d.name, set(d.codedValues)) for d in arcpy.da.ListDomains(GDB))
    nuevos, errores = {}, []
    for n, fila in enumerate(arcpy.da.SearchCursor(tmp, [CLAVE] + EDITABLES), start=2):
        cod = fila[0]
        if not cod:
            continue
        vals = {}
        for campo, v in zip(EDITABLES, fila[1:]):
            try:
                v = _limpiar(campo, v)
                if v is not None and campo in DOMINIOS and v not in validos[DOMINIOS[campo]]:
                    raise ValueError("valor no permitido")
                vals[campo] = v
            except ValueError as e:
                errores.append("Fila %d (%s) %s=%r: %s" % (n, cod, campo, v, e))
        nuevos[cod] = vals
    arcpy.Delete_management(tmp)

    existentes = set(r[0] for r in arcpy.da.SearchCursor(FC, [CLAVE]))
    for cod in set(nuevos) - existentes:
        errores.append("Codigo %s no existe en la gdb (los puntos nuevos se dibujan en ArcMap)" % cod)
    if errores:
        # no se escribe nada si hay un solo error
        raise RuntimeError("No se importo nada:\n" + "\n".join(errores))

    cambios = 0
    with arcpy.da.UpdateCursor(FC, [CLAVE] + EDITABLES) as c:
        for fila in c:
            vals = nuevos.get(fila[0])
            if vals:
                c.updateRow([fila[0]] + [vals[k] for k in EDITABLES])
                cambios += 1
    print("Importado: %d organos actualizados desde %s" % (cambios, XLSX))
