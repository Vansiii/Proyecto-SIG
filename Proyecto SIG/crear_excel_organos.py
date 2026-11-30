# Arma OrganoEspecial.xlsx a partir de organos_datos.json (generado por organos_excel.py -> exportar()).
# Ejecutar con Python 3 (necesita openpyxl):  python crear_excel_organos.py
import json, os
from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.styles import Font, PatternFill, Alignment, Protection
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter

BASE = os.path.dirname(os.path.abspath(__file__))
datos = json.load(open(os.path.join(BASE, "organos_datos.json"), encoding="utf-8"))
SALIDA = os.path.join(BASE, "OrganoEspecial.xlsx")

# (campo, titulo para el usuario, ancho, editable)
COLUMNAS = [
    ("cod_organo", "Código (no cambiar)", 11, False),
    ("nombre", "Nombre", 34, True),
    ("sigla", "Sigla", 9, True),
    ("tipo", "Tipo (lista)", 16, True),
    ("descripcion", "Descripción / funciones", 40, True),
    ("direccion", "Dirección", 28, True),
    ("piso", "Piso (número)", 8, True),
    ("oficina", "Oficina", 10, True),
    ("responsable", "Nombre del responsable", 26, True),
    ("cargo_responsable", "Cargo del responsable", 22, True),
    ("telefono", "Teléfono", 14, True),
    ("horario", "Horario (texto libre)", 22, True),
    ("dias_atencion", "Días de atención, ej. Lun-Vie", 16, True),
    ("hora_apertura", "Hora apertura HH:MM, ej. 08:00", 11, True),
    ("hora_cierre", "Hora cierre HH:MM, ej. 16:00", 11, True),
    ("nro_funcionarios", "Nº de funcionarios", 10, True),
    ("estado", "Estado (lista)", 14, True),
    ("modulo_cercano", "Módulo más cercano (calculado)", 26, False),
    ("dist_modulo_m", "Distancia al módulo en m (calculado)", 11, False),
    ("lat", "Latitud (calculado)", 12, False),
    ("lon", "Longitud (calculado)", 12, False),
]
filas = datos["filas"]
n = len(filas)

wb = Workbook()
ws = wb.active
ws.title = "OrganoEspecial"  # importar() lee esta hoja por nombre

gris = PatternFill("solid", fgColor="D9D9D9")
azul = PatternFill("solid", fgColor="1F4E78")
amarillo = PatternFill("solid", fgColor="FFF2CC")

for c, (campo, titulo, ancho, editable) in enumerate(COLUMNAS, start=1):
    h = ws.cell(row=1, column=c, value=campo)  # la fila 1 DEBE ser el nombre del campo
    h.font = Font(bold=True, color="FFFFFF")
    h.fill = azul
    h.alignment = Alignment(horizontal="center", vertical="center")
    h.comment = Comment(titulo, "UAGRM")
    ws.column_dimensions[get_column_letter(c)].width = ancho
    for r, fila in enumerate(filas, start=2):
        v = fila.get(campo)
        cell = ws.cell(row=r, column=c, value=v)
        if editable:
            cell.protection = Protection(locked=False)
            cell.fill = amarillo
            if campo not in ("piso", "nro_funcionarios"):
                cell.number_format = "@"  # texto: 08:00 y telefonos no se convierten
        else:
            cell.fill = gris
        if campo in ("lat", "lon"):
            cell.number_format = "0.000000"

col = {campo: get_column_letter(i) for i, (campo, *_ ) in enumerate(COLUMNAS, start=1)}
rango = lambda campo: "%s2:%s%d" % (col[campo], col[campo], n + 1)

# Listas desplegables desde una hoja oculta
listas = wb.create_sheet("Listas")
for c, (dom, vals) in enumerate(sorted(datos["dominios"].items()), start=1):
    listas.cell(row=1, column=c, value=dom)
    for r, v in enumerate(vals, start=2):
        listas.cell(row=r, column=c, value=v)
    letra = get_column_letter(c)
    campo = {"dom_tipo_organo": "tipo", "dom_estado": "estado"}[dom]
    dv = DataValidation(type="list", formula1="=Listas!$%s$2:$%s$%d" % (letra, letra, len(vals) + 1),
                        showErrorMessage=True, errorTitle="Valor no permitido",
                        error="Elija un valor de la lista.")
    dv.add(rango(campo))
    ws.add_data_validation(dv)
listas.sheet_state = "hidden"

for campo in ("piso", "nro_funcionarios"):
    dv = DataValidation(type="whole", operator="between", formula1="0", formula2="500",
                        showErrorMessage=True, error="Escriba un número entero.")
    dv.add(rango(campo))
    ws.add_data_validation(dv)
for campo in ("hora_apertura", "hora_cierre"):
    dv = DataValidation(type="textLength", operator="equal", formula1="5", showErrorMessage=True,
                        errorTitle="Formato HH:MM", error="Escriba la hora así: 08:00")
    dv.add(rango(campo))
    ws.add_data_validation(dv)

ws.freeze_panes = "C2"
ws.protection.sheet = True  # solo las celdas amarillas se pueden editar (sin contraseña)
ws.protection.formatColumns = False

ins = wb.create_sheet("Instrucciones", 0)
texto = [
    "Cómo llenar esta planilla",
    "",
    "1. Vaya a la hoja OrganoEspecial. Solo se pueden escribir las celdas AMARILLAS.",
    "2. Las celdas grises son el código y datos calculados del mapa: no se cambian.",
    "3. Tipo y Estado: elija de la lista desplegable.",
    "4. Horas: formato HH:MM de 24 horas (08:00, 16:30).",
    "5. Piso y Nº de funcionarios: solo números enteros.",
    "6. No cambie la fila 1 (nombres de campo) ni el nombre de la hoja OrganoEspecial.",
    "7. Pase el mouse sobre cada encabezado para ver qué significa.",
    "8. Guarde y CIERRE el Excel antes de importarlo en ArcMap.",
    "",
    "Importar en ArcMap (ventana Python):",
    r"p=r'D:\Proyecto SIG\organos_excel.py'; ns={'__file__': p, '__name__': 'x'}; execfile(p, ns); ns['importar']()",
    "Si hay un error en algún dato no se importa nada y se indica la fila a corregir.",
]
for r, t in enumerate(texto, start=1):
    ins.cell(row=r, column=1, value=t)
ins["A1"].font = Font(bold=True, size=14)
ins.column_dimensions["A"].width = 110
wb.active = 1

wb.save(SALIDA)
print("Creado:", SALIDA)
