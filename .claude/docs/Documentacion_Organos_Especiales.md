# **UNIVERSIDAD AUTÓNOMA GABRIEL RENE MORENO FACULTAD DE INGENIERÍA EN CIENCIAS DE LA COMPUTACIÓN Y TELECOMUNICACIONES** 



<!-- Start of picture text -->
Zp DE INS<br>SY, Va UY,<br>&I<br>e<br>w<br>an.-<br>2z<br>24 2<br>> oe<br>om v B<br>oe oR<br>> =) uacrom ‘> £5<br>ou xii > £9<br>° Ly) y<br>ye hy<br>Drewetey<br>‘ACION<br><!-- End of picture text -->

## **SISTEMA DE INFORMACIÓN GEOGRÁFICA PARA EL MAPA DE INFRAESTRUCTURA DE LA UAGRM: MÓDULO DE ÓRGANOS ESPECIALES** 

**MATERIA:** Sistemas de Información Geográfica 

**SIGLA:** INF442 

**GRUPO:** SA 

**DOCENTE:** Ing. Franklin Calderón 

**INTEGRANTES:** 

- 

- 

• 

**Santa Cruz – Bolivia Gestion 1 – 2026** 

|**CONT**|**ENIDO**|
|---|---|
|INTROD|UCCIÓN ..................................................................................................... 6|
|1<br>Ca  i|pítulo 1 Definición del Problema................................................................... 7|
|1.1|Antecedentes ........................................................................................... 7|
|1.2|Descripción del problema ......................................................................... 7|
|1.3|Situación problemática ............................................................................. 7|
|1.4|Situación deseada .................................................................................... 8|
|1.5|Objetivos del proyecto .............................................................................. 8|
|1.5|.1<br>Objetivo General ................................................................................ 8|
|1.5|.2<br>Objetivos Específicos......................................................................... 9|
|1.6|Recursos a Usar ........................................................................................ 9|
|1.6|.1<br>Software ............................................................................................ 9|
|1.6|.2<br>Hardware ......................................................................................... 10|
|1.7|Metodología de desarrollo ........................................................................ 10|
|2<br>Ca|pítulo 2 Análisis .......................................................................................... 13|
|2.1|Captura de Requisitos .............................................................................. 13|
|2.1|.1<br>Identificación de Actores .................................................................. 13|
|2.1|.2<br>Identificación de Casos de Uso ......................................................... 15|
|2.1|.3<br>Priorización de Casos de Uso ............................................................ 16|
|2.1|.4<br>Descripción Detallada de Casos de Uso ............................................ 17|
|2.1|.5<br>Prototipos de Interfaz de Usuario ....................................................... 32|
|2.2<br>|Análisis Arquitectónico y Diseño del Sistema ............................................ 38<br> <br>|
|2.2|.1<br>Análisis de Arquitectura .................................................................... 38|
|2.2|.2<br>Analizar Casos .................................................................................. 44|
|2.2|.3<br>Analizar una clase ............................................................................. 49|
|2.2|.4<br>Análisis de Paquetes ......................................................................... 59|
|3<br>Flu|jo de Trabajo: Diseño .................................................................................. 62|
|3.1|Diseño de Arquitectura ............................................................................ 62|
|3.1|.1<br>Diagrama de Despliegue ................................................................... 62|
|3.1|.2<br>Diagrama Organizado en Capas ........................................................ 63|



2 

|3.2|Diseño de Datos ...................................................................................... 64|
|---|---|
|3.|2.1<br>Diseño de Datos Lógico..................................................................... 64|
|3.|2.2<br>Diseño de Datos Físico ...................................................................... 66|
|3.3|Diseño de Caso de Uso ............................................................................ 75|
|4<br>Ca|pítulo 4 Implementación ............................................................................. 84|
|4.1|Elección De Plataforma De Desarrollo Del Software .................................. 84|
|4.|1.1<br>Lenguajes de programación .............................................................. 84|
|4.|1.2<br>Bases de Datos y Almacenamiento .................................................... 85|
|4.|1.3<br>Sistemas operativos .......................................................................... 85|
|4.|1.4<br>Otros Componentes y Prácticas de Desarrollo ................................... 86|
|4.2|Implementación de la arquitectura del Sistema ........................................ 87|
|4.|2.1<br>Diagrama de componente principal del sistema ................................ 87|
|5<br>C|ONCLUSIONES ............................................................................................ 88|
|6<br>RE|COMENDACIONES ..................................................................................... 90|
|7<br>BI|BLIOGRAFIA ................................................................................................ 91|
|8<br>AN|EXOS ......................................................................................................... 92|
|8.1|LENGUAJE DE PROGRAMACIÓN ............................................................... 92|
|8.2|BASE DE DATOS ....................................................................................... 92|
|8.3|SISTEMA OPERATIVO ............................................................................... 93|
|8.4|ARCHIVOS DEL PROYECTO ...................................................................... 93|



3 

# **TABLA DE FIGURAS** 

|Figura 1. Estructura del modelo PUDS en Enterprise Architect ................................. 12|
|---|
|Figura 2. Diagrama General de Casos de Uso .......................................................... 16|
|Figura 3. Diagrama de CU-01 .................................................................................. 18|
|Figura 4. Diagrama de CU-02 .................................................................................. 19|
|Figura 5. Diagrama de CU-03 .................................................................................. 20<br>|
|Figura 6. Diagrama de CU-04 .................................................................................. 21|
|Figura 7. Diagrama de CU-05 .................................................................................. 23|
|Figura 8. Diagrama de CU-06 .................................................................................. 25|
|Figura 9. Diagrama de CU-07 .................................................................................. 26|
|Figura 10. Diagrama de CU-08 ................................................................................ 27|
|Figura 11. Diagrama de CU-09 ................................................................................ 29|
|Figura 12. Diagrama de CU-10 ................................................................................. 30|
|Figura 13. Diagrama de CU-11 ................................................................................. 32|
|Figura 14. Prototipo P-01: Mapa principal de Órganos Especiales ............................. 33<br>i|
|Figura 15. Prototipo P-02: Búsqueda y ficha del órgano especial en el celular ........... 34|
|Figura 16. Prototipo P-03: Ruta con extintores y centros médicos ............................. 35|
|Figura 17. Prototipo P-04: Inicio de sesión del Administrador SIG ............................. 36|
|Figura 18. Prototipo P-05: Panel de administración y digitalización ........................... 37|
|Figura 19. Prototipo P-06: Tabla de infraestructura de los Órganos Especiales .......... 38|
|Figura 20. Paquete de Seguridad ............................................................................. 39|
|Figura 21. Paquete de Gestión de Órganos Especiales ............................................. 39<br>i|
|Figura 22. Paquete de Consulta Cartográfica ........................................................... 40|
|Figura 23. Paquete de Rutas y Reportes................................................................... 41|
|Figura 24. Relación de Paquete 1: Seguridad ........................................................... 41<br>|
|Figura 25. Relación de Paquete 2: Gestión de Órganos Especiales ........................... 42<br>i|
|Figura 26. Relación de Paquete 3: Consulta Cartográfica ......................................... 42|
|Figura 27. Relación de Paquete 4: Rutas y Reportes ................................................. 43|
|Figura 28. Vista de Paquetes ................................................................................... 44|
|Figura 29. Diagrama de Comunicación CU-01 ......................................................... 45|
|Figura 30. Diagrama de Comunicación CU-02 ......................................................... 45|
|Figura 31. Diagrama de Comunicación CU-03 ......................................................... 46|
|Figura 32. Diagrama de Comunicación CU-04 ......................................................... 46|
|Figura 33. Diagrama de Comunicación CU-05 ......................................................... 47|
|Figura 34. Diagrama de Comunicación CU-06 ......................................................... 47|
|Figura 35. Diagrama de Comunicación CU-07 ......................................................... 48|
|Figura 36. Diagrama de Comunicación CU-08 ......................................................... 48|
|Figura 37. Diagrama de Comunicación CU-09 ......................................................... 49|



4 

|Figura 38. Diagrama de Comunicación CU-10 ......................................................... 49|
|---|
|Figura 39. Diagrama de Clases CU-01 ..................................................................... 50|
|Figura 40. Diagrama de Clases CU-02 ..................................................................... 51|
|Figura 41. Diagrama de Clases CU-03 ..................................................................... 52|
|Figura 42. Diagrama de Clases CU-04 ..................................................................... 53|
|Figura 43. Diagrama de Clases CU-05 ..................................................................... 54|
|Figura 44. Diagrama de Clases CU-06 ..................................................................... 55|
|Figura 45. Diagrama de Clases CU-07 ..................................................................... 56|
|Figura 46. Diagrama de Clases CU-08 ..................................................................... 57|
|Figura 47. Diagrama de Clases CU-09 ..................................................................... 58|
|Figura 48. Diagrama de Clases CU-10 ..................................................................... 59|
|Figura 49. Análisis de Paquetes............................................................................... 61|
|Figura 50. Diagrama de Despliegue ......................................................................... 63|
|Figura 51. Diagrama Organizado en Capas .............................................................. 64|
|Figura 52. Diagrama de Clases ................................................................................ 65|
|Figura 53. Mapeo .................................................................................................... 66|
|Figura 54. Diagrama de Secuencia CU-01 ............................................................... 76|
|Figura 55. Diagrama de Secuencia CU-02 ............................................................... 77|
|Figura 56. Diagrama de Secuencia CU-03 ............................................................... 78|
|Figura 57. Diagrama de Secuencia CU-04 ............................................................... 79|
|Figura 58. Diagrama de Secuencia CU-05 ............................................................... 80|
|Figura 59. Diagrama de Secuencia CU-06 ............................................................... 81|
|Figura 60. Diagrama de Secuencia CU-07 ............................................................... 81|
|Figura 61. Diagrama de Secuencia CU-08 ............................................................... 82|
|Figura 62. Diagrama de Secuencia CU-09 ............................................................... 83|
|Figura 63. Diagrama de Secuencia CU-10 ................................................................ 83|
|Figura 64. Diagrama de Componentes Principales ................................................... 87|



5 

## **INTRODUCCIÓN** 

El presente documento detalla el análisis, diseño e implementación de un módulo del Sistema de Información Geográfica (SIG) web de la Universidad Autónoma Gabriel René Moreno (UAGRM). Este módulo se encarga de ubicar los **Órganos Especiales** de la universidad: la Corte Electoral Universitaria, la Defensoría Universitaria, la Guardería y Canal 11. El trabajo se enmarca en el proyecto general _Mapa de infraestructura de la UAGRM de la ciudad de Santa Cruz de la Sierra_ y corresponde a su punto 6. 

La Ciudad Universitaria tiene una gran extensión y reúne decenas de edificios, módulos y espacios abiertos. Los Órganos Especiales atienden a toda la comunidad universitaria, no a una sola facultad, y están en edificios que muchos visitantes, estudiantes nuevos e incluso docentes no saben ubicar. El módulo propuesto digitaliza estos edificios como polígonos y sus accesos como puntos sobre un plano geográfico. A cada uno le asocia información alfanumérica (función, responsable, horario de atención, contacto y servicios) y la publica en una aplicación web con un mapa interactivo. 

Además de consultar el mapa, el sistema permite al usuario seleccionar un órgano especial con su celular y ver su ficha de información. También le muestra el camino desde un punto de inicio hasta el órgano elegido, por los senderos y vías internas del campus, señalando en el trayecto los extintores y centros médicos cercanos. El producto final es un plano digital universitario con leyenda y una tabla de infraestructura de los Órganos Especiales. 

El desarrollo sigue la metodología del **Proceso Unificado de Desarrollo de Software (PUDS)** . Los artefactos de los flujos de trabajo de requisitos, análisis, diseño e implementación se modelan en UML 2.5 con la herramienta **Enterprise Architect** . 

6 

## **1 Capítulo 1 Definición del Problema** 

## **1.1 Antecedentes** 

La Universidad Autónoma Gabriel René Moreno (UAGRM) es la principal universidad pública del departamento de Santa Cruz. Su Ciudad Universitaria concentra facultades, oficinas administrativas, bibliotecas, laboratorios, campos deportivos y diversos servicios. Junto a las unidades académicas y administrativas funcionan los llamados **Órganos Especiales** , que prestan servicios a toda la comunidad universitaria: 

- **Corte Electoral Universitaria:** organiza y fiscaliza los procesos electorales de la universidad (elección de autoridades, representantes docentes y estudiantiles). 

- **Defensoría Universitaria:** recibe y atiende reclamos, denuncias y consultas de estudiantes, docentes y administrativos sobre la vulneración de sus derechos. 

- **Guardería:** brinda cuidado infantil a los hijos de miembros de la comunidad universitaria. 

- **Canal 11 (televisión universitaria):** produce y difunde contenido informativo, educativo y cultural de la universidad. 

Hasta ahora, para orientarse en el campus se han usado croquis impresos, letreros dispersos y las indicaciones de guardias o de otros miembros de la comunidad. Herramientas de mapas de uso general como Google Maps u OpenStreetMap muestran el contorno del campus, pero no tienen información detallada ni actualizada de los edificios internos. En particular, no identifican a los Órganos Especiales ni los senderos peatonales que llevan a ellos. 

## **1.2 Descripción del problema** 

Docentes, estudiantes y visitantes necesitan ubicar los ambientes y servicios de la UAGRM, pero no hay un plano geográfico digital oficial que los represente. Los Órganos Especiales están en este caso: atienden a toda la universidad, no pertenecen a una facultad concreta y suelen estar en edificios poco señalizados. Por eso, quien necesita hacer un trámite electoral, presentar un reclamo en la Defensoría, dejar a un niño en la Guardería o acudir a Canal 11 pierde tiempo buscando el lugar. Además, no tiene a mano información básica como el horario de atención, el responsable o el contacto, ni conoce el camino más directo y seguro para llegar. 

## **1.3 Situación problemática** 

- **Desconocimiento de la ubicación:** los visitantes y los estudiantes nuevos no saben en qué edificio funcionan la Corte Electoral, la 

7 

Defensoría Universitaria, la Guardería o Canal 11, y tienen que preguntar varias veces dentro del campus. 

- **Información dispersa y desactualizada:** horarios, responsables, teléfonos y servicios de cada órgano no están centralizados; están en avisos impresos, redes sociales o se transmiten de boca en boca. 

- **Falta de cartografía digital:** no existe una capa geográfica con los edificios (polígonos), accesos (puntos) y senderos internos (líneas) de los Órganos Especiales, ni con atributos que permitan consultarla, medirla o clasificarla. 

- **Ausencia de rutas internas:** ningún medio indica el camino a pie desde la entrada del campus o desde otro edificio hasta el órgano buscado, ni ubica en ese trayecto elementos de seguridad como extintores o centros médicos. 

- **Picos de demanda:** en épocas de elecciones universitarias o de inscripciones, muchas personas buscan a la vez la Corte Electoral o la Defensoría y se congestionan los puntos de información. 

## **1.4 Situación deseada** 

Se busca contar con una aplicación web basada en un Sistema de Información Geográfica que muestre en un mapa interactivo los Órganos Especiales de la UAGRM, con una leyenda que distinga cada uno. Un **Administrador SIG** podrá digitalizar sobre el mapa base el polígono de cada edificio y el punto de sus entradas, cargar y editar sus atributos, y calcular automáticamente la superficie de cada ambiente para clasificarlo. 

Cualquier **visitante, estudiante o docente** podrá, desde la computadora o el celular, buscar un órgano especial, tocarlo en el mapa para ver su ficha alfanumérica (función, responsable, horario, contacto y servicios) y pedir la ruta a pie desde su ubicación actual o desde un punto de inicio elegido. Sobre la ruta se mostrarán los extintores y centros médicos cercanos. El sistema podrá generar además una tabla de infraestructura con los datos de todos los Órganos Especiales. 

## **1.5 Objetivos del proyecto** 

## **_1.5.1 Objetivo General_** 

Desarrollar un módulo del Sistema de Información Geográfica web de la UAGRM que permita digitalizar, gestionar y publicar en un mapa interactivo la ubicación e información de los Órganos Especiales (Corte Electoral Universitaria, Defensoría Universitaria, Guardería y Canal 11), con consulta de información alfanumérica y cálculo de rutas internas para orientar a docentes, estudiantes y visitantes. 

8 

## **_1.5.2 Objetivos Específicos_** 

- Levantar y digitalizar la información geográfica de los Órganos Especiales en datos vectoriales: polígonos para edificios y áreas verdes, puntos para entradas, extintores y servicios, y líneas para senderos y vías internas. 

- Diseñar e implementar una base de datos geoespacial en PostgreSQL con PostGIS que almacene la geometría y los atributos de cada órgano especial, de sus ambientes y de los elementos de seguridad del campus. 

- Implementar operaciones SIG de edición de atributos, cálculo de superficies y clasificación de ambientes sobre las capas digitalizadas. 

- Desarrollar una API REST en Node.js y Express que exponga las capas en formato GeoJSON y los servicios de búsqueda, consulta de información y cálculo de rutas. 

- Calcular la ruta más corta entre un punto de inicio y un órgano especial sobre la red de senderos internos con pgRouting, mostrando los extintores y centros médicos cercanos al trayecto. 

- Construir una interfaz web adaptable a celulares con React y Leaflet que muestre el plano digital con leyenda, la ficha de información al seleccionar un punto y la tabla de infraestructura de los Órganos Especiales. 

## **1.6 Recursos a Usar** 

## **_1.6.1 Software_** 

- **Entorno de ejecución y lenguajes:** Node.js (versión 18 o superior) en el servidor y JavaScript (ECMAScript 6+) tanto en el backend como en el frontend (JSX en React). 

- **Framework backend:** Express.js para el enrutamiento de la API REST, los middlewares de autenticación (JWT) y la validación de estructuras GeoJSON. 

- **Frontend y cartografía web:** React empaquetado con Vite y la biblioteca Leaflet para el mapa interactivo, las capas vectoriales, la leyenda, las ventanas de información (popups) y el dibujo de geometrías (Leaflet.draw). 

- **Base de datos geoespacial:** PostgreSQL con PostGIS para almacenar geometrías (POINT, LINESTRING, POLYGON) y hacer cálculos espaciales como áreas (ST_Area) y proximidad (ST_DWithin). La extensión **pgRouting** calcula la ruta más corta sobre la red de senderos internos. 

- **SIG de escritorio:** QGIS para el levantamiento inicial, la digitalización sobre imágenes satelitales, la corrección topológica y la carga masiva de capas a PostGIS. 

9 

- **Virtualización y despliegue:** Docker y Docker Compose para empaquetar la base de datos, el backend y el frontend. 

- **Modelado UML:** Enterprise Architect para todos los diagramas del Proceso Unificado. 

- **Herramientas auxiliares:** Git y GitHub para el control de versiones, Postman para probar los endpoints y Visual Studio Code como entorno de desarrollo. 

## **_1.6.2 Hardware_** 

- **Equipo de desarrollo y servidor de pruebas:** computadora con procesador de 4 núcleos o más, 8 a 16 GB de RAM y disco SSD, capaz de ejecutar los contenedores Docker, PostgreSQL/PostGIS y QGIS a la vez. 

- **Dispositivos móviles:** teléfonos inteligentes Android o iOS con GPS y datos móviles, para tomar en campo las coordenadas de las entradas y elementos de seguridad y para probar la consulta de información y las rutas desde el celular. 

- **Conectividad:** acceso a internet para cargar el mapa base y las imágenes satelitales y para desplegar la aplicación. 

## **1.7 Metodología de desarrollo** 

Para desarrollar el módulo de Órganos Especiales se eligió el **Proceso Unificado de Desarrollo de Software (PUDS)** . Este proceso está dirigido por casos de uso, centrado en la arquitectura y es iterativo e incremental, lo que permite controlar desde temprano los riesgos técnicos más importantes del proyecto: la calidad de los datos geográficos y el cálculo de rutas sobre la red interna del campus. 

Dado el alcance de esta versión, se ejecuta un único ciclo de desarrollo que recorre las cuatro fases del PUDS: 

## **Fase de Inicio** 

Se define el alcance del módulo, se identifican los actores y los requisitos principales y se justifica la viabilidad del proyecto. 

- **Actividades:** levantamiento de información sobre los Órganos Especiales, definición de los actores (Administrador SIG, Visitante/Estudiante/Docente y Servicio de Mapas) y delimitación del alcance. 

- **Entregables:** modelo de casos de uso con 11 casos de uso principales y su priorización. 

10 

## **Fase de Elaboración** 

Se establece la línea base de la arquitectura antes de la construcción. 

- **Actividades:** análisis de los casos de uso con el patrón BCE (Boundary, Control, Entity), identificación de paquetes y diseño del modelo de datos espacial. 

- **Entregables:** diagramas de paquetes, de comunicación, de clases de análisis, de despliegue y de capas; modelo lógico y físico de datos (PostGIS); diagramas de secuencia. 

## **Fase de Construcción** 

Se codifica el sistema a partir del diseño y se cargan las capas geográficas. 

- **Actividades:** digitalización de los Órganos Especiales y de la red de senderos; desarrollo del backend (API REST, consultas espaciales, pgRouting) y del frontend (mapa con leyenda, fichas de información, rutas, administración). 

- **Entregables:** código fuente del sistema y base de datos geoespacial poblada. 

## **Fase de Transición** 

Se verifica la calidad del producto y se prepara su puesta en marcha. 

- **Actividades:** pruebas funcionales y de campo (exactitud de ubicaciones y rutas, uso desde celulares), corrección de errores y despliegue con Docker. 

- **Entregables:** plano digital universitario con leyenda, tabla de infraestructura de los Órganos Especiales y sistema desplegado. 

## **Herramientas de apoyo metodológico** 

- **Modelado UML:** Enterprise Architect, con un repositorio organizado según los modelos del PUDS: casos de uso, análisis, diseño, despliegue, implementación y prototipos. 

11 



<!-- Start of picture text -->
ES + Actores [ED + clases<br>1) + casosde uso EB) + Paquetesde Analisisde Andisis BS1) + Arquitectura+ Diseride Dat o s<br><= 5= JE) + Relat ec -comuacin <==) +eatencinde c-seenca<br>|<br><!-- End of picture text -->

_Figura 1. Estructura del modelo PUDS en Enterprise Architect_ 

- **Control de versiones:** Git y GitHub para el código del cliente, del servidor y de los scripts de base de datos. 

12 

## **2 Capítulo 2 Análisis** 

## **2.1 Captura de Requisitos** 

La captura de requisitos es el primer flujo de trabajo del Proceso Unificado. En él se definen las necesidades del sistema desde el punto de vista de quienes lo usarán y de los sistemas externos con los que se comunica. Para modelar el comportamiento del módulo de Órganos Especiales, primero se identifica quién y qué interactúa con él y después se describen esas interacciones como casos de uso. 

## **_2.1.1 Identificación de Actores_** 

Un actor en UML representa un rol que cumple una persona, un dispositivo o un sistema externo al interactuar con el sistema. Para el módulo de Órganos Especiales se identificaron los siguientes actores: 

## • **Actores Humanos (Usuarios del Sistema)** 

_Tabla 1. Actor Administrador SIG_ 

|**Nombre del Actor**|**Administrador SIG**|
|---|---|
|**Descripción**|Usuario autenticado del área de infraestructura o de sistemas<br>de la universidad, responsable de mantener actualizada la<br>información geográfica y alfanumérica de los Órganos<br>Especiales.|
|**Responsabilidades**|Iniciar sesión en el módulo de administración.<br>Registrar, modificar y eliminar los Órganos Especiales.<br>Digitalizar sobre el mapa los polígonos de los edificios y los<br>puntos de entradas, extintores y servicios.<br>Editar los atributos de cada órgano: responsable, horario,<br>teléfono y servicios.<br>Calcular superficies, clasificar ambientes y generar la tabla de<br>infraestructura.<br>Mantener la red de senderos del campus y registrar los<br>extintoresycentros médicosgenerales.|



13 

_Tabla 2. Actor Visitante_ 

|**Nombre del Actor**|**Visitante**|
|---|---|
|**Descripción**|Cualquier persona que consulta el mapa desde una<br>computadora o un celular sin necesidad de iniciar sesión:<br>visitantes externos, estudiantesydocentes.|
|**Responsabilidades**|Visualizar el plano digital de los Órganos Especiales con su<br>leyenda.<br>Buscar un órgano especial por nombre o tipo.<br>Consultar la ficha de información de un órgano especial.<br>Solicitar la ruta desde un punto de inicio hasta el órgano<br>especial elegido.|



_Tabla 3. Actores Estudiante y Docente_ 

|**Nombre del Actor**|**Estudiante / Docente**|
|---|---|
|**Descripción**|Miembros de la comunidad universitaria. Son<br>especializaciones del actor Visitante: heredan todas sus<br>interacciones con el sistema.|
|**Responsabilidades**|Las mismas del Visitante, por ejemplo ubicar la Corte Electoral<br>en época de elecciones, la Defensoría Universitaria para<br>presentar un reclamo o la Guardería.|



## • **Actores Tecnológicos (Sistemas y Hardware Externo)** 

_Tabla 4. Actor Servicio de Mapa Base_ 

|**Nombre del Actor**|**Servicio de Mapa Base**|
|---|---|
|**Descripción**|Servicio externo de teselas cartográficas (OpenStreetMap o<br>imagen satelital) que sirve de fondo para el plano digital y para<br>la digitalización.|
|**Responsabilidades**|Entregar las teselas del mapa base según el nivel de zoom y<br>la extensión solicitados.<br>Servir de referencia visual para ubicar los edificios del<br>campus.|



_Tabla 5. Actor GPS del Dispositivo Móvil_ 

|**Nombre del Actor**|**GPS del Dispositivo Móvil**|
|---|---|
|**Descripción**|Sensor de ubicación del celular del usuario, al que se accede<br>mediante la API degeolocalización del navegador.|
|**Responsabilidades**|Entregar la posición actual del usuario (latitud, longitud y<br>precisión).<br>Servir como punto de inicio de las rutas.<br>Permitir identificar el órgano especial más cercano al que<br>apunta el usuario con su celular.|



14 

## **_2.1.2 Identificación de Casos de Uso_** 

A partir de los requisitos del punto 6 del proyecto y de las operaciones SIG solicitadas (digitalización, edición de atributos, cálculo de superficies y clasificación de ambientes), se identificaron los siguientes casos de uso, agrupados en los módulos lógicos del sistema: 

- **Módulo de Seguridad** 

   - CU-01: Iniciar Sesión. 

- **Módulo de Gestión de Órganos Especiales** 

   - CU-02: Gestionar Órganos Especiales. 

   - CU-03: Digitalizar Geometría del Órgano Especial. 

   - CU-04: Editar Atributos del Órgano Especial. 

   - CU-05: Calcular Superficie y Clasificar Ambientes. 

- **Módulo de Consulta Cartográfica** 

   - CU-06: Visualizar Mapa de Órganos Especiales. 

   - CU-07: Buscar Órgano Especial. 

   - CU-08: Consultar Información Alfanumérica. 

- **Módulo de Rutas y Reportes** 

   - CU-09: Trazar Ruta al Órgano Especial. 

   - CU-10: Generar Tabla de Infraestructura. 

   - CU-11: Gestionar Red de Senderos y Puntos de Seguridad. 

En el diagrama general, los casos de uso CU-03, CU-04 y CU-05 extienden la gestión de Órganos Especiales, porque el Administrador SIG llega a ellos a partir del registro del órgano. De la misma forma, CU-07, CU-08 y CU-09 extienden la visualización del mapa, porque el Visitante busca, consulta información o pide una ruta desde el mapa. El GPS del dispositivo móvil participa al consultar información (punto 21) y al trazar la ruta (punto 22). Por último, con CU-11 el Administrador SIG mantiene los senderos, los extintores y los centros médicos del campus, que son los datos sobre los que CU-09 calcula las rutas. 

15 



<!-- Start of picture text -->
A.<br><!-- End of picture text -->

_Figura 2. Diagrama General de Casos de Uso_ 

## **_2.1.3 Priorización de Casos de Uso_** 

Para organizar el desarrollo iterativo del Proceso Unificado, los casos de uso se clasifican según su riesgo arquitectónico y su prioridad para los usuarios. Los casos de mayor riesgo, como la digitalización de geometrías, la visualización del mapa, el cálculo de rutas y la construcción de la red de senderos, se abordan primero, porque definen la arquitectura y el modelo de datos espacial. 

16 

_Tabla 6. Priorización de Casos de Uso_ 

|**Código **|**Nombre del Caso de Uso**|**Riesgo **|**Prioridad**|
|---|---|---|---|
|**CU-01**|Iniciar Sesión|Bajo|Media|
|**CU-02**|Gestionar Órganos Especiales|Medio|Alta|
|**CU-03**|Digitalizar Geometría del Órgano Especial|Alto|Alta|
|**CU-04**|Editar Atributos del Órgano Especial|Bajo|Media|
|**CU-05**|Calcular SuperficieyClasificar Ambientes|Medio|Media|
|**CU-06**|Visualizar Mapa de Órganos Especiales|Alto|Alta|
|**CU-07**|Buscar Órgano Especial|Bajo|Media|
|**CU-08**|Consultar Información Alfanumérica|Medio|Alta|
|**CU-09**|Trazar Ruta al Órgano Especial|Alto|Alta|
|**CU-10**|Generar Tabla de Infraestructura|Bajo|Media|
|**CU-11**|Gestionar Red de SenderosyPuntos de Seguridad|Alto|Alta|



## **_2.1.4 Descripción Detallada de Casos de Uso_** 

A continuación se documentan los 11 casos de uso del módulo de Órganos Especiales. Para cada uno se detallan su propósito, actores, precondiciones, flujo principal, postcondiciones y flujos alternativos, de acuerdo con la arquitectura web propuesta (React y Leaflet en el cliente, Node.js y Express en el servidor, y PostgreSQL con PostGIS y pgRouting como base de datos espacial). 

17 

_Tabla 7. Especificación del Caso de Uso: CU-01 Iniciar Sesión_ 

|**Identificador**|**CU-01**|
|---|---|
|**Nombre**|Iniciar Sesión|
|**Propósito**|Autenticar al Administrador SIG para habilitar las funciones<br>de administración del módulo.|
|**Actores**|Administrador SIG.|
|**Precondiciones**|El Administrador SIG tiene una cuenta registrada y activa<br>en el sistema.|
|**Flujo Principal**|1. El actor abre la opción "Administración" de la aplicación.<br>2. El sistema muestra el formulario de inicio de sesión.<br>3. El actor ingresa su correo y contraseña y presiona<br>"Ingresar".<br>4. El sistema verifica las credenciales contra la base de<br>datos (contraseña cifrada con bcrypt).<br>5. El sistema genera un token de sesión (JWT) y lo guarda<br>en el navegador.<br>6. El sistema muestra elpanel de administración del mapa.|
|**Postcondiciones**|El Administrador SIG tiene una sesión activa y puede usar<br>las funciones de edición.|
|**Flujo Alternativo (A)**|A1. Credenciales inválidas: si en el paso 4 el correo o la<br>contraseña no coinciden, el sistema muestra "Credenciales<br>incorrectas" y vuelve al paso 3.<br>A2. Campos vacíos: si en el paso 3 falta algún dato, el<br>sistema marca los campos obligatorios y no envía la<br>solicitud.|





<!-- Start of picture text -->
uc Diagrama de CU-01<br>CU-01 Iniciar Sesi6n<br>Administrador SIG<br><!-- End of picture text -->

_Figura 3. Diagrama de CU-01_ 

18 

_Tabla 8. Especificación del Caso de Uso: CU-02 Gestionar Órganos Especiales_ 

|**Identificador**|**CU-02**|
|---|---|
|**Nombre**|Gestionar Órganos Especiales|
|**Propósito**|Registrar, modificar y dar de baja los Órganos Especiales<br>de la universidad: Corte Electoral Universitaria, Defensoría<br>Universitaria, GuarderíayCanal 11.|
|**Actores**|Administrador SIG.|
|**Precondiciones**|El Administrador SIG inició sesión(CU-01).|
|**Flujo Principal**|1. El actor selecciona "Órganos Especiales" en el panel de<br>administración.<br>2. El sistema muestra la lista de órganos registrados con<br>su tipo y estado.<br>3. El actor elige "Nuevo", o selecciona un órgano y elige<br>"Editar".<br>4. El sistema muestra el formulario con nombre, tipo de<br>órgano y descripción.<br>5. El actor completa los datos y presiona "Guardar".<br>6. El sistema valida los datos y guarda el registro.<br>7. El sistema actualiza la lista y la capa del mapa.<br>Puntos de extensión: digitalizar la geometría (CU-03) y<br>editar atributos(CU-04).|
|**Postcondiciones**|El órgano especial queda registrado, modificado o dado de<br>baja en la base de datos.|
|**Flujo Alternativo (A)**|A1. Nombre duplicado: si en el paso 6 ya existe un órgano<br>con el mismo nombre, el sistema muestra un aviso y no<br>guarda.<br>A2. Dar de baja: si en el paso 3 el actor elige "Eliminar", el<br>sistema pide confirmación y marca el órgano como inactivo<br>(baja lógica) para conservar su historial.|





<!-- Start of picture text -->
(CU-03 Digitalizar<br>- Leo wextends<br>——_—_—_— Organos Especiales<br>‘del Organo Especial<br><!-- End of picture text -->

_Figura 4. Diagrama de CU-02_ 

19 

_Tabla 9. Especificación del Caso de Uso: CU-03 Digitalizar Geometría del Órgano Especial_ 

|**Identificador**|**CU-03**|
|---|---|
|**Nombre**|Digitalizar Geometría del Órgano Especial|
|**Propósito**|Dibujar sobre el mapa base el polígono del edificio del<br>órgano especial y los puntos de sus entradas, extintores y<br>servicios.|
|**Actores**|Administrador SIG.|
|**Precondiciones**|El Administrador SIG inició sesión y el órgano especial<br>está registrado(CU-02).|
|**Flujo Principal**|1. Desde el registro del órgano (CU-02), el actor elige<br>"Digitalizar en el mapa".<br>2. El sistema muestra el mapa base con las herramientas<br>de dibujo de polígono y punto.<br>3. El actor dibuja el contorno del edificio siguiendo la<br>imagen satelital.<br>4. El actor marca los puntos de entrada y, si corresponde,<br>los extintores y servicios cercanos, indicando su tipo.<br>5. El actor presiona "Guardar geometría".<br>6. El sistema valida que el polígono sea cerrado y válido y<br>que esté dentro del límite del campus.<br>7. El sistema guarda las geometrías en PostGIS (sistema<br>de referencia EPSG:4326) asociadas al órgano.<br>8. El sistema dibuja las nuevas geometrías en sus capas.<br>Punto de extensión: calcular superficie y clasificar<br>ambientes(CU-05).|
|**Postcondiciones**|El órgano especial tiene su polígono y sus puntos<br>georreferenciados.|
|**Flujo Alternativo (A)**|A1. Geometría inválida: si en el paso 6 el polígono se<br>cruza a sí mismo o queda fuera del campus, el sistema<br>resalta el error y pide corregirlo.<br>A2. Geometría existente: si en el paso 3 el órgano ya tiene<br>geometría, el sistema permite mover sus vértices en lugar<br>de dibujarla de nuevo.|





<!-- Start of picture text -->
— ___ (ee ccometia1-03 otradet gan <= Super‘2s calorystfiea<br>xgans tapeales estes Tspedal cetends <<<br>paar sc<br><!-- End of picture text -->

_Figura 5. Diagrama de CU-03_ 

20 

_Tabla 10. Especificación del Caso de Uso: CU-04 Editar Atributos del Órgano Especial_ 

|**Identificador**|**CU-04**|
|---|---|
|**Nombre**|Editar Atributos del Órgano Especial|
|**Propósito**|Actualizar la información alfanumérica del órgano especial<br>que se muestra en su ficha.|
|**Actores**|Administrador SIG.|
|**Precondiciones**|El Administrador SIG inició sesión y el órgano especial está<br>registrado(CU-02).|
|**Flujo Principal**|1. Desde la lista de órganos (CU-02), el actor elige "Editar<br>atributos".<br>2. El sistema muestra el formulario con responsable,<br>horario de atención, teléfono, correo, servicios que presta,<br>bloque o piso y fotografía.<br>3. El actor modifica los campos necesarios.<br>4. El actor presiona "Guardar".<br>5. El sistema valida el formato del teléfono, del correo y del<br>horario.<br>6. El sistema guarda los cambios y registra la fecha de<br>actualización.<br>7. La ficha pública del órgano muestra la nueva<br>información.|
|**Postcondiciones**|Los atributos del órgano especial quedan actualizados y<br>visiblespara los visitantes.|
|**Flujo Alternativo (A)**|A1. Formato inválido: si en el paso 5 un dato no tiene el<br>formato correcto, el sistema marca el campo y no guarda.<br>A2. Cancelar: en cualquier paso, el actor puede cancelar y<br>el sistema descarta los cambios.|





<!-- Start of picture text -->
— Grganos Especiales extend» del Organo Especial<br><!-- End of picture text -->

_Figura 6. Diagrama de CU-04_ 

21 

_Tabla 11. Especificación del Caso de Uso: CU-05 Calcular Superficie y Clasificar Ambientes_ 

|**Identificador**|**CU-05**|
|---|---|
|**Nombre**|Calcular SuperficieyClasificar Ambientes|
|**Propósito**|Calcular el área de los polígonos de los Órganos<br>Especiales y clasificar sus ambientes por tipo de uso y<br>tamaño.|
|**Actores**|Administrador SIG.|
|**Precondiciones**|El órgano especial tiene al menos un polígono digitalizado<br>(CU-03).|
|**Flujo Principal**|1. Después de guardar la geometría (CU-03), el actor elige<br>"Calcular superficie".<br>2. El sistema calcula el área de cada polígono en metros<br>cuadrados con PostGIS (función ST_Area sobre el tipo<br>geography).<br>3. El sistema muestra la superficie y propone una clase por<br>tamaño: pequeño (menos de 100 m²), mediano (100 a 500<br>m²) o grande (más de 500 m²).<br>4. El actor asigna o confirma el tipo de ambiente: oficina,<br>sala de atención, sala de cuidado infantil, estudio de<br>televisión u otro.<br>5. El actor presiona "Guardar".<br>6. El sistema guarda la superficie y la clasificación como<br>atributos del ambiente.|
|**Postcondiciones**|La superficie y la clasificación quedan registradas y se<br>usan en la leyendayen la tabla de infraestructura.|
|**Flujo Alternativo (A)**|A1. Sin geometría: si en el paso 1 el órgano no tiene<br>polígono, el sistema avisa y ofrece ir a digitalizarlo (CU-<br>03).<br>A2. Geometría modificada: si el polígono cambia después,<br>el sistema recalcula la superficie automáticamente.|



22 



<!-- Start of picture text -->
—_—_—_— Organos Especiales<br>Geometia<br>del Grgano << - - -- - - --- - ---( superciey Gasifcar<br><!-- End of picture text -->

_Figura 7. Diagrama de CU-05_ 

23 

_Tabla 12. Especificación del Caso de Uso: CU-06 Visualizar Mapa de Órganos Especiales_ 

|**Identificador**|**CU-06**|
|---|---|
|**Nombre**|Visualizar Mapa de Órganos Especiales|
|**Propósito**|Mostrar el plano digital de la Ciudad Universitaria con las<br>capas de los Órganos Especialesysu leyenda.|
|**Actores**|Visitante(Estudiante, Docente), Servicio de Mapa Base.|
|**Precondiciones**|El usuario tiene conexión a internet y abre la aplicación en<br>un navegador de computadora o celular.|
|**Flujo Principal**|1. El actor ingresa a la aplicación web.<br>2. El sistema solicita las teselas al Servicio de Mapa Base<br>y centra el mapa en la Ciudad Universitaria.<br>3. El sistema solicita a la API las capas en formato<br>GeoJSON: polígonos (edificios), líneas (senderos y vías<br>internas) y puntos (entradas, extintores y servicios).<br>4. El sistema dibuja cada capa con un color y un símbolo<br>según el tipo de órgano.<br>5. El sistema muestra la leyenda con Corte Electoral<br>Universitaria, Defensoría Universitaria, Guardería, Canal 11<br>y los elementos de seguridad.<br>6. El actor navega por el mapa con zoom y desplazamiento<br>y puede activar o desactivar capas.<br>Puntos de extensión: buscar (CU-07), consultar<br>información(CU-08) ytrazar ruta(CU-09).|
|**Postcondiciones**|El actor ve el plano con los Órganos Especiales<br>identificados.|
|**Flujo Alternativo (A)**|A1. Mapa base no disponible: si en el paso 2 no cargan las<br>teselas, el sistema muestra las capas propias sobre un<br>fondo neutro y avisa que el mapa base no está disponible.<br>A2. Error de la API: si en el paso 3 la API no responde, el<br>sistema muestra un mensaje con el botón "Reintentar".|



24 



<!-- Start of picture text -->
seniolanin tne L pe<br>/a<br>-<br>; extend»<br>| —<br><!-- End of picture text -->

_Figura 8. Diagrama de CU-06_ 

_Tabla 13. Especificación del Caso de Uso: CU-07 Buscar Órgano Especial_ 

|**Identificador**|**CU-07**|
|---|---|
|**Nombre**|Buscar Órgano Especial|
|**Propósito**|Localizar un órgano especial por su nombre o tipo y centrar<br>el mapa en su ubicación.|
|**Actores**|Visitante(Estudiante, Docente).|
|**Precondiciones**|El mapa de Órganos Especiales está visible(CU-06).|
|**Flujo Principal**|1. El actor escribe en el buscador el nombre del órgano,<br>por ejemplo "Defensoría".<br>2. El sistema muestra sugerencias mientras el actor<br>escribe.<br>3. El actor selecciona un resultado.<br>4. El sistema centra y acerca el mapa al órgano y resalta<br>su polígono.<br>5. El sistema muestra un resumen del órgano con la opción<br>de ver su ficha completa(CU-08).|
|**Postcondiciones**|El órgano especial buscado queda localizado y resaltado<br>en el mapa.|
|**Flujo Alternativo (A)**|A1. Sin resultados: si en el paso 2 no hay coincidencias, el<br>sistema muestra "No se encontraron resultados" y la lista<br>de los cuatro Órganos Especiales disponibles.<br>A2. Filtro por tipo: en el paso 1 el actor puede filtrar por tipo<br>de órgano en lugar de escribir.|



25 



<!-- Start of picture text -->
/<br>—_—__—— (de(cu-o6VisuaizarMapa) Grganos Especiales, ===Textands C07 BuscarEspecialGrgano<br><!-- End of picture text -->

_Figura 9. Diagrama de CU-07_ 

_Tabla 14. Especificación del Caso de Uso: CU-08 Consultar Información Alfanumérica_ 

|**Identificador**|**CU-08**|
|---|---|
|**Nombre**|Consultar Información Alfanumérica|
|**Propósito**|Mostrar la ficha con la información de un órgano especial<br>cuando el usuario lo selecciona en el mapa o apunta hacia<br>él con su celular(punto 21 delproyecto).|
|**Actores**|Visitante(Estudiante, Docente), GPS del Dispositivo Móvil.|
|**Precondiciones**|El mapa de Órganos Especiales está visible(CU-06).|
|**Flujo Principal**|1. El actor toca o hace clic sobre un órgano especial en el<br>mapa.<br>2. El sistema identifica el elemento seleccionado.<br>3. El sistema solicita a la API los atributos del órgano.<br>4. El sistema muestra la ficha: nombre, función,<br>responsable, horario de atención, teléfono, servicios,<br>superficie y fotografía.<br>5. El actor cierra la ficha o elige "Cómo llegar"(CU-09).|
|**Postcondiciones**|El actor conoce la información del órgano especial<br>seleccionado.|
|**Flujo Alternativo (A)**|A1. Apuntar con el celular: en el paso 1 el actor activa la<br>opción "¿Qué hay aquí?". El sistema obtiene la posición<br>del GPS y la orientación del dispositivo (brújula), busca el<br>órgano especial más cercano en esa dirección (funciones<br>ST_DWithin y ST_Azimuth) y continúa en el paso 4.<br>A2. Permiso de ubicación denegado: si en A1 el usuario no<br>permite el acceso al GPS, el sistema avisa y le pide<br>seleccionar el órgano en el mapa.|



26 



<!-- Start of picture text -->
_ \de Grganos Especiales, «extend» ‘Atfanumérica<br><!-- End of picture text -->

_Figura 10. Diagrama de CU-08_ 

27 

_Tabla 15. Especificación del Caso de Uso: CU-09 Trazar Ruta al Órgano Especial_ 

|**Identificador**|**CU-09**|
|---|---|
|**Nombre**|Trazar Ruta al Órgano Especial|
|**Propósito**|Calcular y mostrar el camino a pie desde un punto de inicio<br>hasta el órgano especial elegido, señalando los extintores<br>ycentros médicos cercanos(punto 22 delproyecto).|
|**Actores**|Visitante(Estudiante, Docente), GPS del Dispositivo Móvil.|
|**Precondiciones**|El mapa está visible (CU-06) y la red de senderos internos<br>está cargada en la base de datos(CU-11).|
|**Flujo Principal**|1. Desde la ficha del órgano (CU-08) o desde el mapa, el<br>actor elige "Cómo llegar".<br>2. El sistema ofrece como punto de inicio la ubicación<br>actual (GPS) o un punto elegido en el mapa, por ejemplo<br>una entrada del campus.<br>3. El actor confirma el punto de inicio.<br>4. El sistema envía el origen y el destino a la API.<br>5. La API ubica los nodos más cercanos de la red de<br>senderos y calcula la ruta más corta con pgRouting<br>(algoritmo de Dijkstra).<br>6. La API busca los extintores y centros médicos que están<br>a menos de 30 m de la ruta (función ST_DWithin).<br>7. El sistema dibuja la ruta, muestra la distancia y el tiempo<br>estimado a pie y marca los extintores y centros médicos<br>del trayecto.|
|**Postcondiciones**|El actor ve la ruta hasta el órgano especial y los elementos<br>de seguridad a lo largo del camino.|
|**Flujo Alternativo (A)**|A1. Inicio fuera del campus: si en el paso 3 el punto está<br>fuera de la Ciudad Universitaria, el sistema traza la ruta<br>desde la entrada más cercana.<br>A2. Sin conexión en la red: si en el paso 5 no existe un<br>camino entre los nodos, el sistema avisa al actor.<br>A3. GPS no disponible: si en el paso 2 no se obtiene la<br>ubicación, el sistema pide elegir el punto de inicio en el<br>mapa.|



28 



<!-- Start of picture text -->
we Diagrama de C009<br>servicio de Mapa Base (PS del Dispostvo Mv<br>(eve Visualzar Mapa)= 00.09 Trazar Ruta<br>le Grganos Espediales centends rgano especial<br>vistante<br><!-- End of picture text -->

_Figura 11. Diagrama de CU-09_ 

_Tabla 16. Especificación del Caso de Uso: CU-10 Generar Tabla de Infraestructura_ 

|**Identificador**|**CU-10**|
|---|---|
|**Nombre**|Generar Tabla de Infraestructura<br>|
|**Propósito**|Generar la tabla de infraestructura de los Órganos<br>Especiales con sus datos principales y superficies, como<br>parte delproducto final delproyecto.|
|**Actores**|Administrador SIG.|
|**Precondiciones**|El Administrador SIG inició sesión y existen Órganos<br>Especiales registrados con su superficie calculada (CU-<br>05).|
|**Flujo Principal**|1. El actor elige "Tabla de infraestructura" en el panel de<br>administración.<br>2. El sistema consulta los órganos con su tipo, ubicación<br>(bloque), responsable, horario, superficie y clasificación.<br>3. El sistema muestra la tabla ordenada por tipo de órgano,<br>con la superficie total al final.<br>4. El actor filtra u ordena la tabla si lo necesita.<br>5. El actor elige "Exportar" en formato PDF o Excel.<br>6. El sistemagenera el archivoylo descarga.|
|**Postcondiciones**|La tabla de infraestructura queda generada y, si se pidió,<br>exportada.|
|**Flujo Alternativo (A)**|A1. Datos incompletos: si en el paso 2 a un órgano le falta<br>algún dato, el sistema muestra "sin dato" en esa celda.<br>A2. Sin registros: si no hay órganos registrados, el sistema<br>muestra un avisoynogenera la tabla.|



29 



<!-- Start of picture text -->
uc Diagrama de CU-10<br>CU-10 Generar Tabla<br>de Infraestructura<br>Administrador SIG<br><!-- End of picture text -->

_Figura 12. Diagrama de CU-10_ 

30 

_Tabla 17. Especificación del Caso de Uso: CU-11 Gestionar Red de Senderos y Puntos de Seguridad_ 

|**Identificador**|**CU-11**|
|---|---|
|**Nombre**|Gestionar Red de SenderosyPuntos de Seguridad|
|**Propósito**|Dibujar y mantener los senderos y vías internas del<br>campus, sobre los que se calculan las rutas, y registrar los<br>extintores y centros médicos generales del campus que no<br>pertenecen a un órgano especial(punto 22 delproyecto).|
|**Actores**|Administrador SIG.|
|**Precondiciones**|El Administrador SIG inició sesión(CU-01).|
|**Flujo Principal**|1. El actor elige "Red de senderos y seguridad" en el panel<br>de administración.<br>2. El sistema muestra el mapa con los senderos<br>coloreados por tipo de vía, los extintores y centros médicos<br>del campus, y las herramientas de dibujo de líneas y<br>puntos.<br>3. El actor dibuja un sendero nuevo o mueve los vértices<br>de uno existente, e indica su nombre y tipo de vía<br>(peatonal, vehicular, escalera o rampa).<br>4. El actor marca un extintor o un centro médico y escribe<br>su nombre o referencia.<br>5. El actor presiona "Guardar cambios".<br>6. El sistema valida que las geometrías estén dentro del<br>campus y que cada sendero toque la red en sus extremos.<br>7. El sistema guarda los cambios en PostGIS y calcula<br>automáticamente la longitud de cada sendero.<br>8. El sistema reconstruye la topología de la red con<br>pgRouting para que las rutas (CU-09) usen los cambios.<br>9. El sistema actualiza las capas del mapa.|
|**Postcondiciones**|La red de senderos y los puntos de seguridad quedan<br>actualizados,ylas rutas nuevas se calculan sobre ellos.|
|**Flujo Alternativo (A)**|A1. Sendero aislado: si en el paso 6 un extremo del<br>sendero está a más de 1 m de la red, el sistema lo resalta<br>y avisa que no podrá usarse en las rutas; el actor lo corrige<br>o lo guarda así.<br>A2. Eliminar: en el paso 3 o 4 el actor selecciona un<br>sendero o un punto y elige "Eliminar"; el sistema pide<br>confirmación, lo borra y continúa en el paso 8.<br>A3. Fuera del campus: si en el paso 6 una geometría<br>queda fuera de la Ciudad Universitaria, el sistema la<br>rechazayvuelve alpaso 3.|



31 



<!-- Start of picture text -->
uc Diagrama de CU-11<br>‘CU-11 Gestionar Red<br>de Senderos y Puntos<br>de Seguridad<br>Administrador SIG<br><!-- End of picture text -->

_Figura 13. Diagrama de CU-11_ 

## **_2.1.5 Prototipos de Interfaz de Usuario_** 

Los prototipos de interfaz muestran cómo se ve el sistema en cada caso de uso antes de construirlo. Sirven para validar con los usuarios la distribución de la pantalla, la información que se muestra y el recorrido entre pantallas. Se diseñaron dos tipos de pantallas: de escritorio para la consulta general y la administración, y de celular para el Visitante que recorre el campus, ya que los puntos 21 y 22 del proyecto se usan desde el teléfono. 

Los datos que aparecen en los prototipos (superficies, horarios, bloques) son de ejemplo, y el mapa del campus es una representación esquemática. Los valores reales se obtendrán al digitalizar los Órganos Especiales y cargar su información. 

_Tabla 18. Relación entre prototipos y casos de uso_ 

|**Prototipo **|**Pantalla**|**Casos de uso**|
|---|---|---|
|**P-01**|Mapaprincipal con capasyleyenda|CU-06|
|**P-02**|Búsqueda y ficha del órgano especial<br>(celular)|CU-07, CU-08|
|**P-03**|Ruta al órgano especial(celular)|CU-09|
|**P-04**|Inicio de sesión del Administrador SIG|CU-01|
|**P-05**|Panel de administración y digitalización|CU-02, CU-03, CU-04,<br>CU-05|
|**P-06**|Tabla de infraestructura|CU-10|



**P-01 Mapa principal.** Es la pantalla de entrada del sistema. Muestra el plano de la Ciudad Universitaria con los cuatro Órganos Especiales coloreados por tipo, los senderos y vías internas, las entradas, los extintores y los centros médicos. El panel 

32 

izquierdo lista los órganos y permite activar o desactivar cada capa, y la leyenda identifica cada símbolo. 



<!-- Start of picture text -->
0S aS CI<br>Mj<br>ORGANOS ESPECIALES + Evade norte Leyenda<br>ey Corte Electoral Universitaria = WW core tector<br>© caterer © conat<br>ew Guardia rn e Sender/ ia interna<br>n ened<br>oolrat 1 , © einer<br>@® eM Universitatcien © CorromesicoGi<br>B cacios potgores<br>BB Eotradas (unto) O n<br>@@ centioeexiores méccosputes) puntos)<br>1D imagen ste e<br>A °<br>— A ira princi<br><!-- End of picture text -->

_Figura 14. Prototipo P-01: Mapa principal de Órganos Especiales_ 

**P-02 Búsqueda y ficha del órgano especial.** En el celular, el Visitante escribe el nombre del órgano y el sistema lo resalta en el mapa. Al seleccionarlo se abre la 

33 

ficha con su información alfanumérica. El botón "¿Qué hay aquí?" activa el modo de apuntar con el celular (punto 21) y "Cómo llegar" inicia el cálculo de la ruta. 



<!-- Start of picture text -->
941 ma<br>Q Defensoria<br>@ Defensoria Universitaria<br>9<br>So) e UniversitariaDefensoria<br>oi,<br>Organo Especial<br>Defensoria Universitaria<br>Recibecomunidady atiendeuniversitara.reclamosy consultas sobre los derechos de la<br>2 Responsable: (nombre del responsable)<br>© Horario: Lun-Vie 08:00-12:00 / 14:30-18:30<br>Teléfono: (numero de contacto)<br>© Servicios: reclamos, denuncias, orientacién<br>Superficie: 312 m? -Mediano- Oficina<br>Fotografia del edificio<br>© Como llegar B 2Qué hay aqui?<br><!-- End of picture text -->

_Figura 15. Prototipo P-02: Búsqueda y ficha del órgano especial en el celular_ 

**P-03 Ruta al órgano especial.** Muestra el camino más corto desde la ubicación del usuario hasta el órgano elegido por la red de senderos, con la distancia, el tiempo 

34 

a pie y las indicaciones. Además resalta los extintores y centros médicos que están en el trayecto o cerca de él (punto 22). 



<!-- Start of picture text -->
9:41 me<br>@ Miubicacién (GPS) - Entrada norte<br>@ Corte Electoral Universitaria<br>.<br>.<br>.<br>Corte .<br>Electoral 3.<br>Soon oe<br>1:<br>1 [ 1<br>230 M_ 3 MIM spicata mis corta<br>@ 1 extintor en el trayecto<br>@ 1 centro médico a 30 m de la ruta<br>1. Avance 85 m por la via principal hacia el sur.<br>2. Gire a la derecha en el sendero transversal (145 m).<br>3. La entrada de la Corte Electoral est a su derecha<br><!-- End of picture text -->

_Figura 16. Prototipo P-03: Ruta con extintores y centros médicos_ 

35 

**P-04 Inicio de sesión.** Formulario de acceso para el Administrador SIG. Muestra el mensaje del flujo alternativo cuando las credenciales son incorrectas. 



<!-- Start of picture text -->
© eps de nfracstructura UAGRM<br>-—_<br>Sahel<br>. .<br>— —<br>sximinsig@uagrmedubo Ea<br>¥<br>.<br>— ,<br><!-- End of picture text -->

_Figura 17. Prototipo P-04: Inicio de sesión del Administrador SIG_ 

**P-05 Panel de administración.** Reúne la gestión de los Órganos Especiales. A la izquierda está la lista de órganos con su estado; al centro, el mapa con las 

36 

herramientas de digitalización (polígono, punto y edición de vértices); a la derecha, el formulario de atributos con la superficie calculada y la clasificación del ambiente. 



<!-- Start of picture text -->
Canal 11 e| 07:30-18:00 (nimero)<br>— ° EI<br>e a<br>420m? — Mediano<br>| | by<br><!-- End of picture text -->

_Figura 18. Prototipo P-05: Panel de administración y digitalización_ 

**P-06 Tabla de infraestructura.** Presenta los Órganos Especiales con su tipo de ambiente, bloque, responsable, horario, superficie y clasificación, con la superficie 

37 

total y opciones para exportar a PDF o Excel. Es parte del producto final del proyecto. 



<!-- Start of picture text -->
© Papede Aaminisracon sic<br>Tabla de Infraestructura - Organos Especiales 1 Exportar Exel<br>4 1562 m? 6 6<br>f01 Cote lector! Universitaria ofa oqueA (responsable) 0800-1600 180 Medino|<br>(£02 ——_DeensoriaUnivestra Salad stein Bloqie® responsable) —o-1830 312 Mediano<br>fot carat Esti de tevin Bogie (sponsbl)——sg0-2200 650. Grade<br><!-- End of picture text -->

_Figura 19. Prototipo P-06: Tabla de infraestructura de los Órganos Especiales_ 

## **2.2 Análisis Arquitectónico y Diseño del Sistema** 

## **_2.2.1 Análisis de Arquitectura_** 

## **_2.2.1.1 Identificar paquetes_** 

La arquitectura del módulo de Órganos Especiales se divide en cuatro paquetes de análisis. Cada paquete agrupa las realizaciones de los casos de uso que resuelven un área del problema. Una realización de caso de uso (RCU) es la colaboración de clases de análisis que lleva a cabo un caso de uso, y se relaciona con él mediante una dependencia «trace». La división sigue los módulos lógicos definidos en la captura de requisitos, de modo que cada paquete tenga alta cohesión interna y pocas dependencias con los demás. 

## **PAQUETE DE SEGURIDAD** 

Encapsula el control de acceso al módulo de administración: la validación de credenciales del Administrador SIG y la emisión del token de sesión que protege las operaciones de edición. 

38 



<!-- Start of picture text -->
pkg Paquete de Seguridad<br>Paquete de Seguridad<br><!-- End of picture text -->

_Figura 20. Paquete de Seguridad_ 

Casos de uso asociados: 

- CU-01: Iniciar Sesión. 

## **PAQUETE DE GESTIÓN DE ÓRGANOS ESPECIALES** 

Responsable de la administración de los Órganos Especiales y de su información geográfica: el registro de cada órgano, la digitalización de sus polígonos y puntos, la edición de sus atributos alfanuméricos y el cálculo de superficies con la clasificación de ambientes. 



<!-- Start of picture text -->
pkg Paquete de Gestion de Organos Especiales<br>Paquete de Gestion de Organos Especiale}<br>£22 + RCU-02 Gestionar Organos Especiales<br><22 + RCU-03 Digitalizar Geometria del Organo Especial<br><2? + RCU-04 Editar Atributos del Organo Especial<br><[d +RCU-05 Calcular Superficie y Clasificar Ambientes<br><!-- End of picture text -->

_Figura 21. Paquete de Gestión de Órganos Especiales_ 

Casos de uso asociados: 

- CU-02: Gestionar Órganos Especiales. 

- CU-03: Digitalizar Geometría del Órgano Especial. 

- CU-04: Editar Atributos del Órgano Especial. 

39 

- CU-05: Calcular Superficie y Clasificar Ambientes. 

## **PAQUETE DE CONSULTA CARTOGRÁFICA** 

Es el núcleo del sistema para los visitantes. Publica el plano digital con sus capas y su leyenda, permite buscar un órgano especial y muestra su ficha de información cuando el usuario lo selecciona o apunta hacia él con el celular. 



<!-- Start of picture text -->
pkg Paquete de Consulta Cartografica<br>Paquete de Consulta Cartografi<br>‘22 +RCU-06 Visualizar Mapa de Organos Especiales<br>£22 + RCU-07 Buscar Organo Especial<br><2 +RCU-08 Consultar Informacién Alfanumérica<br><!-- End of picture text -->

_Figura 22. Paquete de Consulta Cartográfica_ 

Casos de uso asociados: 

- CU-06: Visualizar Mapa de Órganos Especiales. 

- CU-07: Buscar Órgano Especial. 

- CU-08: Consultar Información Alfanumérica. 

## **PAQUETE DE RUTAS Y REPORTES** 

Agrupa los servicios que se construyen sobre la información ya publicada: el cálculo de la ruta más corta sobre la red de senderos, con los extintores y centros médicos del trayecto, y la generación de la tabla de infraestructura. 

40 



<!-- Start of picture text -->
pkg Paquete de Rutas y Reportes<br>Paquete de Rutas y Reporte<br><22 +RCU-09 Trazar Ruta al Organo Especial<br><]2 +RCU-10 Generar Tabla de Infraestructura<br><!-- End of picture text -->

_Figura 23. Paquete de Rutas y Reportes_ 

Casos de uso asociados: 

- CU-09: Trazar Ruta al Órgano Especial. 

- CU-10: Generar Tabla de Infraestructura. 

## **_2.2.1.2 Relacionar paquete y caso de uso_** 

En los siguientes diagramas se relaciona cada caso de uso con su realización de análisis mediante una dependencia «trace», y se muestra el paquete que contiene esas realizaciones. Así se puede seguir cada requisito desde el modelo de casos de uso hasta el modelo de análisis. 

## **PAQUETE DE SEGURIDAD** 



<!-- Start of picture text -->
g---------------( ek £25 + RCU-O inka Sesén<br>eracee \ mo<br>Sen ne<br><!-- End of picture text -->

_Figura 24. Relación de Paquete 1: Seguridad_ 

41 

## **PAQUETE DE GESTIÓN DE ÓRGANOS ESPECIALES** 



<!-- Start of picture text -->
a Paquete de Gestion de Organos Esped<br>Organcecu0rcestionar Eapecaiaa |=!traces \, ncv-02ealization» Gestionar / [77><2 ++ RCU-03 RCU-02 Gestionar Digitaizar GeometriaOrganos Especiales del Organo Especial<br>‘Grange Espessiot 22 +RCU-04 Editar Atrbutos del Grgano Especial<br>22 + RCU-05 Calcular Superfice y lasficar Amblentes,<br>(CU-03 Digitalizar a ause case aN<br>Geometria delGrgano}<< === i teakzation» \<br>Especial eacer ~~~~f R03 Detain i]<br>\ eames ed Gro Epil<br>fe.o4‘el gan eatx  aoutEspecial coe. jaar------fFC mountealzation»=x.,)<br>\ dd Organ Espa 7<br>€U-05 Caleular “ ause case aN<br>Superficiey Gasificar j= d realization» y<br>‘ambientes Gags 77~~~-{ revasclatersipatde<br>\ yal Anbientes /<br><!-- End of picture text -->

_Figura 25. Relación de Paquete 2: Gestión de Órganos Especiales_ 

## **PAQUETE DE CONSULTA CARTOGRÁFICA** 



<!-- Start of picture text -->
—<br>ramoscr eo “Rear ~~~ ~~!f nav.osvaidiceaka nepade », [7T>£22 encu.07+ RCU-06 VisualizaraucarGrgano MapaEspecial de Organos Especiales<br>\ Grganos pedals é £22 + RCU-08 Consultar informacién Alfanumérica<br>(vorsuscarérgano\ eames<br>Especial traces \ newor buscar!<br>een”<br>(00-08 Consultar a use case YS,<br>Informacion <--- d tealization» y<br>‘Afanumérica ‘aac 77777 -t Rav-08 Conitar i}<br>omen Atanumiica<br><!-- End of picture text -->

_Figura 26. Relación de Paquete 3: Consulta Cartográfica_ 

42 

## **PAQUETE DE RUTAS Y REPORTES** 



<!-- Start of picture text -->
Wc Relaion de Paquete@<br>- _<br>cyapremcmat a | 2 Reus rarer at al Organo pec<br>a Ges 77 ~{ naa tarmitad <2 + RCU-10 Generar Tabla de inraestructura<br>\ © Grgan pedal i<br>(CU-10aie Generar Tabla <--n acer 777-1/——teakrstionnva paso Geerbee tablade \<br>\ tohromtiacl i<br><!-- End of picture text -->

_Figura 27. Relación de Paquete 4: Rutas y Reportes_ 

## **_2.2.1.3 Vista de paquetes_** 

La vista de paquetes muestra las dependencias entre los cuatro paquetes de análisis: 

- **Gestión de Órganos Especiales → Seguridad:** todas las operaciones de edición requieren una sesión válida del Administrador SIG. 

- **Consulta Cartográfica → Gestión de Órganos Especiales:** el mapa público muestra los órganos, geometrías y atributos que se registran en el paquete de gestión. 

- **Rutas y Reportes → Consulta Cartográfica:** la ruta se solicita desde el mapa o desde la ficha del órgano y se dibuja sobre el mismo plano. 

- **Rutas y Reportes → Seguridad:** la tabla de infraestructura es una función del Administrador SIG y requiere sesión. 

El paquete de Seguridad no depende de ningún otro, por lo que puede construirse y probarse primero. 

43 



<!-- Start of picture text -->
‘kg Vista dePaquetes<br>Paquete<br>de Gestion de Organs Especk Paquetede Consulta Cartogr<br>[+ ROU-02 GestionarGrganosEspeciles [2 + RCU-06 visualzar Mapa de Organos Especiaes|<br><2 + ROU.03 Digtalzar Geometia del Grgano Especial <2 + Rcw.07 auscar Grgano Especial<br>S22 + RcU-08 Edtaratibutos del Grgano Especial <2 + Rcw-08 consular informacién Afanumérca<br><2e + ROU.OScalelar<br>Suparicie yCasficar Ambiente ie<br>Paquete de Seguridad Paquetede Rutas y Reporte<br>[5 © ROUOL Inia Sesién [5 © ROU09 Trazar Ruta al Grgano Especial<br>2 + RCU-I0 Generar Tabla de infaestuctura<br><!-- End of picture text -->

_Figura 28. Vista de Paquetes_ 

## **_2.2.2 Analizar Casos_** 

En el análisis de cada caso de uso se identifican las clases de análisis que lo realizan, según el patrón BCE (Boundary, Control, Entity): 

- **Interfaz (boundary):** modela la interacción entre el sistema y sus actores, como las pantallas del mapa, los formularios o el acceso al GPS del celular. Su nombre empieza con "IU". 

- **Control (control):** coordina la lógica del caso de uso, es decir, valida, calcula y decide qué entidades consultar. Su nombre empieza con "Ctrl". 

- **Entidad (entity):** representa la información persistente del dominio: Usuario, OrganoEspecial, Ambiente, PuntoInteres, Sendero y Ruta. 

La interacción entre estos objetos se muestra con diagramas de comunicación. Cada enlace lleva los mensajes numerados en el orden en que ocurren y una flecha que indica su dirección. 

## **CU-01: Iniciar Sesión** 

El Administrador SIG ingresa sus credenciales en la interfaz de inicio de sesión. El controlador de autenticación busca al usuario por su correo y verifica la contraseña, y devuelve el token de sesión con el que se habilita el panel de administración. 

44 



_Figura 29. Diagrama de Comunicación CU-01_ 

## **CU-02: Gestionar Órganos Especiales** 

La interfaz de gestión solicita al controlador la lista de órganos. Al guardar un registro, el controlador valida que el nombre no esté repetido antes de guardar la entidad OrganoEspecial, y luego se actualizan la lista y la capa del mapa. 



_Figura 30. Diagrama de Comunicación CU-02_ 

## **CU-03: Digitalizar Geometría del Órgano Especial** 

El Administrador SIG dibuja el polígono del edificio y marca sus puntos en el editor de mapa. El controlador de digitalización ubica el órgano, valida la topología del polígono y guarda la geometría en la entidad Ambiente y los puntos (entradas, extintores y servicios) en la entidad PuntoInteres. 

45 



<!-- Start of picture text -->
eo @& ©<br><!-- End of picture text -->

_Figura 31. Diagrama de Comunicación CU-03_ 

## **CU-04: Editar Atributos del Órgano Especial** 

El formulario de atributos obtiene los datos actuales del órgano a través del controlador. Al guardar, el controlador valida los formatos (teléfono, correo y horario) y actualiza la entidad OrganoEspecial con la fecha de modificación. 



_Figura 32. Diagrama de Comunicación CU-04_ 

## **CU-05: Calcular Superficie y Clasificar Ambientes** 

El controlador de superficie obtiene los polígonos del órgano y calcula su área en la entidad Ambiente. Después propone una clasificación por tamaño en el formulario, y cuando el Administrador SIG confirma el tipo de ambiente, guarda la superficie y la clasificación. 

46 



_Figura 33. Diagrama de Comunicación CU-05_ 

## **CU-06: Visualizar Mapa de Órganos Especiales** 

Al abrir la aplicación, la interfaz del mapa pide las teselas al Servicio de Mapa Base y solicita las capas al controlador del mapa. El controlador obtiene de cada entidad su capa en formato GeoJSON: los órganos activos, los polígonos de los ambientes, las líneas de los senderos y los puntos de interés. Con esos datos la interfaz dibuja el plano con su leyenda. 



<!-- Start of picture text -->
eo gv @ ©)<br><!-- End of picture text -->

_Figura 34. Diagrama de Comunicación CU-06_ 

## **CU-07: Buscar Órgano Especial** 

El Visitante escribe en el buscador y el controlador de búsqueda consulta los órganos por nombre o tipo para devolver sugerencias. Al elegir un resultado, el buscador le pide a la interfaz del mapa que centre la vista y resalte la geometría del órgano. 

47 



<!-- Start of picture text -->
o-—¢<br>+ 6<br><!-- End of picture text -->

_Figura 35. Diagrama de Comunicación CU-07_ 

## **CU-08: Consultar Información Alfanumérica** 

El Visitante selecciona un órgano en el mapa. En el modo "apuntar con el celular", la interfaz obtiene antes la posición y el rumbo del GPS del dispositivo, y el controlador busca el órgano más cercano en esa dirección. Después el controlador reúne la ficha del órgano y su superficie y las muestra en la interfaz de la ficha. 



<!-- Start of picture text -->
.<br>/<br>SZ 4<br><!-- End of picture text -->

_Figura 36. Diagrama de Comunicación CU-08_ 

## **CU-09: Trazar Ruta al Órgano Especial** 

La interfaz de rutas obtiene la posición actual del GPS y envía el origen y el destino al controlador de rutas. Este ubica los nodos más cercanos en la red de senderos, calcula la ruta más corta y busca los extintores y centros médicos a menos de 30 m del trayecto. Con todo ello crea la entidad Ruta, que la interfaz dibuja con sus indicaciones. 

48 



<!-- Start of picture text -->
i—__9@-—-__@<br>ao QG@ 9g<br><!-- End of picture text -->

_Figura 37. Diagrama de Comunicación CU-09_ 

## **CU-10: Generar Tabla de Infraestructura** 

La interfaz de la tabla solicita al controlador de reportes los datos de los órganos y las superficies y clasificaciones de sus ambientes, y muestra las filas con la superficie total. Cuando el Administrador SIG pide exportar, el controlador genera el archivo en el formato elegido y lo entrega a la interfaz para su descarga. 



<!-- Start of picture text -->
i —=—_Q=_@<br>ow $<br><!-- End of picture text -->

_Figura 38. Diagrama de Comunicación CU-10_ 

## **_2.2.3 Analizar una clase_** 

En esta actividad se definen las responsabilidades de cada clase de análisis que participa en las realizaciones de los casos de uso. Las responsabilidades se obtienen así: 

49 

- **Operaciones:** cada mensaje que una clase recibe en los diagramas de comunicación se convierte en una operación pública de esa clase. Como una misma clase participa en varios casos de uso, reúne todas las operaciones que recibe en ellos. 

- **Atributos:** las clases entidad llevan los atributos de la información que guardan. Las geometrías se modelan con los tipos espaciales de PostGIS: Point, LineString y Polygon. 

- **Asociaciones:** cada par de clases que intercambia mensajes queda unido por una asociación. Entre las entidades se agregan además las relaciones del dominio con su multiplicidad: un Órgano Especial tiene uno o más ambientes y cero o más puntos de interés, y una ruta recorre uno o más senderos y pasa cerca de cero o más puntos de seguridad. 

## **CU-01: Iniciar Sesión** 

La interfaz IUInicioSesion recibe las credenciales y devuelve el token. CtrlAutenticacion se encarga de autenticar, y la entidad Usuario busca por correo y verifica la contraseña guardada como hash. 



<!-- Start of picture text -->
‘lass Diagramade Cases CU-01<br>boundary» control»<br>|Winiciosesion ctriAutenticacion<br>+ devolverToken(w) + autenticar(correo, contrasefa)<br>4+ ingresarCredenciales(coreo, contrasefa)<br>AdministradorSIG<br>entity<br>Usuario<br>‘activo: boolean<br>contrasenaHash: string<br>correo: string<br>= usuario: nt<br>nombre: string<br>ral: string<br>+ buscarPorCorreo(correo)<br>+ verfcarContrasena(contrasefa)<br><!-- End of picture text -->

_Figura 39. Diagrama de Clases CU-01_ 

## **CU-02: Gestionar Órganos Especiales** 

CtrlGestionOrganos lista y guarda los órganos. La entidad OrganoEspecial concentra los datos del órgano y valida que su nombre sea único. 

50 



<!-- Start of picture text -->
«boundary» «control»<br>1UGestionOrganos: (CtriGestionOrganos<br>+ abrirOrganosEspeciales() + guardarOrgano(datosOrgano)<br>+ buscaridOrgano)<br>+ guardar()<br>+ obtener(idOrgano)<br>+ obtenerTodos()<br><!-- End of picture text -->

_Figura 40. Diagrama de Clases CU-02_ 

## **CU-03: Digitalizar Geometría del Órgano Especial** 

IUEditorMapa permite dibujar el polígono y marcar los puntos. CtrlDigitalizacion guarda la geometría: Ambiente valida la topología del polígono y PuntoInteres guarda las entradas, los extintores y los servicios del órgano. 

51 



<!-- Start of picture text -->
—<br>=<br>+ dibyjarPoligono|vertices)<br>who<br>2<br>asteacon:forseesng eae 2 baat<br>descipcion: sting ‘Punto: int<br>poanese au<br>ora: sing<br><] + uardaripunts)<br>+ taartoptpotgon) 7a<br>“+ buscarMasCercano(posicion,rumbo)<br><!-- End of picture text -->

_Figura 41. Diagrama de Clases CU-03_ 

## **CU-04: Editar Atributos del Órgano Especial** 

IUFormularioAtributos muestra y edita los datos del órgano. CtrlAtributos los obtiene y los actualiza en OrganoEspecial después de validar sus formatos. 

52 



<!-- Start of picture text -->
+ calcularSuperficie() + actualizarAtributos(idOrgano,datos)<br>+ confirmarTipoAmbiente(tipo) + obtenerAtributosidOrgano)<br>Administrador SIG ++ proponerClasificacion(area)guardar(datos)<br>+ guardar()<br>+ obtener(idOrgano)<br>+ obtenerActivos()<br>+ obtenerDatos()<br>+ obtenerFicha(idOrgano)<br>+ obtenerTodos()<br>+ validarFormatos(datos)<br><!-- End of picture text -->

_Figura 42. Diagrama de Clases CU-04_ 

## **CU-05: Calcular Superficie y Clasificar Ambientes** 

CtrlSuperficie obtiene los polígonos y pide a Ambiente que calcule su área. Con ese valor propone una clasificación en el formulario y guarda la superficie y el tipo de ambiente confirmados. 

53 



<!-- Start of picture text -->
+ guardar(datos)<br>+ actualizar(superficie, clasificacion)<br>+ calcularArea()<br>+ guardar(poligono)<br>+ obtenerSuperficie(idOrgano)<br>+ obtenerSuperficiesyClasificacion()<br><!-- End of picture text -->

_Figura 43. Diagrama de Clases CU-05_ 

## **CU-06: Visualizar Mapa de Órganos Especiales** 

IUMapa se comunica con el Servicio de Mapa Base para las teselas. CtrlMapa reúne las cuatro capas GeoJSON: órganos activos, polígonos de ambientes, líneas de senderos y puntos de interés. 

54 



<!-- Start of picture text -->
seule<br>ast<br>ee<br>.;=<br>a = = =<br>= =a =a =<br>Fae. a a a,<br>a ene a rere)<br>> Sica aaa<br>=<br>a<br>;<br>er<br>gamed<br>7<br>Beem<br>; ones<br><!-- End of picture text -->

_Figura 44. Diagrama de Clases CU-06_ 

## **CU-07: Buscar Órgano Especial** 

IUBuscador recibe el texto y muestra las sugerencias. CtrlBusqueda consulta OrganoEspecial por nombre o tipo, y el buscador le pide a IUMapa que centre y resalte el resultado elegido. 

55 



<!-- Start of picture text -->
+ escribirTexto(texto) + buscar(texto)<br>+ seleccionarResultado(idorgano)<br>Visitante «boundary»<br>+ seleccionarOrgano(punto)<br>+ actualizar(datos, fecha)<br>+ buscar(idOrgano)<br>+ buscarPorNombreOTipo(texto)<br>+ obtener(idOrgano)<br>+ obtenerActivost)<br>+ obtenerDatos()<br>+ obtenerTodos()<br>+ validarNombreUnico(nombre)<br><!-- End of picture text -->

_Figura 45. Diagrama de Clases CU-07_ 

## **CU-08: Consultar Información Alfanumérica** 

IUMapa obtiene la selección del usuario o la posición y el rumbo del GPS. CtrlConsultaInfo arma la ficha con los datos de OrganoEspecial y la superficie de sus ambientes, y la muestra en IUFichaOrgano. 

56 



<!-- Start of picture text -->
+ devolverCapas(geojson)<br>+ seleccionarOrgano(punto)<br>2 comes sting geomet: Pigon<br>Pores: stg<br>{dorganet int + actualizar(superficie, clasificacion)<br>tees + calularAreal)<br>sesporsabie:sone orn)aay 1-") +4, guardar(poligono)obtenerPoligonos(idorgano)<br>peor * + obtenerPoligonosGeolSON()<br>ets + obtenerSuperficie(idOrgano)<br>+ obtenerSuperficiesyClasificacion()<br>+ guardar()<br><!-- End of picture text -->

_Figura 46. Diagrama de Clases CU-08_ 

## **CU-09: Trazar Ruta al Órgano Especial** 

CtrlRutas calcula la ruta. Sendero aporta el nodo más cercano y la ruta más corta sobre la red, y PuntoInteres aporta los puntos de seguridad cercanos. Con estos datos se crea la entidad Ruta, que IURuta muestra al visitante. 

57 



<!-- Start of picture text -->
=<br>+ devolverRuta(ruta) ator<br>A<br>S<br>Parte<br>2 setanch decma orgs<br>bomenpesmi x7] prego: unotere ° 0]. tye:<br>fates! = _tempoMin: int ==) ‘+‘guardar(puntos)buscarSeguridadCercana(ruta,radioM)<br><!-- End of picture text -->

_Figura 47. Diagrama de Clases CU-09_ 

## **CU-10: Generar Tabla de Infraestructura** 

CtrlReportes genera las filas de la tabla con los datos de OrganoEspecial y las superficies y clasificaciones de Ambiente. También exporta el archivo que IUTablaInfraestructura entrega para su descarga. 

58 



<!-- Start of picture text -->
urbiiaestuctra cuneate<br>+ abrirTabla() + exportar{formato)<br>+ entregarArchivolarchivo) + generarTablaffittros)<br>‘Administrador SIG ++ tottermostrarFilas(filas,total)<br>ovgantcerespe sticee<br>=«Sempercastingng =flamergeomet: tenn<br>~fehantuntac:tng te pe:~_ntmbant e :gal<br>«responsable: string Zi] svardar(poigono)<br>o + obtenerPoligonos(id0rgano)<br>- telefono: string 1 + obtenerPoligonosGeolSON{)<br>ee + sbtenesoperetdorgeo)<br>+ obtenerSuperficiesYClasificacion()<br>++ actualizar(datos,bicecrgoe fecha) + _ validarTopologia(poligono)<br>+ buscarMasCercano(posicion, rumbo)<br>+ buscarPorNombreOTipo(texto)<br>+ gaa<br>+ obtener(idrgano)<br>+ obtenerActivos()<br>+ sbtereroston<br>+ obtenerFicha{idOrgano)<br>+ obtenerTodos()<br>+ saiaomatodéton<br>+ validarNombreUnico(nombre)<br><!-- End of picture text -->

_Figura 48. Diagrama de Clases CU-10_ 

## **_2.2.4 Análisis de Paquetes_** 

Cada clase de análisis se asigna al paquete de análisis donde se usa: 

- Las interfaces y los controladores van al paquete del módulo de sus casos de uso. 

- Las entidades se reúnen en un paquete aparte, el Paquete de Entidades del Dominio, porque las comparten todos los módulos. 

Así cada paquete contiene sus realizaciones de casos de uso (RCU) junto con las clases que las llevan a cabo, y las dependencias entre paquetes muestran qué módulo usa servicios de otro. 

59 

_Tabla 19. Asignación de clases de análisis a paquetes_ 

|**Paquete**|**Interfaces(boundary)**|**Controladores(control)**|
|---|---|---|
|**Seguridad**|IUInicioSesion|CtrlAutenticacion|
|**Gestión de**|IUGestionOrganos,|CtrlGestionOrganos,|
|**Órganos**|IUEditorMapa,|CtrlDigitalizacion,|
|**Especiales**|IUFormularioAtributos|CtrlAtributos, CtrlSuperficie|
|**Consulta**<br>**Cartográfica**|IUMapa, IUBuscador,<br>IUFichaOrgano|CtrlMapa, CtrlBusqueda,<br>CtrlConsultaInfo|
|**Rutasy Reportes**|IURuta, IUTablaInfraestructura|CtrlRutas, CtrlReportes|
|**Entidades del**|Usuario, OrganoEspecial,|—|
|**Dominio**|Ambiente, PuntoInteres,<br>Sendero, Ruta(entity)||



Todos los paquetes de módulo dependen del Paquete de Entidades del Dominio. Las demás dependencias son las mismas de la vista de paquetes: 

- Gestión de Órganos Especiales depende de Seguridad. 

- Consulta Cartográfica depende de Gestión de Órganos Especiales. 

- Rutas y Reportes depende de Consulta Cartográfica y de Seguridad. 

60 



<!-- Start of picture text -->
i ae<br>PX oe<br>: O22<br><!-- End of picture text -->

_Figura 49. Análisis de Paquetes_ 

61 

## **3 Flujo de Trabajo: Diseño** 

En el flujo de diseño, el modelo de análisis se adapta a la tecnología elegida: React y Leaflet en el cliente, Node.js y Express en el servidor, PostgreSQL con PostGIS y pgRouting para los datos, y Docker para el despliegue. El resultado es la arquitectura física del sistema, el modelo de datos y la secuencia de mensajes de cada caso de uso. 

## **3.1 Diseño de Arquitectura** 

La arquitectura del SIG de Órganos Especiales es cliente-servidor en tres niveles: un cliente web adaptable a celulares, una API REST que entrega las capas en formato GeoJSON, y una base de datos geoespacial. Se describe con dos vistas: el diagrama de despliegue, que muestra dónde se ejecuta cada parte, y el diagrama organizado en capas, que muestra cómo se agrupa el software. 

## **_3.1.1 Diagrama de Despliegue_** 

El sistema se ejecuta en los siguientes nodos: 

- **Celular o PC del Visitante:** el navegador web ejecuta el Cliente SIG (React + Leaflet). Este cliente pide las capas al servidor de la universidad y las teselas al Servidor de Mapa Base, y usa el sensor GPS y la brújula del celular para las rutas y para el modo "apuntar con el celular". 

- **PC del Administrador SIG:** el navegador ejecuta el Panel de Administración, donde se dibujan las geometrías con Leaflet.draw y se editan los atributos. QGIS Desktop se conecta directamente a la base de datos para la carga inicial y la corrección de las capas. 

- **Servidor de Aplicaciones UAGRM:** un servidor Ubuntu con Docker Compose levanta tres contenedores: 

   - _web_ (Nginx) entrega la aplicación React ya compilada y reenvía a la API las peticiones que empiezan con /api. 

   - _api_ (Node.js + Express) atiende la API REST y consulta la base de datos. 

   - _db_ (PostgreSQL + PostGIS + pgRouting) guarda la base de datos sig_uagrm. 

- **Servidor de Mapa Base (OpenStreetMap):** es un servicio externo que entrega las teselas del fondo del mapa. 

Los clientes se comunican con el servidor solo por HTTPS en el puerto 443. Los puertos internos (3000 de la API y 5432 de la base de datos) no se publican a Internet. El puerto 5432 solo se abre a la red interna para la conexión de QGIS. 

62 



<!-- Start of picture text -->
=<br>3 |=<br><!-- End of picture text -->

_Figura 50. Diagrama de Despliegue_ 

## **_3.1.2 Diagrama Organizado en Capas_** 

El software se organiza en las cuatro capas del Proceso Unificado. Cada capa usa solo los servicios de la capa inferior: 

- **Capa específica de la aplicación:** son los subsistemas propios de este SIG, que corresponden a los paquetes de análisis: Seguridad, Gestión de Órganos Especiales, Consulta Cartográfica, y Rutas y Reportes. 

- **Capa general de la aplicación:** son servicios que podrían reutilizarse en otros módulos del mapa de infraestructura de la UAGRM. Incluye la autenticación con JWT, los servicios geoespaciales (generar GeoJSON, calcular áreas con ST_Area y buscar por proximidad con ST_DWithin), el servicio de rutas sobre pgRouting, la exportación de reportes a PDF y Excel, y las entidades del dominio. 

- **Capa intermedia:** son las bibliotecas y frameworks sobre los que se construye la aplicación: React y Vite, Leaflet y Leaflet.draw, Express.js, node-postgres, jsonwebtoken y bcrypt, y la API de geolocalización del navegador. 

- **Capa de software del sistema:** es la plataforma de ejecución: Node.js, PostgreSQL con PostGIS y pgRouting, Nginx, Docker y Docker Compose, Ubuntu Server y el navegador web del usuario. 

63 



_Figura 51. Diagrama Organizado en Capas_ 

## **3.2 Diseño de Datos** 

El diseño de datos parte de las clases entidad del análisis (Usuario, OrganoEspecial, Ambiente, PuntoInteres, Sendero y Ruta) y las convierte en un modelo persistente para PostgreSQL con PostGIS y pgRouting. 

## **_3.2.1 Diseño de Datos Lógico_** 

## **_3.2.1.1 Diagrama de clases_** 

El diagrama de clases persistentes refina las entidades del análisis: 

- Cada atributo recibe un tipo. Las geometrías usan los tipos espaciales Point, LineString y Polygon. 

- Los valores cerrados se modelan como enumeraciones: TipoOrgano, TipoAmbiente, Clasificacion y TipoPunto. 

- La clase **NodoSendero** representa los nodos de la red de senderos. Cada sendero conecta exactamente dos nodos, que pgRouting usa para calcular la ruta más corta. En el análisis estos nodos eran los atributos nodoOrigen y nodoDestino. 

64 

- La clase **Ruta** del análisis no se guarda en la base de datos. Es un resultado que la API calcula en cada consulta (CU-09) y devuelve en formato GeoJSON, por eso no aparece entre las clases persistentes. 

- La relación entre OrganoEspecial y Ambiente es una composición: los ambientes no existen sin su órgano. 

- La relación con Usuario registra quién hizo la última modificación de cada órgano. 



<!-- Start of picture text -->
[devs groe 6 Ones 7<br>tore Sg<br>poster r ene ‘conecta<br>Ny= |<br>== Ean<br><!-- End of picture text -->

_Figura 52. Diagrama de Clases_ 

## **_3.2.1.2 Mapeo_** 

El mapeo convierte cada clase persistente en una tabla con estas reglas: 

- Los nombres de clases y atributos pasan a minúsculas con guion bajo, por ejemplo OrganoEspecial → organo_especial y superficieM2 → superficie_m2. 

- El identificador de cada clase se convierte en una llave primaria autoincremental (SERIAL). 

- Cada relación de uno a muchos se implementa con una llave foránea en la tabla del lado "muchos". 

- Las enumeraciones se implementan como columnas VARCHAR con una restricción CHECK que solo admite sus valores. 

- Las geometrías se guardan en columnas GEOMETRY de PostGIS con el tipo y el sistema de referencia declarados, por ejemplo GEOMETRY(Polygon, 4326). 

- NodoSendero se mapea a la tabla sendero_vertices_pgr que genera pgRouting. Las columnas source y target de la tabla sendero guardan los dos nodos de cada tramo. 

65 

|<br>|_Tabla 20. Mapeo d_<br> <br>|_e clases persistent_<br> <br>|_es a tablas_<br> <br>|
|---|---|---|---|
|**Clase**<br>|**Tabla**<br>|**Llave**<br>**primaria**<br>|**Llaves foráneas**<br>|
|**Usuario**<br>|usuario<br>|id_usuario<br>|—<br>|
|**OrganoEspecial**<br>|organo_especial<br>|id_organo<br>|actualizado_por → usuario<br>|
|**Ambiente**<br>|ambiente<br>|id_ambiente<br>|id_organo → organo_especial<br>|
|**PuntoInteres**<br>|punto_interes<br>|id_punto<br>|id_organo → organo_especial<br>(opcional)<br>|
|**Sendero**<br>|sendero<br>|id_sendero<br>|source y target → sendero_<br>vertices_pgr (las asigna<br>pgRouting)<br>|
|**NodoSendero**<br>|sendero_<br>vertices_pgr<br>|id<br>|—<br>|
|**_3.2.2 Diseño de_**<br>El modelo físico se<br>los tipos y funcion<br>geometrías usan<br>entregan el GPS d<br>a|_Fig_<br>**_Datos Físico_**<br>implementa en P<br>es espaciales, y p<br>el sistema de refe<br>el celular y el map<br>g|_ura 53. Mapeo_<br>ostgreSQL co<br>gRouting, par<br>rencia EPSG:<br>a base.<br>|n las extensiones PostGIS, para<br>a el cálculo de rutas. Todas las<br>4326 (WGS 84), el mismo que<br>33|



## **_3.2.2.1 Tabla de Volumen_** 

La siguiente tabla estima el volumen de cada tabla: las filas con las que se inicia, cuántas se agregan por año y el espacio que ocuparán a los cinco años. El tamaño por fila suma el encabezado de fila de PostgreSQL (24 bytes) y el tamaño promedio de cada columna. 

66 

_Tabla 21. Estimación de volumen de la base de datos_ 

|**Tabla**|**Filas iniciales**|**Filas nuevas**<br>**por año**|**Bytes por fila**<br>**(aprox.)**|**Tamaño a 5**<br>**años**|
|---|---|---|---|---|
|**usuario**|5|2|178|2,6 KB|
|**organo_**<br>**especial**|4|0|797|3,1 KB|
|**ambiente**|40|5|559|35,5 KB|
|**punto_interes**|120|10|98|16,3 KB|
|**sendero**|600|30|209|153,1 KB|
|**sendero_**<br>**vertices_pgr **|550|25|80|52,7 KB|
|**spatial_ref_sys **|8500|0|757|6,1 MB|
|**Total**||||6,4 MB|



El volumen es pequeño: casi todo el espacio lo ocupa la tabla de sistemas de referencia que instala PostGIS. Los datos propios del proyecto ocupan menos de 1 MB, por lo que el servidor descrito en el diagrama de despliegue es más que suficiente. Las fotografías de los edificios se guardan como archivos y en la base solo se registra su ruta. 

A continuación se describe cada tabla. 

67 

## **TABLA USUARIO:** Cuentas del personal que administra el SIG. 

_Tabla 22. Tabla usuario_ 

|**Atributo**|**Tipo de Dato**|**Descripción**|**Tamaño**|**Nulo**|**Llave**|
|---|---|---|---|---|---|
|**id_usuario**|Entero|Identificador<br>único del usuario|4 bytes|No|PK|
|**nombre**|Alfanumérico|Nombre completo<br>del usuario|Variable<br>(máx. 100)|No|No|
|**correo**|Alfanumérico|Correo<br>institucional con<br>el que inicia<br>sesión|Variable<br>(máx. 120)|No|UNIQUE|
|**contrasena_**<br>**hash**|Alfanumérico|Contraseña<br>cifrada con bcrypt|Variable<br>(máx. 60)|No|No|
|**rol**|Alfanumérico|Rol del usuario<br>en el sistema|Variable<br>(máx. 20)|No|No|
|**activo**|Lógico|Indica si la<br>cuenta está<br>habilitada|1 byte|No|No|
|**creado_en**|Fecha/Hora|Fecha y hora de<br>creación de la<br>cuenta|8 bytes|No|No|
|**actualizado_**<br>**en**|Fecha/Hora|Fecha y hora de<br>la última<br>modificación|8 bytes|Sí|No|



**TABLA ORGANO_ESPECIAL:** Órganos Especiales de la UAGRM: Corte Electoral, Defensoría Universitaria, Guardería y Canal 11. 

_Tabla 23. Tabla organo_especial_ 

|**Atributo**|**Tipo de Dato**|**Descripción**|**Tamaño**|**Nulo**|**Llave**|
|---|---|---|---|---|---|
|**id_organo**|Entero|Identificador<br>único del órgano<br>especial|4 bytes|No|PK|
|**nombre**|Alfanumérico|Nombre oficial del<br>órgano|Variable<br>(máx.<br>120)|No|UNIQUE|
|**tipo**|Alfanumérico|Tipo de órgano<br>especial|Variable<br>(máx. 30)|No|No|
|**descripcion**|Texto|Descripción de<br>las funciones del<br>órgano|Variable|Sí|No|



68 

|**Atributo**|**Tipo de Dato**|**Descripción**|**Tamaño**|**Nulo**|**Llave**|
|---|---|---|---|---|---|
|**responsable**|Alfanumérico|Nombre del<br>responsable o<br>encargado|Variable<br>(máx.<br>120)|Sí|No|
|**horario**|Alfanumérico|Horario de<br>atención|Variable<br>(máx.<br>120)|Sí|No|
|**telefono**|Alfanumérico|Teléfono de<br>contacto|Variable<br>(máx. 20)|Sí|No|
|**correo**|Alfanumérico|Correo de<br>contacto|Variable<br>(máx.<br>120)|Sí|No|
|**servicios**|Texto|Servicios que<br>presta el órgano|Variable|Sí|No|
|**bloque**|Alfanumérico|Bloque o módulo<br>del campus<br>donde se ubica|Variable<br>(máx. 40)|Sí|No|
|**foto_url**|Alfanumérico|Ruta de la<br>fotografía del<br>edificio|Variable<br>(máx.<br>255)|Sí|No|
|**ubicacion**|Geometría<br>(punto)|Punto<br>representativo<br>(centroide) para<br>búsquedas y para<br>apuntar con el<br>celular|Variable|Sí|No|
|**estado**|Alfanumérico|Estado del<br>registro: activo o<br>inactivo|Variable<br>(máx. 10)|No|No|
|**actualizado_**<br>**por**|Entero|Usuario que hizo<br>la última<br>modificación|4 bytes|Sí|FK|
|**fecha_**<br>**actualizacion**|Fecha/Hora|Fecha y hora de<br>la última<br>modificación|8 bytes|No|No|



69 

**TABLA AMBIENTE:** Polígonos de los edificios y ambientes de cada órgano especial, con su superficie y clasificación. 

_Tabla 24. Tabla ambiente_ 

|**Atributo**|**Tipo de Dato**|**Descripción**|**Tamaño**|**Nulo**|**Llave**|
|---|---|---|---|---|---|
|**id_ambiente**|Entero|Identificador único<br>del ambiente|4 bytes|No|PK|
|**id_organo**|Entero|Órgano especial<br>al que pertenece<br>el ambiente|4 bytes|No|FK|
|**tipo_ambiente**|Alfanumérico|Uso del ambiente|Variable<br>(máx. 30)|Sí|No|
|**geom**|Geometría<br>(polígono)|Contorno del<br>ambiente o<br>edificio|Variable|No|No|
|**superficie_m2**|Decimal|Superficie en<br>metros cuadrados<br>(ST_Area sobre<br>geography)|Variable<br>(10,2)|Sí|No|
|**clasificacion**|Alfanumérico|Clase por tamaño:<br>pequeno (< 100<br>m²), mediano (100<br>a 500 m²) o<br>grande(> 500 m²)|Variable<br>(máx. 10)|Sí|No|



**TABLA PUNTO_INTERES:** Entradas, extintores, centros médicos y servicios del campus, asociados o no a un órgano especial. 

_Tabla 25. Tabla punto_interes_ 

|**Atributo**|**Tipo de Dato**|**Descripción**|**Tamaño**|**Nulo**|**Llave**|
|---|---|---|---|---|---|
|**id_punto**|Entero|Identificador único del<br>punto|4 bytes|No|PK|
|**id_organo**|Entero|Órgano especial al que<br>pertenece (nulo si es<br>del campus)|4 bytes|Sí|FK|
|**tipo**|Alfanumérico|Tipo de punto|Variable<br>(máx. 20)|No|No|
|**nombre**|Alfanumérico|Nombre o referencia<br>delpunto|Variable<br>(máx. 80)|Sí|No|
|**geom**|Geometría<br>(punto)|Ubicación del punto|Variable|No|No|



70 

**TABLA SENDERO:** Red de senderos y vías internas del campus (aristas del grafo de pgRouting). 

_Tabla 26. Tabla sendero_ 

|**Atributo**|**Tipo de Dato**|**Descripción**|**Tamaño**|**Nulo**|**Llave**|
|---|---|---|---|---|---|
|**id_**<br>**sendero**|Entero|Identificador único del<br>tramo|4 bytes|No|PK|
|**nombre**|Alfanumérico|Nombre del sendero o<br>vía|Variable<br>(máx. 80)|Sí|No|
|**tipo_via**|Alfanumérico|Tipo de vía|Variable<br>(máx. 20)|No|No|
|**geom**|Geometría<br>(línea)|Trazo del tramo|Variable|No|No|
|**longitud_**<br>**m**|Decimal|Longitud del tramo en<br>metros|Variable<br>(8,2)|No|No|
|**source**|Entero|Nodo de inicio del<br>tramo (lo asigna<br>pgRouting)|4 bytes|Sí|No|
|**target**|Entero|Nodo final del tramo<br>(lo asignapgRouting)|4 bytes|Sí|No|
|**costo**|Real|Costo de recorrer el<br>tramo en sentido<br>directo(metros)|8 bytes|No|No|
|**costo_**<br>**inverso**|Real|Costo en sentido<br>inverso (metros; -1 si<br>no sepermite)|8 bytes|No|No|



**TABLA SENDERO_VERTICES_PGR:** Nodos de la red de senderos, generados por pgRouting (pgr_createTopology). 

_Tabla 27. Tabla sendero_vertices_pgr_ 

|**Atributo**|**Tipo de Dato**|**Descripción**|**Tamaño**|**Nulo**|**Llave**|
|---|---|---|---|---|---|
|**id**|Entero largo|Identificador del nodo|8 bytes|No|PK|
|**cnt**|Entero|Cantidad de tramos que<br>llegan al nodo|4 bytes|Sí|No|
|**chk**|Entero|Indicador de revisión de<br>topología|4 bytes|Sí|No|
|**ein**|Entero|Tramosque entran al nodo|4 bytes|Sí|No|
|**eout**|Entero|Tramos que salen del<br>nodo|4 bytes|Sí|No|
|**the_geom**|Geometría<br>(punto)|Ubicación del nodo|Variable|Sí|No|



71 

**TABLA SPATIAL_REF_SYS:** Tabla del sistema creada por PostGIS con los sistemas de referencia espacial (se usa EPSG:4326). 

_Tabla 28. Tabla spatial_ref_sys_ 

|**Atributo**|**Tipo de Dato**|**Descripción**|**Tamaño**|**Nulo**|**Llave**|
|---|---|---|---|---|---|
|**srid**|Entero|Identificador del<br>sistema de referencia<br>espacial|4 bytes|No|PK|
|**auth_name**|Alfanumérico|Autoridad que define<br>el sistema(EPSG)|Variable<br>(máx. 256)|Sí|No|
|**auth_srid**|Entero|Código del sistema<br>según la autoridad|4 bytes|Sí|No|
|**srtext**|Alfanumérico|Descripción textual del<br>sistema de referencia<br>espacial|Variable<br>(máx. 2048)|Sí|No|
|**proj4text**|Alfanumérico|Definición del sistema<br>espacial en formato<br>Proj4|Variable<br>(máx. 2048)|Sí|No|



## **_3.2.2.2 Script_** 

El siguiente script crea la base de datos. Además de las tablas, incluye los índices espaciales, los disparadores que calculan la superficie de los ambientes y la longitud de los senderos, la vista de la tabla de infraestructura (CU-10) y la carga de los cuatro Órganos Especiales. Al final están comentadas las consultas de pgRouting y PostGIS que usa el cálculo de rutas (CU-09). La tabla sendero_vertices_pgr no se crea en el script porque la genera pgRouting al construir la topología de la red, y spatial_ref_sys la instala PostGIS. 

```
-- SIG de Órganos Especiales de la UAGRM (Punto 6)
-- Script de creación de la base de datos sig_uagrm: PostgreSQL + PostGIS + pgRouting
-- Sistema de referencia: EPSG:4326 (WGS 84)
```

```
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgrouting;
-- Cuentas del personal que administra el SIG.
CREATE TABLE usuario (
  id_usuario SERIAL NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(120) NOT NULL,
  contrasena_hash VARCHAR(60) NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'administrador',
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ,
  CONSTRAINT usuario_pkey PRIMARY KEY (id_usuario),
  CONSTRAINT usuario_correo_key UNIQUE (correo),
  CONSTRAINT usuario_rol_check CHECK (rol IN ('administrador'))
);
-- Órganos Especiales de la UAGRM: Corte Electoral, Defensoría Universitaria, Guardería y Canal 11.
CREATE TABLE organo_especial (
```

72 

```
  id_organo SERIAL NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  tipo VARCHAR(30) NOT NULL,
  descripcion TEXT,
  responsable VARCHAR(120),
  horario VARCHAR(120),
  telefono VARCHAR(20),
  correo VARCHAR(120),
  servicios TEXT,
  bloque VARCHAR(40),
  foto_url VARCHAR(255),
  ubicacion GEOMETRY(Point, 4326),
  estado VARCHAR(10) NOT NULL DEFAULT 'activo',
  actualizado_por INTEGER,
  fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT organo_especial_pkey PRIMARY KEY (id_organo),
  CONSTRAINT organo_especial_nombre_key UNIQUE (nombre),
  CONSTRAINT organo_especial_tipo_check CHECK (tipo IN
('corte_electoral','defensoria_universitaria','guarderia','canal_tv')),
  CONSTRAINT organo_especial_estado_check CHECK (estado IN ('activo','inactivo')),
  CONSTRAINT organo_especial_actualizado_por_fkey FOREIGN KEY (actualizado_por) REFERENCES
usuario(id_usuario) ON DELETE SET NULL
);
-- Polígonos de los edificios y ambientes de cada órgano especial, con su superficie y
clasificación.
CREATE TABLE ambiente (
  id_ambiente SERIAL NOT NULL,
  id_organo INTEGER NOT NULL,
  tipo_ambiente VARCHAR(30),
  geom GEOMETRY(Polygon, 4326) NOT NULL,
  superficie_m2 NUMERIC(10,2),
  clasificacion VARCHAR(10),
  CONSTRAINT ambiente_pkey PRIMARY KEY (id_ambiente),
  CONSTRAINT ambiente_id_organo_fkey FOREIGN KEY (id_organo) REFERENCES organo_especial(id_organo)
ON DELETE CASCADE,
  CONSTRAINT ambiente_tipo_ambiente_check CHECK (tipo_ambiente IN
('oficina','sala_atencion','sala_cuidado_infantil','estudio_tv','otro')),
  CONSTRAINT ambiente_superficie_m2_check CHECK (superficie_m2 >= 0),
  CONSTRAINT ambiente_clasificacion_check CHECK (clasificacion IN ('pequeno','mediano','grande'))
);
-- Entradas, extintores, centros médicos y servicios del campus, asociados o no a un órgano
especial.
CREATE TABLE punto_interes (
  id_punto SERIAL NOT NULL,
  id_organo INTEGER,
  tipo VARCHAR(20) NOT NULL,
  nombre VARCHAR(80),
  geom GEOMETRY(Point, 4326) NOT NULL,
  CONSTRAINT punto_interes_pkey PRIMARY KEY (id_punto),
  CONSTRAINT punto_interes_id_organo_fkey FOREIGN KEY (id_organo) REFERENCES
organo_especial(id_organo) ON DELETE SET NULL,
  CONSTRAINT punto_interes_tipo_check CHECK (tipo IN
('entrada','extintor','centro_medico','servicio'))
);
-- Red de senderos y vías internas del campus (aristas del grafo de pgRouting).
CREATE TABLE sendero (
  id_sendero SERIAL NOT NULL,
  nombre VARCHAR(80),
  tipo_via VARCHAR(20) NOT NULL DEFAULT 'peatonal',
  geom GEOMETRY(LineString, 4326) NOT NULL,
  longitud_m NUMERIC(8,2) NOT NULL,
  source INTEGER,
  target INTEGER,
  costo DOUBLE PRECISION NOT NULL,
  costo_inverso DOUBLE PRECISION NOT NULL,
  CONSTRAINT sendero_pkey PRIMARY KEY (id_sendero),
```

73 

```
  CONSTRAINT sendero_tipo_via_check CHECK (tipo_via IN ('peatonal','vehicular','escalera','rampa'))
);
```

```
-- Índices espaciales (GiST) y de llaves foráneas
CREATE INDEX organo_especial_ubicacion_gix ON organo_especial USING GIST (ubicacion);
CREATE INDEX organo_especial_actualizado_por_idx ON organo_especial (actualizado_por);
CREATE INDEX ambiente_id_organo_idx ON ambiente (id_organo);
CREATE INDEX ambiente_geom_gix ON ambiente USING GIST (geom);
CREATE INDEX punto_interes_id_organo_idx ON punto_interes (id_organo);
CREATE INDEX punto_interes_geom_gix ON punto_interes USING GIST (geom);
CREATE INDEX sendero_geom_gix ON sendero USING GIST (geom);
CREATE INDEX sendero_source_idx ON sendero (source);
CREATE INDEX sendero_target_idx ON sendero (target);
-- CU-05: superficie calculada sobre el elipsoide; la clasificación se propone si el administrador
no la indicó
CREATE OR REPLACE FUNCTION fn_ambiente_superficie() RETURNS trigger AS $$
BEGIN
  NEW.superficie_m2 := round(ST_Area(NEW.geom::geography)::numeric, 2);
  IF NEW.clasificacion IS NULL THEN
    NEW.clasificacion := CASE WHEN NEW.superficie_m2 < 100 THEN 'pequeno'
                              WHEN NEW.superficie_m2 <= 500 THEN 'mediano'
                              ELSE 'grande' END;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_ambiente_superficie BEFORE INSERT OR UPDATE OF geom ON ambiente
  FOR EACH ROW EXECUTE FUNCTION fn_ambiente_superficie();
-- Red de senderos: longitud y costos en metros
CREATE OR REPLACE FUNCTION fn_sendero_longitud() RETURNS trigger AS $$
BEGIN
  NEW.longitud_m := round(ST_Length(NEW.geom::geography)::numeric, 2);
  NEW.costo := NEW.longitud_m;
  NEW.costo_inverso := NEW.longitud_m;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_sendero_longitud BEFORE INSERT OR UPDATE OF geom ON sendero
  FOR EACH ROW EXECUTE FUNCTION fn_sendero_longitud();
-- CU-10: tabla de infraestructura
CREATE VIEW v_tabla_infraestructura AS
SELECT o.id_organo, o.nombre, o.tipo, o.bloque, o.responsable, o.horario,
       COALESCE(SUM(a.superficie_m2), 0) AS superficie_total_m2,
       string_agg(DISTINCT a.clasificacion, ', ') AS clasificaciones
FROM organo_especial o
LEFT JOIN ambiente a ON a.id_organo = o.id_organo
WHERE o.estado = 'activo'
GROUP BY o.id_organo;
-- Datos iniciales: los cuatro Órganos Especiales (la geometría se carga con QGIS o el editor del
sistema)
INSERT INTO organo_especial (nombre, tipo) VALUES
  ('Corte Electoral Universitaria', 'corte_electoral'),
  ('Defensoría Universitaria', 'defensoria_universitaria'),
  ('Guardería', 'guarderia'),
  ('Canal 11', 'canal_tv');
-- Después de cargar los senderos: construir la topología (crea sendero_vertices_pgr y llena
source/target)
-- SELECT pgr_createTopology('sendero', 0.000001, 'geom', 'id_sendero', 'source', 'target');
-- CU-09: ruta más corta entre dos nodos de la red
-- SELECT * FROM pgr_dijkstra(
```

74 

```
--   'SELECT id_sendero AS id, source, target, costo AS cost, costo_inverso AS reverse_cost FROM
sendero',
```

```
--   :nodo_origen, :nodo_destino, directed := false);
```

```
-- CU-09: extintores y centros médicos a menos de 30 m de la ruta
```

```
-- SELECT p.* FROM punto_interes p
-- WHERE p.tipo IN ('extintor', 'centro_medico')
--   AND ST_DWithin(p.geom::geography, :ruta_geom::geography, 30);
```

## **3.3 Diseño de Caso de Uso** 

En el diseño de cada caso de uso, las clases de análisis se reemplazan por los elementos reales de la arquitectura: 

- **Interfaz (boundary) → componente React:** por ejemplo, IUInicioSesion pasa a ser LoginPage. 

- **Control → controlador Express:** atiende una ruta de la API REST, por ejemplo CtrlAutenticacion pasa a ser AuthController. 

- **Entidad → repositorio:** cada repositorio usa node-postgres para ejecutar las consultas SQL sobre PostgreSQL con PostGIS. 

Los diagramas de secuencia muestran el orden de los mensajes en el tiempo. Las líneas continuas son llamadas, las punteadas son respuestas y las flechas que vuelven a la misma línea de vida son operaciones internas. Las peticiones a la API muestran el método HTTP y la ruta, y las respuestas muestran el código HTTP. 

En los casos de uso del Administrador SIG, cada petición lleva el token JWT obtenido en CU-01, y el controlador lo verifica antes de atender la petición. 

## **CU-01: Iniciar Sesión** 

LoginPage envía las credenciales a la ruta POST /api/auth/login. AuthController busca al usuario activo por su correo, compara la contraseña con el hash guardado usando bcrypt y firma un token JWT con el identificador y el rol del usuario. La página guarda el token y abre el panel de administración. 

75 



_Figura 54. Diagrama de Secuencia CU-01_ 

## **CU-02: Gestionar Órganos Especiales** 

La página de administración pide la lista de órganos con GET /api/organos. Al guardar, OrganoController valida los datos, comprueba con el repositorio que el nombre no exista e inserta el registro, y la página actualiza la lista y la capa del mapa. 

76 



<!-- Start of picture text -->
g “Reacts ‘repository ‘database<br>sit6 orgie oxgaotepitory sere. Fos<br>| senrormnostpeies | : : '<br>et execs toate) | ' '<br>vereaTotatlen) 1 H<br>ar H '<br>SSLECT..FRoMargao epecaloRDERVtpo S|<br>fie<br>a '<br>2o0(eaees i '<br>guaduidtoorgwe) | i ' '<br>0eplergsontororgsol | H H<br>aida stra) H '<br>‘exstenombrefnombre) i<br>SELECT 1 FROM organo especial WHERE nombre =$1_<br>foe '<br>isang) 9 T '<br>INSERT NTO ane peel (.JRETURNINGY |<br>ese i<br>etataateane 201 organo} j 'H HH<br><!-- End of picture text -->

_Figura 55. Diagrama de Secuencia CU-02_ 

## **CU-03: Digitalizar Geometría del Órgano Especial** 

EditorMapa convierte a GeoJSON el polígono y los puntos dibujados con Leaflet.draw y los envía a GeometriaController. El controlador verifica que el polígono esté dentro del campus. Después, los repositorios insertan las geometrías con ST_GeomFromGeoJSON, y el disparador de la tabla ambiente calcula la superficie automáticamente. 

77 



<!-- Start of picture text -->
|<br><!-- End of picture text -->

_Figura 56. Diagrama de Secuencia CU-03_ 

## **CU-04: Editar Atributos del Órgano Especial** 

FormularioAtributos obtiene los datos actuales con GET /api/organos/{id}. Al guardar, OrganoController valida el formato del teléfono, el correo y el horario, y actualiza el registro junto con el usuario que hizo el cambio y la fecha de modificación. En el diseño, CtrlAtributos se fusiona con OrganoController porque ambos trabajan sobre el mismo recurso de la API. 

78 



<!-- Start of picture text -->
| etennvsoncorm 5 | H H H<br>cerimpnona | i :<br>enonteey i 7 H :<br>purine | H H<br>etc H H<br>Siempre Sts H :<br>scam0 a) H H<br><!-- End of picture text -->

_Figura 57. Diagrama de Secuencia CU-04_ 

## **CU-05: Calcular Superficie y Clasificar Ambientes** 

AmbienteController obtiene la superficie de cada ambiente con ST_Area sobre el tipo geography, que da el resultado en metros cuadrados. Con ese valor propone una clasificación: pequeño (menos de 100 m²), mediano (100 a 500 m²) o grande (más de 500 m²). Cuando el administrador confirma el tipo de ambiente, se guardan el tipo y la clasificación con PUT /api/ambientes/{id}. 

79 



<!-- Start of picture text -->
Eg<br>i enon i : ; :<br>1 tpn i H i<br>intgatntirons | H<br>ucts ipenerrrnoumiene |<br>erences ' i<br>nation cascces 5 i i<br>commtarmoteeny 1<br>os mime reset dates |<br><!-- End of picture text -->

_Figura 58. Diagrama de Secuencia CU-05_ 

## **CU-06: Visualizar Mapa de Órganos Especiales** 

MapaView pide las teselas del fondo al Servicio de Mapa Base y las capas a la ruta GET /api/capas. CapaRepository consulta las cuatro tablas espaciales y convierte cada geometría a GeoJSON con ST_AsGeoJSON. Con esas capas, Leaflet dibuja el plano y la leyenda. Las capas de los visitantes son públicas, por eso estas rutas no piden token. 

80 



<!-- Start of picture text -->
[cttagramede Seewenctec-06 7<br>on seep<br>| ncn | ; ! ! ;<br>conmmes i : |<br>certo H H i<br>H ewecws | i<br>: crs scence. .noMepen ems 5 |<br>: suc ease ut i<br>H [SELECT ST_AsGeolSONigeom), FROM sendero H<br>H sc Acetone Mp ees i<br>owen H : : :<br><!-- End of picture text -->

_Figura 59. Diagrama de Secuencia CU-06_ 

## **CU-07: Buscar Órgano Especial** 

Mientras el visitante escribe, el Buscador consulta GET /api/organos/buscar. El repositorio busca por nombre sin distinguir mayúsculas (ILIKE) o por tipo de órgano. Al elegir un resultado, el Buscador le pide a MapaView que centre el mapa y resalte la geometría, sin volver a llamar al servidor. 



<!-- Start of picture text -->
[etremese temendn ce 7<br>x _=s<br>Hi exrbeTerotesto) H 1 1 1 i<br>exthppa bees, ! H H<br>: | smi fone<br>nemomores: |H 7H HH<br>om H i i |<br>enournugronena 5 | : | |<br><!-- End of picture text -->

_Figura 60. Diagrama de Secuencia CU-07_ 

81 

## **CU-08: Consultar Información Alfanumérica** 

Si el visitante toca un órgano en el mapa, MapaView ya conoce su identificador y pide directamente la ficha. En el modo "apuntar con el celular", primero obtiene la posición y el rumbo del dispositivo, y OrganoController busca el órgano más cercano en esa dirección comparando el rumbo con ST_Azimuth. Luego arma la ficha con los datos del órgano y la superficie total de sus ambientes, y la muestra en FichaOrgano. 



_Figura 61. Diagrama de Secuencia CU-08_ 

## **CU-09: Trazar Ruta al Órgano Especial** 

RutaView obtiene la posición del GPS y la envía con el destino a GET /api/rutas. Primero, SenderoRepository ubica los nodos de la red más cercanos al origen y a la entrada del órgano con el operador de distancia <->. Después calcula el camino más corto con pgr_dijkstra. PuntoInteresRepository busca con ST_DWithin los extintores y centros médicos a menos de 30 m del trayecto. Con todo esto, RutaController arma la respuesta con la geometría de la ruta, la distancia, el tiempo estimado a pie y los puntos de seguridad. 

82 



<!-- Start of picture text -->
[ememmnne7<br><!-- End of picture text -->

_Figura 62. Diagrama de Secuencia CU-09_ 

## **CU-10: Generar Tabla de Infraestructura** 

ReporteController lee la vista v_tabla_infraestructura, que ya suma la superficie de cada órgano, y calcula el total general. Para exportar, la misma ruta recibe el parámetro formato y devuelve el archivo en PDF o en Excel, que la página descarga. 



_Figura 63. Diagrama de Secuencia CU-10_ 

83 

## **4 Capítulo 4 Implementación** 

## **4.1 Elección De Plataforma De Desarrollo Del Software** 

## **_4.1.1 Lenguajes de programación_** 

El SIG de Órganos Especiales usa JavaScript (ECMAScript 6 o superior) en el servidor y en el cliente. Con un solo lenguaje, el mismo equipo trabaja en ambas partes y los datos geográficos viajan en GeoJSON, un formato que JavaScript lee y escribe directamente, sin conversiones intermedias. 

## **Backend** 

La API REST se programa en JavaScript sobre Node.js con el framework Express. Justificación técnica: 

- **Entrada y salida no bloqueante:** el mapa se carga con varias peticiones a la vez (capas, búsqueda, fichas, rutas). Node.js atiende muchas conexiones simultáneas con poca memoria, lo que conviene cuando muchos estudiantes usan el mapa al mismo tiempo, por ejemplo en épocas de inscripción o de elecciones universitarias. 

- **GeoJSON sin conversiones:** PostGIS devuelve las geometrías como GeoJSON con ST_AsGeoJSON, y Express las envía al cliente tal como llegan. 

- **Express y su ecosistema:** Express organiza la API en rutas y controladores (AuthController, OrganoController, RutaController, entre otros) y permite agregar middlewares, como la verificación del token JWT, solo en las rutas de administración. 

## **Frontend** 

La interfaz se construye con React (JSX) empaquetado con Vite, y la cartografía se dibuja con Leaflet. 

Justificación técnica: 

- **Componentes reutilizables:** cada pantalla del prototipo es un componente (MapaView, Buscador, FichaOrgano, RutaView, EditorMapa, FormularioAtributos), que se desarrolla y prueba por separado. 

- **Leaflet, una biblioteca liviana:** dibuja las capas GeoJSON de polígonos, líneas y puntos sobre el mapa base, con popups para las fichas, control de capas y leyenda. Funciona bien en celulares de gama media, que son el dispositivo principal de los visitantes. 

84 

- **Leaflet.draw para digitalizar:** el administrador dibuja los polígonos de los edificios y marca los puntos de interés directamente en el navegador (CU-03). 

- **Diseño adaptable:** la misma aplicación se usa en computadora y en celular. En el celular aprovecha el GPS y la brújula del dispositivo para las rutas (CU-09) y para el modo "apuntar con el celular" (CU-08). 

## **_4.1.2 Bases de Datos y Almacenamiento_** 

Los datos se guardan en PostgreSQL con las extensiones PostGIS y pgRouting. 

Justificación técnica: 

- **Tipos y funciones espaciales (PostGIS):** las geometrías se guardan en columnas GEOMETRY(Polygon, Point o LineString, 4326). Los cálculos se hacen en la base de datos: 

   - ST_Area sobre el tipo geography calcula la superficie en m² (CU-05). 

   - ST_DWithin busca extintores y centros médicos a menos de 30 m de la ruta (CU-09). 

   - ST_Azimuth se usa para el modo "apuntar con el celular" (CU-08). 

- **Cálculo de rutas (pgRouting):** la red de senderos se convierte en un grafo, y pgr_dijkstra encuentra el camino más corto entre la posición del visitante y la entrada del órgano especial. 

- **Índices espaciales GiST:** aceleran las búsquedas por ubicación y proximidad, como el nodo más cercano o los puntos de seguridad cercanos. 

- **Integridad de los datos:** las llaves foráneas, las restricciones CHECK de los valores permitidos y los disparadores que calculan superficies y longitudes mantienen los datos consistentes, aunque se carguen desde QGIS o desde el editor web. 

- **Software libre:** PostgreSQL, PostGIS y pgRouting no tienen costo de licencia y son el estándar de los SIG de código abierto. QGIS se conecta a ellos directamente. 

## **_4.1.3 Sistemas operativos_** 

## **Servidor: Linux (Ubuntu Server)** 

Justificación técnica: 

- **Plataforma natural de la pila elegida:** Node.js, PostgreSQL, Nginx y Docker se ejecutan en Linux de forma nativa y estable. 

85 

- **Contenedores:** Docker Compose levanta los tres servicios (web, api y db) con una sola orden. Así el entorno de desarrollo y el servidor de la universidad son idénticos. 

- **Costo y seguridad:** Ubuntu Server es libre. Para la seguridad, el servidor solo expone el puerto 443 (HTTPS) y aplica actualizaciones con el gestor de paquetes. 

## **Cliente: multiplataforma** 

Justificación técnica: 

- **Aplicación web:** se usa desde cualquier navegador moderno (Chrome, Firefox, Edge o Safari) en Windows, macOS, Linux, Android o iOS, sin instalar nada. 

- **Actualización centralizada:** cada cambio se publica en el servidor y todos los usuarios ven la versión nueva la próxima vez que abren el mapa. 

- • **QGIS en la PC del administrador:** QGIS funciona en Windows, macOS y Linux, y se usa solo para la carga inicial y la corrección de las capas. 

## **_4.1.4 Otros Componentes y Prácticas de Desarrollo_** 

- **Seguridad con JWT y bcrypt:** el administrador inicia sesión y recibe un token JWT que acompaña cada petición de administración, así que el servidor no guarda sesiones. Las contraseñas se guardan cifradas con bcrypt, nunca en texto plano. 

- **Mapa base externo:** las teselas del fondo se piden a OpenStreetMap, y el servidor propio solo entrega las capas vectoriales de los Órganos Especiales. 

- **Reportes:** la tabla de infraestructura (CU-10) se exporta a PDF con pdfkit y a Excel con exceljs. 

- **Nginx como proxy inverso:** entrega la aplicación React ya compilada y reenvía a la API las peticiones que empiezan con /api, con un solo certificado HTTPS para todo el sistema. 

- **Control de versiones con Git:** el código, los scripts SQL y la configuración de Docker se guardan en un repositorio Git, con ramas separadas para desarrollo y producción. 

- **Pruebas:** pruebas unitarias de los controladores y pruebas de campo en la Ciudad Universitaria. Las de campo verifican con el celular que la ubicación de los edificios, las rutas y los puntos de seguridad coincidan con la realidad. 

86 

## **4.2 Implementación de la arquitectura del Sistema** 

## **_4.2.1 Diagrama de componente principal del sistema_** 

El diagrama de componentes muestra las piezas de software que se construyen y cómo se conectan entre sí: 

- **Cliente SIG Web (React + Vite):** agrupa las vistas públicas (CU-06 a CU09) y el panel de administración (CU-01 a CU-05 y CU-10). Ambos usan Leaflet para el mapa y un Cliente API común que envía las peticiones con el token. 

- **API REST SIG (Node.js + Express):** sus rutas y controladores usan el middleware JWT para las operaciones protegidas, el generador de reportes para exportar la tabla, y los repositorios (node-postgres) para acceder a la base de datos. 

- **PostgreSQL + PostGIS + pgRouting:** ofrece al backend la interfaz SQL con las funciones espaciales y de rutas. 

- **Componentes externos:** el servicio de teselas de OpenStreetMap y la API de geolocalización del navegador (posición y rumbo del celular). 

Cada conexión entre componentes se dibuja como una interfaz: el círculo es la interfaz provista y el semicírculo la requerida. 



_Figura 64. Diagrama de Componentes Principales_ 

87 

## **5 CONCLUSIONES** 

Al terminar la captura de requisitos, el análisis, el diseño y la definición de la implementación del módulo de Órganos Especiales del SIG de la UAGRM, se llega a las siguientes conclusiones: 

**Cobertura completa del punto 6 del proyecto.** La documentación cubre los cuatro Órganos Especiales: Corte Electoral Universitaria, Defensoría Universitaria, Guardería y Canal 11. Para ellos resuelve todo lo que pide el enunciado: el plano digital con leyenda, la ficha alfanumérica al seleccionar un punto, el cálculo de superficies con la clasificación de ambientes, la tabla de infraestructura, la ruta desde un punto de inicio con los extintores y centros médicos cercanos, y la consulta "apuntando con el celular". 

**Trazabilidad del Proceso Unificado.** Cada caso de uso se sigue desde su especificación hasta su realización: 

- su diagrama de comunicación y de clases de análisis; 

- su diagrama de secuencia de diseño; 

- los componentes que lo implementan. 

Todo el recorrido está en un solo modelo de Enterprise Architect, organizado por los modelos del Proceso Unificado, lo que facilita mantener la consistencia cuando cambie un requisito. 

**Modelo de datos vectorial y estandarizado.** Los edificios y ambientes se representan como polígonos, los senderos como líneas, y las entradas, extintores y servicios como puntos. Todas las geometrías usan el sistema de referencia EPSG:4326, el mismo del GPS de los celulares y del mapa base, así que los datos se integran sin reproyecciones. Los cálculos de área, proximidad y orientación se hacen en la base de datos con PostGIS, cerca de los datos y con índices espaciales. 

**Rutas calculadas sobre la red real de senderos.** Con pgRouting, la ruta al órgano especial sigue los senderos internos del campus y no una línea recta. Además, la ruta indica los puntos de seguridad cercanos, lo que aporta valor más allá de la orientación del visitante. 

**Arquitectura liviana, libre y de bajo costo.** La pila tecnológica es software libre: React, Leaflet, Node.js, PostgreSQL, PostGIS, pgRouting, QGIS y Docker. La 

88 

estimación de volumen muestra que los datos propios del módulo ocupan menos de 1 MB, de modo que el sistema funciona en un servidor modesto de la universidad. 

**Seguridad proporcional al uso.** La consulta del mapa es pública y de solo lectura. Las funciones de edición están protegidas con tokens JWT y contraseñas cifradas con bcrypt, y en el servidor solo se expone el puerto HTTPS. 

En síntesis, el análisis y el diseño realizados dejan definido un sistema realizable con los recursos de la universidad, coherente con la metodología del Proceso Unificado y listo para pasar a la construcción. 

89 

## **6 RECOMENDACIONES** 

Para la construcción y la evolución del módulo se recomienda lo siguiente: 

**Levantamiento de campo antes de digitalizar.** Conviene verificar en el terreno, con un GPS de mejor precisión que el de un celular, las entradas de cada edificio y la ubicación de extintores y centros médicos. La exactitud de las rutas y de las superficies depende de esta información. 

**Agregar el límite del campus como capa propia.** La validación de CU-03, que exige que el polígono esté dentro del campus, hoy se resuelve en el controlador con una extensión fija. Es mejor guardar el límite de la Ciudad Universitaria como una tabla de polígonos y validar con ST_Within, sobre todo porque otros módulos del mapa de infraestructura también la necesitan. 

**Integración con los demás módulos del mapa de infraestructura.** Este trabajo cubre solo el punto 6. Se recomienda que los demás puntos del proyecto compartan la misma base de datos, el mismo sistema de referencia y las mismas capas comunes (senderos, entradas, puntos de seguridad), para no duplicar información y para que las rutas funcionen hacia cualquier edificio. 

**Mapa base propio para producción.** La política de uso de los servidores de teselas de OpenStreetMap limita el uso intensivo. Para el despliegue definitivo conviene usar un proveedor de teselas o un servidor propio con caché. 

**Rutas accesibles.** La tabla de senderos ya distingue el tipo de vía (peatonal, escalera, rampa). Se sugiere usar ese dato para ofrecer rutas para personas con movilidad reducida, aumentando el costo de las escaleras en pgRouting. 

**Respaldo y pruebas con usuarios.** Se recomienda programar respaldos automáticos de la base de datos (pg_dump) y hacer pruebas de usabilidad con estudiantes y visitantes en el campus, sobre todo en épocas de mucha afluencia, como las inscripciones o las elecciones universitarias. 

90 

## **7 BIBLIOGRAFIA** 

La siguiente lista reúne las fuentes metodológicas, los estándares y la documentación técnica consultados para el análisis y el diseño del sistema: 

- Booch, G., Rumbaugh, J., & Jacobson, I. (2006). _El lenguaje unificado de modelado: guía del usuario_ (2.ª ed.). Pearson Addison Wesley. 

- Butler, H., Daly, M., Doyle, A., Gillies, S., Hagen, S., & Schaub, T. (2016). _The GeoJSON Format_ (RFC 7946). Internet Engineering Task Force. https://datatracker.ietf.org/doc/html/rfc7946 

- Express. (s. f.). _Express: framework web para Node.js_ . Recuperado de https://expressjs.com/ 

- Herring, J. R. (Ed.). (2011). _OpenGIS Implementation Standard for Geographic information – Simple feature access – Part 1: Common architecture_ (v1.2.1). Open Geospatial Consortium. 

- Jacobson, I., Booch, G., & Rumbaugh, J. (2000). _El proceso unificado de desarrollo de software_ . Pearson Addison Wesley. 

- Jones, M., Bradley, J., & Sakimura, N. (2015). _JSON Web Token (JWT)_ (RFC 7519). Internet Engineering Task Force. https://datatracker.ietf.org/doc/html/rfc7519 

- Larman, C. (2003). _UML y patrones: una introducción al análisis y diseño orientado a objetos y al proceso unificado_ (2.ª ed.). Pearson Prentice Hall. 

- Leaflet. (s. f.). _Leaflet API reference_ . Recuperado de https://leafletjs.com/reference.html 

- Obe, R. O., & Hsu, L. S. (2021). _PostGIS in Action_ (3.ª ed.). Manning Publications. 

- OpenStreetMap Foundation. (s. f.). _Tile Usage Policy_ . Recuperado de https://operations.osmfoundation.org/policies/tiles/ 

- pgRouting Contributors. (s. f.). _pgRouting Manual_ . Recuperado de https://docs.pgrouting.org/ 

- PostGIS Project Steering Committee. (s. f.). _PostGIS Documentation_ . Recuperado de https://postgis.net/documentation/ 

- PostgreSQL Global Development Group. (s. f.). _PostgreSQL 16 Documentation_ . Recuperado de https://www.postgresql.org/docs/16/ 

- QGIS Development Team. (s. f.). _QGIS User Guide_ . Recuperado de https://docs.qgis.org/ 

- React. (s. f.). _React: la biblioteca para interfaces de usuario web y nativas_ . Recuperado de https://react.dev/ 

- Sparx Systems. (s. f.). _Enterprise Architect User Guide_ . Recuperado de https://sparxsystems.com/enterprise_architect_user_guide/ 

91 

## **8 ANEXOS** 

## **8.1 LENGUAJE DE PROGRAMACIÓN** 

_Tabla 29. Lenguajes, frameworks y bibliotecas del sistema_ 

|**Tecnología**|**Versión**<br>**recomendada**|**Uso en el sistema**|**Licencia**|
|---|---|---|---|
|**JavaScript**<br>**(ECMAScript)**|ES6 (ES2015) o<br>superior|Lenguaje del cliente y del<br>servidor|Estándar<br>abierto|
|**Node.js**|20 LTS (mínimo<br>18)|Entorno de ejecución de la<br>API REST|MIT|
|**Express**|4.x|Rutas, controladores y<br>middlewares de la API|MIT|
|**React**|18.x|Componentes de la interfaz<br>web|MIT|
|**Vite**|5.x|Empaquetado y servidor de<br>desarrollo del cliente|MIT|
|**Leaflet /**<br>**Leaflet.draw**|1.9 / 1.0|Mapa interactivo y dibujo de<br>geometrías|BSD-2 / MIT|
|**jsonwebtoken /**<br>**bcrypt **|9.x / 5.x|Tokens de sesión y cifrado<br>de contraseñas|MIT|



## **8.2 BASE DE DATOS** 

_Tabla 30. Componentes de la base de datos_ 

|**Tecnología**|**Versión**<br>**recomendada**|**Uso en el sistema**|**Licencia**|
|---|---|---|---|
|**PostgreSQL**|16|Motor de base de datos<br>relacional|PostgreSQL<br>License|
|**PostGIS**|3.4|Tipos y funciones<br>espaciales, índices GiST|GPL-2.0|
|**pgRouting**|3.6|Topología de la red de<br>senderosyruta más corta|GPL-2.0|
|**node-postgres**<br>**(pg)**|8.x|Conexión de la API con la<br>base de datos|MIT|
|**QGIS**|3.34 LTR|Digitalización y carga inicial<br>de capas|GPL-2.0|



92 

## **8.3 SISTEMA OPERATIVO** 

_Tabla 31. Plataforma de ejecución_ 

|**Tecnología**|**Versión**<br>**recomendada**|**Uso en el sistema**|**Licencia**|
|---|---|---|---|
|**Ubuntu Server**|24.04 LTS|Sistema operativo del<br>servidor|Libre (GPL y<br>otras)|
|**Docker Engine y**|24 o superior / v2|Contenedores web,|Apache-2.0|
|**Docker Compose**||apiydb||
|**Nginx**|1.24 o superior|Servidor web y proxy<br>inverso HTTPS|BSD-2|
|**Navegador web**|Chrome, Firefox, Edge<br>o Safari actuales|Cliente del sistema en<br>PCycelular|Varía|



## **8.4 ARCHIVOS DEL PROYECTO** 

Junto con este documento se entregan los siguientes archivos de trabajo: 

- **OrganosEspeciales.eapx:** modelo de Enterprise Architect con todos los diagramas del documento, organizado en Modelo de Casos de Uso, Análisis, Diseño, Despliegue e Implementación. 

- **organos_especiales.sql:** script de creación de la base de datos (PostgreSQL + PostGIS + pgRouting), el mismo que se presenta en el Diseño de Datos Físico. 

- **prototipos/:** pantallas del prototipo de interfaz en HTML, con su plano esquemático del campus. 

93 

