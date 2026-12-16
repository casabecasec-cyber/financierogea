# Control de Trámites Ecuador — Guía de despliegue

App de un solo archivo (`index.html`) + una función serverless (`netlify/functions/analizar.js`)
para IA, pensada para desplegarse en Netlify con Firebase como backend.

---

## 1. Consigue tu API key de Anthropic (para el módulo de IA)

1. Entra a **https://console.anthropic.com** y crea una cuenta (o inicia sesión).
2. Ve a **Settings → API Keys** (o el apartado de "Billing" primero si te pide cargar saldo;
   la API se cobra por uso, es independiente de una suscripción a Claude.ai).
3. Crea una nueva key, ponle un nombre como `tramites-ecuador` y **cópiala** (solo se muestra una vez).
4. Guárdala en un lugar seguro. La necesitarás en el paso 4 (Netlify), **nunca la pegues dentro
   del index.html** ni la subas a un repositorio público — por eso todo el análisis de IA pasa
   por la función serverless `analizar.js`, que la lee desde una variable de entorno.

## 2. Firebase — proyecto compartido con CasaBecas (`casabecas-8afea`)

Esta app ahora usa el mismo proyecto Firebase de tus otras apps de CasaBecas
(`casabecas-8afea`) y su Realtime Database existente. Los datos se guardan en ramas nuevas:
`/empresas`, `/tramites`, `/checklist_estado`, `/documentos_revision`.

**No es necesario tocar las reglas de seguridad**: ese proyecto ya tiene una regla comodín
`"$other"` que da acceso de lectura/escritura a cualquier ruta no listada explícitamente,
para el UID de la cuenta principal de administrador. Como esta app usa esa misma cuenta,
queda cubierta automáticamente.

**Inicio de sesión**: se quitó la opción de "Crear cuenta" — esta app ahora solo permite
iniciar sesión con la cuenta de administrador existente (mismo correo/contraseña que usas en
las otras apps de CasaBecas). Si necesitaras dar acceso a otra persona con su propia cuenta,
avísame: habría que agregar su UID a un bloque de reglas nuevo, ya que el comodín `$other`
solo cubre al UID de administrador.

**Nota:** esta app **no usa Firebase Storage**, solo Realtime Database.

### ⚠️ Importante: reglas de seguridad de Realtime Database

Ahora mismo tu base de datos tiene las reglas de "modo de prueba" que genera Firebase por
defecto:

```json
{
  "rules": {
    ".read": "now < 1785819600000",
    ".write": "now < 1785819600000"
  }
}
```

Esto significa que **cualquier persona, sin iniciar sesión, puede leer y escribir toda tu base
de datos** hasta el 4 de agosto de 2026, y que después de esa fecha se bloquea por completo
(incluso para ti). Conviene reemplazarlas ahora.

Como `financierogea-ec95d` es un proyecto dedicado a esta app (no compartido con otras), puedes
ir directo a **Realtime Database → pestaña "Rules"** y reemplazar el bloque completo por este,
que exige inicio de sesión y limita a cada usuario a su propia rama de datos:

```json
{
  "rules": {
    "empresas": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "tramites": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "checklist_estado": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "documentos_revision": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "documentos_elaborados": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "contadores_documentos": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "documentos_legales": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "actas_reunion": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "equipos_trabajo": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "equipos_pdfs": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "colaboradores": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "auditorias_generales": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "activos_fijos": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "bancos_empresa": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "flujos_caja": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "vacaciones": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "actas_juntas": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "cesiones_acciones": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "log_cambios": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "dividendos_data": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "dividendos_archivos": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "banco_pacifico_docs": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "banco_borradores_auto": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "banco_produbanco_flujo_borrador": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    }
  }
}
```

Si más adelante agregas otras apps a este mismo proyecto Firebase, recuerda que estas reglas
son globales para toda la base — cualquier ruta nueva (`/otra-cosa`) necesitará su propio
bloque agregado aquí también.

### Sobre las cuentas de usuario

Crea tu cuenta (por ejemplo `departamentofinancierogea@gmail.com`) desde la pestaña "Crear
cuenta" dentro de la app la primera vez que entres — queda registrada en Authentication de este
proyecto, y todos los datos que generes (empresas, trámites) se guardan bajo tu `uid`.

## 3. Sube el proyecto a Netlify

1. Sube esta carpeta completa (`index.html`, `netlify.toml`, `netlify/functions/analizar.js`)
   a un repositorio de GitHub, o arrastra la carpeta directamente en
   **https://app.netlify.com → Add new site → Deploy manually**.
2. Netlify detectará `netlify.toml` automáticamente y publicará la función en
   `/.netlify/functions/analizar` (accesible desde la app como `/api/analizar`).

## 4. Configura la variable de entorno con tu API key

1. En Netlify: **Site settings → Environment variables → Add a variable**.
2. Nombre: `ANTHROPIC_API_KEY`
   Valor: la key que copiaste en el paso 1.
3. Vuelve a desplegar el sitio (Deploys → Trigger deploy) para que la función la tome.

## 5. Primer uso

1. Abre la URL de Netlify, crea tu cuenta (pestaña "Crear cuenta").
2. Ve a **Empresas y Cumplimiento** → crea tu primera empresa con su RUC y régimen; el
   checklist de obligaciones (SRI, IESS, Superintendencia de Compañías, Municipio, Bomberos)
   se genera automáticamente.
3. En **Trámites Públicos/Privados**, crea un trámite, sube o pega el oficio, y usa
   "Analizar con IA" para obtener el diagnóstico, cómo responder, el borrador de respuesta
   y la revisión de soportes.

## Notas importantes
- **Área Bancaria: orden canónico de las cuentas en todas partes (20ma iteración).** Reporte en español del usuario (literal): "me aparecen las cuentas en desorden, deberia estar en el orden de activo, pasivo, patrimonio y el de resultados ingresos costos y gastos". Causa: el orden salía del orden de las filas del archivo o de cómo se agregaron las cuentas (el árbol, la tabla del plan, la de valores, los estados, el PDF y el Excel recorrían el plan tal como estaba guardado, y las secciones de los estados tomaban las cuentas raíz en ese mismo orden; con filas mezcladas o cuentas de otro tipo dentro de un rango de códigos, el orden y los grupos salían revueltos). Ahora hay un único orden canónico (`efConstruirArbol`, `efCmpCodigo`, `efReordenarPlan`): primero el tipo (Activo → Pasivo → Patrimonio → Ingreso → Costo → Gasto); dentro de cada tipo, orden jerárquico por código con comparación por segmentos numéricos (1.2 antes que 1.10; 101 < 10101 < 10102 < 102; cada cuenta de grupo inmediatamente antes de sus hijas); en Activo y Pasivo las cuentas corrientes antes que las marcadas «No»; las cuentas sin código al final de su tipo, en su orden original. Se aplica al importar (la vista previa ya muestra el resultado ordenado y el plan se guarda ordenado), en la tabla del Plan de Cuentas, en la de Valores, en los estados en pantalla y el comparativo, en el PDF y en todas las hojas del Excel (incluido Plan de Cuentas), al agregar una cuenta o subcuenta, al cambiar el tipo o la marca corriente y al cargar un plan guardado en otro orden (se normaliza solo). Botón «↕ Reordenar plan» en la tabla del plan. Los valores se guardan por id de cuenta, por lo que reordenar no cambia ningún monto. Orden de los estados: Situación Financiera → ACTIVO (corriente, no corriente, TOTAL ACTIVO), PASIVO (…TOTAL PASIVO), PATRIMONIO (+ utilidad del ejercicio, TOTAL PATRIMONIO, TOTAL PASIVO Y PATRIMONIO); Resultados → INGRESOS, COSTOS (utilidad bruta), GASTOS, UTILIDAD DEL EJERCICIO. Nota: el plan Supercías predefinido tenía cuentas de tipos mezclados en rango de códigos (p. ej. 54 Otros ingresos entre gastos); ahora se agrupan por tipo, sin cambiar ningún total. No se agregaron rutas de Firebase.
- **Estados Financieros: PDF y Excel con presentación de entrega (21ra iteración).** Reporte en español del usuario (literal): "la presentacion de excel y pdf de los estados financieros esta pobre, te pedí un formato profesional tanto para pdf como excel". **PDF** (A4, vista de impresión → «Guardar como PDF»): portada nueva (monograma con las iniciales de la empresa, franja lateral, datos de firma y contenido); página de **Resumen ejecutivo e indicadores** (5 tarjetas con cifra y variación vs el periodo anterior, gráficos de barras de Situación financiera y Resultados, barra de estructura de financiamiento, «Puntos destacados» redactados automáticamente a partir de las cifras e indicadores con semáforo y referencia orientativa); estados con estilo de informe (secciones en banda azul, subtotales, total general destacado, negativos en rojo, encabezado y pie con numeración «Página X de Y», notas y firmas). **Excel** (ExcelJS): hoja **Resumen** (tarjetas enlazadas a los estados, tabla de evolución, dos gráficos incrustados como imagen y puntos destacados), estados con nuevo formato (bandas de sección, totales, filas con línea fina, total general en azul), carátula con filete dorado y la hoja Indicadores con **semáforo** (formato condicional) y referencia por indicador. Opciones nuevas en el diálogo de exportación: «Resumen ejecutivo con gráficos» y «Análisis vertical (% sobre activo / ingresos)». **ExcelJS ya viene incluido dentro de index.html** (comprimido, unos 340 KB; el archivo pasa de ~1.6 MB a ~1.97 MB), así que el Excel profesional ya no depende de internet ni del CDN; si el navegador no pudiera descomprimirlo, se intenta el CDN y, como último recurso, el Excel básico. Probado en Chromium real (PDF y Excel con el CDN bloqueado), con LibreOffice (recalculo de fórmulas sin diferencias) y con 36 combinaciones de opciones. Limitaciones: los gráficos del Excel son una imagen del momento de la exportación (ExcelJS no crea gráficos nativos); los umbrales del semáforo son referencias orientativas de uso común. No se agregaron rutas de Firebase.
- **Estados Financieros: sumatoria («Total …») en cada grupo con detalle (22da iteración).** Reporte del usuario (literal): "por favor faltan sumatorias". Los grupos con subcuentas mostraban su importe en la línea del encabezado y no tenían una línea de total al final del detalle. Ahora, cuando el detalle está visible (nivel Intermedio/Completo), el grupo muestra un encabezado sin importe, sus cuentas y una línea «Total <grupo>» con la sumatoria, en pantalla, PDF y Excel (en el Excel es una fórmula SUM viva, con esquema plegable). En nivel Resumido, donde el detalle no se muestra, el grupo conserva su importe en una sola línea. Los totales de sección (corriente / no corriente, total activo, pasivo, patrimonio, total pasivo y patrimonio, utilidad) no cambian. Verificado con recálculo en LibreOffice (428 cifras sin diferencias) y 36 combinaciones de opciones. No se agregaron rutas de Firebase.
- **Estados Financieros: se respeta el signo digitado en planes propios (23ra iteración).** Reporte del usuario (literal): "la cuenta 1010306 no es en negativo, no se porque esta en negativo… es mi plan propio, mas bien si es activo y es negativo que respete lo que yo ponga, si es pasivo siempre es negativo salvo si yo le pongo con signo contrario igual patrimonio". Causa: la marca «Contra (−)» forzaba el valor a negativo (`-Math.abs`) sin importar lo digitado. Ahora, en planes propios o manuales (origen distinto de NIIF/Supercías), todas las cuentas suman con el signo que el usuario digita (positivo suma, negativo resta) en cualquier tipo —activo, pasivo, patrimonio, ingresos, costos y gastos—, y la marca «Contra» no altera el signo. En los planes predefinidos NIIF y Supercías la marca «Contra» sigue restando siempre (se digita en positivo). Verificado: caja -300 en plan propio suma -300; con la marca contra y +300 suma +300; en Supercías con contra y +300 resta. No se agregaron rutas de Firebase.
- **Estados Financieros: imprimir/exportar solo cuentas con valor (24ta iteración).** Pedido del usuario (literal): "que tambien tenga la opcion de imprimir en excel y pdf solo las cuentas con valor mayor a cero". Nueva casilla «Solo cuentas con valor (ocultar las que están en cero)» en el diálogo de exportación (Excel y PDF; `efFiltrarSoloConValor`). Oculta las cuentas y grupos cuyo importe es cero en todos los periodos seleccionados, junto con sus encabezados y totales de grupo; los totales de sección y el total general se conservan. Se ocultan solo los ceros: una cuenta con valor negativo sigue apareciendo. En el Excel las filas quedan ocultas (no eliminadas), por lo que las fórmulas siguen intactas. Verificado con recálculo en LibreOffice sin diferencias. No se agregaron rutas de Firebase.
- **Estados Financieros: editar nombre y eliminar cuentas desde la tabla de valores (25ta iteración).** Pedido del usuario (literal): "permite que pueda editar el nombre de las cuentas o eliminarlas". La tabla de valores del periodo (donde se digitan los importes) ahora tiene el nombre de cada cuenta —de detalle y de grupo— como campo editable y un botón ✕ para eliminar la cuenta (con confirmación; si es un grupo, elimina también sus subcuentas y sus valores). Reutiliza `efEditarCampo` y `efEliminarCuenta`, así que el cambio se refleja en el plan, los estados, el PDF y el Excel y se autoguarda. (La tabla del plan de cuentas ya permitía ambas cosas.) No se agregaron rutas de Firebase.
- **Estados Financieros: excluir cuentas de los estados — cuentas de orden 9x (26ta iteración).** Reporte del usuario (literal): "cuando imprimo esta bien hasta costo de ventas, pero de alli aparece uno que dice total activo y hay codigos con 90, eso que no vaya". Causa: el importador asigna por defecto el tipo «Activo» a las cuentas cuyo código empieza en 9 (cuentas de orden / cierre, que no pertenecen a los estados), por lo que aparecían y sumaban en el Total Activo. Ahora cada cuenta tiene la casilla **«Excl.»** en la tabla del plan: una cuenta excluida (y todas sus subcuentas) se oculta y no suma en el estado en pantalla, el PDF ni el Excel (ni en el cuadre ni en los indicadores), y deja de aparecer en la tabla de valores; los datos digitados no se pierden. Al importar un plan, las cuentas con código 9x sin tipo definido (y las llamadas «cuentas de orden») se marcan solas como excluidas. En un plan ya guardado hay que marcar la casilla «Excl.» en la cuenta raíz (p. ej. «9» o «90»): sus subcuentas la heredan. Marca nueva `excluir` dentro de cada cuenta del plan; se guarda con el plan, sin rutas de Firebase nuevas.
- **PDF de Estados Financieros: paginación estable en estados largos (27ma iteración).** Reporte del usuario (con foto de la vista de impresión de ALTATEN): la parte final del estado (desde el Total Activo hacia abajo: Patrimonio, totales, notas, firmas y el inicio del Estado de Resultados) salía desordenada —secciones sin sus cuentas y el encabezado del siguiente estado encimado sobre las firmas—. Causa probable: los estados con cientos de filas usaban grupos `<tbody>` con `break-inside: avoid`, que el motor de impresión de Chrome no puede cumplir cuando un grupo es más alto que la página y puede encimar o perder filas al paginar. Ahora el PDF usa un único cuerpo de tabla (opción `plano` de `efTablaEstadoHTML`) y solo evita cortar filas individuales; el bloque de notas y firmas sigue sin partirse. Verificado en Chromium con un plan real de 450 cuentas (balance de ALTATEN, 16 páginas, cada sección con sus cuentas y el Estado de Resultados en página propia). La pantalla no cambia. No se agregaron rutas de Firebase.
- **Área Bancaria: plan de cuentas propio y exportación profesional (19na iteración).** Reporte en español del usuario (literal): "en el area bancaria quiero utilizar mi plan de cuentas propio pero no se actualiza y no puedo utilizar, tambien al bajar a excel crea un formato profesional para entrega al igual que pdf". Causas confirmadas por reproducción: el encabezado «Código» con tilde no se reconocía; la importación agregaba en vez de reemplazar; el tipo quedaba en Activo por defecto (sin nivel ni corriente); solo se leía la primera hoja y los archivos sin encabezado perdían la primera fila; un CSV con «;» y comas decimales se partía mal; los totales sumaban grupo más detalle (doble conteo); Firebase rechaza claves con «.», «#», «$», «[», «]» o «/», por lo que los valores de cuentas con código tipo 1.1.01 nunca se guardaban; comillas en nombres rompían los controladores en línea; códigos duplicados se pisaban; y el autoguardado podía escribir en otra empresa. Ahora: asistente de importación (.xlsx/.xls/.csv/.txt o pegado, selector de hoja, detección de encabezado o «sin encabezados», columnas por sinónimos con ajuste manual, vista previa con Código·Nombre·Tipo·Nivel·Corriente·Padre, modo Reemplazar (por defecto, con confirmación) o Agregar, avisos de duplicados, nombres vacíos y huérfanas) con inferencia de tipo, nivel y corriente; jerarquía por código (grupo = suma de hijas, solo las hojas se editan, el valor propio antiguo de un grupo se usa solo si no hay hijas y se marca con ⚠); tabla del plan jerárquica con búsqueda, filtro, + subcuenta, eliminar rama y cambio de tipo por rama; las claves de valores se codifican con %XX al guardar y se decodifican al cargar (los datos anteriores cargan igual); «Plan activo» y `planOrigen` se guardan en el mismo documento; plantilla .xlsx descargable. Exportación: Excel con ExcelJS (carga diferida desde cdnjs; si no hay internet se genera el Excel básico con SheetJS y un aviso) con hojas Carátula, Estado de Situación Financiera, Estado de Resultados Integral, Indicadores y Plan de Cuentas, fórmulas SUM vivas, fila de verificación del cuadre, niveles de agrupación según el nivel de detalle, hasta 5 períodos con columnas de variación, firmas, notas y configuración de impresión A4; PDF profesional por ventana de impresión (portada, jerarquía, comparativo, control de saltos de página, firmas y pie con páginas). El Excel del Flujo Produbanco (`pfExportarExcel`) usa los mismos ayudantes `abx*` con los mismos datos y hojas más una carátula. Formulario «Datos de presentación» por empresa. La Conciliación SRI no se tocó. No se agregaron rutas de Firebase.

- **Corrección: los puentes de las diferencias siempre se abren (18va iteración).** Reporte en español del usuario (literal): "la diferencia de 613055k no se abre el puente". En la interfaz no existe ningún formato «k»: los importes salen como 613.055,37, así que «613055k» es probablemente un error de tipeo de una cifra de ese orden. Casos concretos que estaban rotos: (1) si faltaba una fuente (p. ej. el registro de compras) la sección de liquidaciones de viaje lanzaba un error interno, se descartaban las 9 secciones sin avisar y el Panorama y el navegador quedaban vacíos (sin puente en ninguna parte); (2) tocar una fila del Panorama o una tarjeta solo cambiaba de sección: no abría ni desplazaba hasta el puente; (3) el puente solo aparecía si había partidas por documento: una diferencia sin descomponer (o de Nómina, Formularios, Mayores o Integridad) no mostraba nada; (4) el único control para expandir una partida era un enlace pequeño, sin `aria-expanded`; (5) los errores al armar las secciones se tragaban. Ahora: cada fila del Panorama, tarjeta del navegador, indicador KPI, enlace «Ver en el puente», verificación de la lista y fila del índice de puentes abre el puente correspondiente (toda la fila es el objetivo, también con teclado y toque, con flecha que rota y `aria-expanded`); cada comparación es un puente plegable cuyo estado queda guardado y sobrevive a repintados, recálculos y autoguardado; si una diferencia no se puede descomponer se muestra igualmente con las dos cifras, la diferencia con signo, «Diferencia sin explicar» por el monto completo y la guía de qué revisar o cargar; toda verificación con alerta de Formularios, Mayores, Integridad, Nómina e Importaciones tiene su puente; los importes NaN o infinitos se muestran como 0,00; y hay una frontera de errores visible (aviso con la sección y el motivo, más `console.error`) en cada puente, cada sección y el armado completo, que además conserva las 9 secciones mínimas. Los números del motor y de las verificaciones no cambian. No se agregaron rutas de Firebase.
- **Rediseño: ⚖️ Conciliación SRI vs Mayores organizada por secciones (17ma iteración).** Pedido en español del usuario (literal):
  "no me siento contento con la información, siento que esta desordenada. Creo que debemos ir por compras y vemos la diferencia en
  compra, ventas y ver la diferencia en venta, retenciones y ver la diferencia en retenciones, tambien las excepciones deben ser mas
  claras, porque no se detalla bien de que se trata la excepción, y si se suman o restan al final. La recomendaciones hay que hacer
  igual por cada parte, compras, ventas, retenciones, etc. Que se pueda ver la información detallada de la diferencia para buscar el
  porqué con las respectivas recomendaciones como esta ahora". Solo cambia la presentación: las verificaciones, los parsers y todos
  sus números son los mismos (probado: KPI, checks y recomendaciones idénticos a la 16ta).
  - **Panorama + navegador.** Arriba, una fila por parte (Compras, Ventas, Retenciones de renta, Retenciones de IVA, Importaciones, Nómina,
    Liquidaciones de viaje, Formularios, Mayores, Integridad) con Fuente A, Fuente B, Diferencia, Por resolver, estado y %; debajo, tarjetas
    de sección con estado y monto (las que no tienen datos muestran ⏳ y lo que hay que cargar). Cada verificación existente cuelga de
    exactamente una sección.
  - **Página de sección con estructura fija:** (a) encabezado con las dos cifras comparadas y su origen; (b) **puente de la diferencia**:
    Diferencia total (A − B) → una fila por partida con ¿Qué es?, ¿Suma o resta? (frase con dirección y signo), qué hacer, nº de documentos,
    base, IVA, efecto (±) y «queda por explicar», seguido de «explicada», «por resolver» y «sin explicar» y una línea de cierre
    («Totalmente conciliado» cuando no queda nada); cada partida se expande a sus documentos (proveedor, fecha, bases, IVA, total, efecto y
    causa probable); (c) recomendaciones de la sección con enlace «Ver en el puente»; (d) «Ver detalle de la comparación»: las verificaciones
    originales (por tipo de comprobante, código, base…), el Cuadre de bases y los puentes A/B/C (dentro de Compras). Los documentos ya
    explicados en el puente no se repiten en las verificaciones del detalle.
  - **Convención única de signos:** Diferencia = Fuente A − Fuente B; una partida + aumenta la diferencia (A queda por encima de B) y una
    partida − la reduce (A queda por debajo de B). Compras usa A = SRI recibidos y B = ATS de la empresa (sin viaje).
  - **Etiquetas:** «documentos propios» → «Compras emitidas por la propia empresa» (liquidaciones de compra y reembolsos cuya clave de acceso
    lleva el RUC de la empresa; el SRI solo lista como recibidos los emitidos por terceros); «documentos físicos» → «Documentos físicos o preimpresos
    (no electrónicos)» (autorización de 10 dígitos). Las diferencias de conteo (cód. 332: 113 vs 119; tipo 41: 13 vs 12) salen como notas
    «no suman ni restan importe». Sin códigos técnicos en pantalla.
  - **Resumen y Recomendaciones:** Panorama + recomendaciones agrupadas por sección (Compras, Ventas, Retenciones de renta, Retenciones de IVA,
    Importaciones, Nómina, Viaje, Formularios, Mayores, Integridad), ordenadas por prioridad y monto, más lo pendiente de datos.
  - **Impresión y Excel** siguen la misma estructura: Panorama → un bloque por sección (cifras, puente con signos, notas, recomendaciones);
    hojas Excel Panorama, Compras, Ventas, Retenciones, Importaciones, Nómina e IESS, Viaje (puente), Formularios, Mayores, Integridad y
    Recomendaciones (por sección), además de las hojas de detalle anteriores.
  - **Datos reales (FURCHETSA, viaje separado, cabecera sin conciliar):** Compras ATS↔SRI: A 92.200,25 − B 94.112,84 = −1.912,59 = explicadas −1.922,42
    (propias −762,83; físicas −1.196,03; anulado con NC +36,46; redondeos −0,02) + por resolver +9,83 (PECMANOIL +10,00 con IVA, nota de débito −0,17)
    + sin explicar 0,00. Las cinco con «dos bases» (49,54) salen como resueltas e informativas. Verificado con un cálculo independiente en Python.

- **Cambio: la cabecera del ATS ya no se concilia (16ta iteración).** Pedido en español del usuario (literal): "considera algo
  adicional, la cabecera en el ats es diferente que el talon y el xml porque ahora se pone facturas electronicas y ya no es
  necesario cuadrar el encabezado". La verificación «Coherencia interna del XML: totalVentas y ventas por establecimiento» y su
  recomendación ya no se evalúan por defecto: no cuentan en el KPI, el % de cuadre, los ❌/⚠️ ni las recomendaciones. Ajuste nuevo
  **«Conciliar cabecera del ATS»** (por empresa, desactivado por defecto; campo `conciliarCabecera` en la ruta de configuración
  existente) para periodos anteriores o casos sin facturación electrónica. La tarjeta del ATS muestra una línea gris: «Cabecera del
  ATS: totalVentas X — no se concilia…». El cabecero solo alimentaba esa verificación: ventas ATS vs talón, ATS vs reporte contable,
  casilleros de ventas del 104 y el cuadre de bases usan el detalle de ventas, nunca totalVentas/ventasEstablecimiento. Con los
  archivos reales: 47 verificaciones (antes 48), ❌ 4 → 3 (✅ 24, ⚠️ 4, ⏳ 16), % de cuadre 75 → 77,4; nada más cambia.

- **Nuevo: cuadre de bases compuestas y tabla «Cuadre de bases / puente» en ⚖️ Conciliación SRI vs Mayores (15ta iteración).**
  Pedido en español del usuario (literal): "en la diferencia de 49.54 revisa porque tienen dos bases 15% y otro porcentaje,
  revisalo por favor, tambien en resumen cuadralo con gastos de viaje y estas otras bases para comparar que ya este cuadrado".
  - **Diagnóstico de los 5 comprobantes (49,54).** Eran comprobantes con **dos bases**: el archivo de recibidos del SRI trae en
    `VALOR_SIN_IMPUESTOS` solo la base con IVA, mientras que `IMPORTE_TOTAL` incluye además un cargo **sin IVA** (servicio/propina
    del 10 % u otro) que el ATS y el registro contable llevan en la base 0 %. Por documento (cargo sin IVA = IMPORTE_TOTAL − IVA −
    VALOR_SIN_IMPUESTOS): 001-001-000118210 (RUC 0993372383001) 19,67; 002-002-000011489 (1716185457001) 3,15; 001-001-000024646
    (1793181694001) 8,06; 002-002-000035054 (0993381020001) 6,83; 001-002-000071991 (1792489970001) 11,83. En los cinco, base
    compuesta e IVA coinciden exactamente entre SRI, ATS, registro y reporte: no eran errores.
  - **Se compara igual con igual.** Cada comprobante lleva un vector de bases (≠ 0 %, 0 %, no objeto, exenta, otros sin IVA,
    base total = total − IVA, IVA, total). Los comparativos SRI/registro/ATS/reporte usan la **base compuesta**; las diferencias
    de composición salen como informativas («Dos bases: el SRI muestra solo una», «Composición distinta entre fuentes») con una
    columna **Causa probable** y una mini-tabla por fuente (base ≠ 0 % / 0 % / no objeto / exenta / otros / IVA) en la pantalla,
    la impresión y el Excel (hojas «Excepciones» y «Composición de bases»). El centavo de redondeo del SRI se conserva (el total
    del SRI cuadra exacto: 92.200,25).
  - **Validación del IVA por documento.** Se calcula la tarifa implícita (IVA ÷ base ≠ 0 %); si no es la configurada se informa
    «tarifa distinta» (p. ej. 12 %, 5 %) o «tarifas mezcladas» (p. ej. 15 % + 0 %). Nuevo ajuste **«Otras tarifas de IVA conocidas»**
    (por empresa, en ⚙️ Ajustes; guardado en la ruta de configuración existente, campo `tarifasOtras`; predeterminado 5, 8, 12, 13, 14).
    Solo cambia la clasificación informativa, nunca la diferencia en dólares. Hallazgo aparte: 13 comprobantes de un mismo
    proveedor (RUC 0990005737001) salen con tarifa efectiva 12 % en el ATS: conviene revisarlos.
  - **Corrección genuina con la separación apagada.** SRI vs registro y SRI vs ATS pasan de 391,89 a **342,35** (−49,54: antes se
    comparaba una sola columna de base). Con la separación encendida pasan de 58,41 a **8,87** (8,70 PECMANOIL sin registrar + 0,17 nota de
    débito). Fuera de eso, con la separación apagada el estado y la diferencia de las demás verificaciones son idénticos a la 14va;
    se añaden 6 verificaciones nuevas del grupo 3c, por lo que el KPI pasa de 38 a 44 verificaciones.
  - **Resumen: «🧮 Cuadre de bases / puente».** Filas: compras totales (todos los sustentos) → (−) liquidaciones de viaje (05) → (=)
    compras a nombre de la empresa → base ≠ 0 % / 0 % / no objeto / exenta / otros sin IVA / base total / IVA / total. Columnas: ATS,
    Talón SRI, Reportes contables, Registro de compras, SRI recibidos y Diferencia, con estado ✅ / ⚠️ / ❌ por línea. Debajo: cierre
    (diferencia SRI − ATS = explicada por partidas + excepciones pendientes identificadas), **residuo no explicado (0,00)**, lista de
    documentos pendientes, reembolsos (cód. 41: ATS vs reporte vs registro) e importaciones (libro de importaciones vs filas DAU del
    registro vs formulario 104, casilleros 513+514+515 y 523+524+525). Más abajo, los puentes detallados: A (ATS ↔ SRI), B (registro ↔ ATS ↔
    reporte) y C (retenciones renta/IVA ↔ talón ↔ sistema). Cada partida es «explicada» (propios, físicos, anulados con NC, composición,
    redondeos, DAU) o «pendiente» (excepción real) y cada documento cae en una sola partida, por lo que la identidad aritmética es exacta al centavo.
    Va también en el informe impreso y en el Excel (hoja «Cuadre de bases»).
  - **Firebase:** sin rutas nuevas (solo el campo `tarifasOtras` dentro de `conciliacion_sri_config`); `reglas_firebase_completas.json` no cambia.

- **Nuevo: liquidaciones de viaje (sustento 05) aparte en ⚖️ Conciliación SRI vs Mayores (14va iteración).** Pedido en
  español del usuario (literal): "por favor en las facturas con sustento 05 son liquidaciones de viaje y no estan a
  nombre de la empresa no va a cuadrar con el sri, ponlas aparte como liquidaciones de viaje para que pueda cuadrar con
  el detalle de compras del sri". Los documentos con **código de sustento 05** se separan de la comparación con los
  comprobantes recibidos del SRI y se muestran/controlan como un bloque propio **🧳 Liquidaciones de viaje (sustento 05)**.
  - **Interruptor** «Separar liquidaciones de viaje (sustento 05)» (activo por defecto; por empresa). Apagado, todo se
    comporta exactamente como en la 13va iteración (probado: mismos KPI, líneas, excepciones y recomendaciones).
  - **Cómo se reconocen** (prioridad): marca manual del documento (botón «🧳 Es viaje» / «↩ Quitar» en las excepciones y en
    la tarjeta) > lista de proveedores/cédulas de empleados > texto del tipo de documento (p. ej. «viaje») > sustento 05
    (el del **ATS** manda para los documentos que están en el ATS; los del registro de compras y del reporte contable se
    cruzan por RUC + secuencial; si el documento no está en el ATS se usa la columna de sustento del propio reporte o
    registro, que el lector ahora captura cuando existe). Las reglas están en la tarjeta (⚙️ Reglas de clasificación).
  - **Dos vistas.** (i) Compras a nombre de la empresa (sin 05): SRI vs registro, SRI vs ATS, registro vs ATS y ATS vs
    reporte contable por tipo de documento; los 05 no se reportan como «registrado sin comprobante en el SRI». (ii) Bloque
    de liquidaciones de viaje: documentos, base 0%, base ≠ 0%, IVA y retenciones (ATS), con su propio grupo **3b** de 4
    verificaciones: **puente** (compras ATS todos los sustentos − viaje 05 = compras comparables con el SRI; el total sigue
    cuadrando con el talón, que incluye todo), ATS vs reporte contable, ATS vs registro de compras (documentos de un solo
    lado) y coherencia de la clasificación (sustento distinto entre sistema y ATS, 05 que sí figuran en el SRI, marcas).
    Las comparaciones de retenciones con el resumen del sistema y los formularios 103/104 siguen sobre el total de
    compras. Recomendación nueva (con puente y texto prudente: respaldo con comprobantes de empleados, IVA solo como
    crédito si la norma vigente lo permite; no es asesoría legal).
  - **Pantalla/exportación.** Tarjeta en las pestañas Conciliación y Resumen (tabla por fuente, puente y listado de
    documentos), sección en Imprimir/PDF, hoja **«Liquidaciones de viaje»** en el Excel y filas del puente en «Resumen».
  - **Persistencia sin rutas nuevas** (misma regla de `conciliacion_sri` / `conciliacion_sri_config`; `reglas_firebase_completas.json`
    no cambia): interruptor y reglas en la configuración por empresa; marcas manuales en la fuente `viaje` del periodo.
  - **Hallazgo con los archivos reales de septiembre 2026:** en el ATS hay 47 de 167 líneas con sustento 05 (base 0% 261,40;
    base ≠ 0% 182,08; IVA 27,31; 38 facturas, 9 notas de venta; 32 de PANAVIAL), todas en el registro de compras y en el
    reporte contable y **ninguna** en los recibidos del SRI. De los 39 «registrados sin comprobante en el SRI» (333,65), 38
    eran sustento 05 (333,48; IVA 27,31): la diferencia SRI vs registro baja de 391,89 a 58,41 (PECMANOIL 8,70 sin registrar
    + 0,17 de una nota de débito con sustento 05 en el reporte y otro código en el ATS + 49,54 en 5 diferencias de base).
    Reembolsos 13 vs 12 y código 332 113 vs 119 **no** dependen del 05.
  - **Pruebas:** motor contra un cálculo independiente en Python de los mismos archivos (47 documentos clave por clave),
    puente exacto, interruptor apagado = resultados previos, reglas/marcas con un registro sin columna de sustento,
    pantalla (jsdom), persistencia con recarga, solo lectura, impresión y Excel. Los datos reales no están en la app.
- **Nuevo: ⚖️ Conciliación SRI vs Mayores (13va iteración).** Pedido en español del usuario (literal): "dentro de la app
  quiero que crees una area de conciliacion SRI mayores, aqui te voy a enviar los formularios 103 y 104 del sri y los
  mayores del sistema contable. No siempre los mayores tienen el mismo formato. Con esto por favor crea un mecanismo
  para revisar que los mayores cuadren con los formularios y genera un resumen detallado de lo que cuadra y no cuadra
  y las recomendaciones". Área nueva en el menú (**⚖️ Conciliación SRI vs Mayores**, clave de permiso `conciliacion_sri`,
  aparece sola en Administración de Usuarios), por **empresa y periodo (mes)**, con 4 sub-pestañas.
  - **Arquitectura.** Todo el módulo vive en `index.html` (funciones con prefijo `csri*`, sin dependencias nuevas:
    reutiliza pdf.js y SheetJS que ya estaban cargados). Capas: (1) lectores de fuentes → (2) importador de mayores
    agnóstico al formato → (3) mapeo de cuentas a conceptos → (4) motor determinista de verificaciones (sin IA, sin
    estimaciones) → (5) recomendaciones por reglas → (6) resumen, impresión y Excel. El estado en memoria sobrevive a
    cambios de pestaña y re-renders; se autoguarda en Firebase con debounce de 1,5 s y se carga al abrir.
  - **Pestaña 📥 Fuentes** (cada una muestra una tarjeta «✓ cargado» con un resumen; admite arrastrar y soltar):
    ATS (XML) · talón resumen del ATS (PDF, con ingreso manual si no se puede leer) · reportes contables IMPUESTOS
    (.xls/.xlsx: Detalle de Ventas/Compras y Resumen de retenciones) · importaciones (.xlsx; detecta los marcadores
    «(CAS.504)/(CAS.524)») · comprobantes recibidos del SRI + registro de compras contable (pueden venir en dos hojas
    del mismo Excel: se detecta cuál es cuál y se puede cambiar de hoja) · consolidado IESS (PDF, con ingreso manual) ·
    **formularios 103/104** (cuadrícula de casilleros editable, o carga de PDF/XML/Excel donde se leen los pares
    casillero/valor; al lado de cada casillero se muestra el valor **esperado** derivado del ATS/IESS/importaciones) ·
    **mayores contables**.
  - **Mayores en cualquier formato.** Se detecta automáticamente: fila de encabezado (por sinónimos, también de dos
    niveles), columnas (fecha, asiento, detalle, debe/haber, monto con signo, columna Tipo D/H, saldo, saldo
    inicial/final, deudor/acreedor), la cuenta (título por bloques «Cuenta: …», una columna de cuenta, o una cuenta por
    hoja con el nombre de la hoja), formato numérico (1.234,56 / 1,234.56, negativos entre paréntesis o con signo al
    final), fechas en texto o serie de Excel, mayores que traen solo saldo (se derivan los movimientos), convención
    de saldo deudor/acreedor y el caso «balance de comprobación» (una fila por cuenta). Excel, CSV/TXT y PDF con texto.
    Antes de importar hay un **asistente**: resumen del formato detectado, vista previa de la hoja y un selector por
    campo para corregir la columna, fila del encabezado, formato de números y qué signo es débito; el resultado se
    recalcula al instante. Los ajustes se pueden guardar como **perfil de formato por empresa** (se aplica solo
    cuando el encabezado de un archivo futuro coincide con la firma del perfil).
  - **Pestaña 🔗 Mapeo de cuentas.** Cada cuenta del mayor se asigna a un concepto (ventas gravadas/0%, IVA en
    ventas, IVA en compras, importaciones, retenciones de IVA por %, retención en la fuente por código del ATS,
    IESS, sueldos, reembolsos…). Hay sugerencias automáticas por nombre de cuenta (revisables) y se guarda por empresa
    para los siguientes periodos. Incluye ajustes (tolerancias, tarifa de IVA) y el **catálogo de casilleros editable**.
  - **Pestaña ⚖️ Conciliación — catálogo de 38 verificaciones** (estado ✅ cuadra / ⚠️ diferencia menor / ❌ no cuadra /
    ⏳ sin datos; tolerancia predeterminada $0,05 por línea y $1,00 agregada; cada una con detalle de líneas y
    excepciones desplegables): **1. ATS vs talón** (compras por tipo, ventas, retenciones de renta y de IVA,
    retenciones recibidas, anulados, cabecera, periodo/RUC, recálculo de IVA y retenciones, fechas, duplicados) ·
    **2. ATS vs reportes del sistema** (compras, ventas, retenciones por código, IVA) · **3. Documentos** (SRI vs
    registro contable vs ATS, por RUC + secuencial; clasifica como informativos los propios, físicos, anulados y notas
    de venta) · **4. Importaciones** (vs libro de compras/DAU y vs IVA) · **5. Formulario 104** (ventas, compras,
    importaciones, retenciones, crédito tributario/factor de proporcionalidad) · **6. Formulario 103** (bases, valores,
    totales, coherencia, nómina 302/352 contra IESS, códigos sin casillero) · **7. Mayores** (integridad,
    duplicados, asientos descuadrados, naturaleza de saldo, movimientos fuera del periodo, mayor vs esperado, mayor vs
    formulario).
  - **Pestaña 📝 Resumen y Recomendaciones.** KPIs, lo que no cuadra (con las principales excepciones), lo que cuadra,
    lo pendiente de datos y recomendaciones con severidad (alta/media/baja) y monto. **Imprimir / PDF** (usa
    `bpAbrirVentanaImpresion` con la nueva opción `banco:'neutro'`: sin logo ni colores de banco; el resto de módulos
    no cambia) y **Exportar Excel** real (.xlsx) con las hojas Resumen, Verificaciones, Detalle de líneas, Excepciones,
    Recomendaciones, ATS por código, Retenciones por código y Mayores normalizados.
  - **Rutas nuevas en Firebase (⚠️ agregar a las reglas de Realtime Database; ya están en
    `reglas_firebase_completas.json`):** `conciliacion_sri/{DATOS_UID}/{empresaId}/{AAAA-MM}/{ats|talon|rep|imp|sri|libro|iess|form|mayores|meta}`
    (cada fuente se guarda como **un solo texto JSON**, para evitar problemas con claves y arreglos) y
    `conciliacion_sri_config/{DATOS_UID}/{empresaId}` (mapeo de cuentas, perfiles de formato, catálogo editable,
    tolerancias). Misma regla que `banco_borradores_auto` pero con el permiso `areas/conciliacion_sri` (lectura si no
    es `sin_acceso`; escritura solo con `completo`). Los usuarios de solo lectura ven pero no cargan ni guardan.
  - **Privacidad / límites.** Del IESS se guardan solo totales (sin nombres ni cédulas). De los mayores se guardan
    como máximo ~8.000 movimientos por periodo (prioridad a las cuentas ya mapeadas); el resto de cuentas queda con
    sus totales del archivo y se avisa con la etiqueta «solo totales». El archivo original nunca se sube.
  - **⚠️ Casilleros — verificar.** La numeración de casilleros del catálogo (104: 401/411/421, 500–563, 609, 721–731,
    799…; 103: 302/352 … 343/393, 3440/3940, 349/399, 499) se armó de memoria y de los marcadores del propio
    archivo de importaciones (504/524); **no se tuvo a la vista un formulario 103/104 real**, así que cada fila marcada
    «verificar» (confianza media) debe compararse con el formulario vigente del SRI. El catálogo es editable desde la
    pestaña Mapeo de cuentas y la nota aparece en el propio módulo. Tampoco se probó con un mayor real del sistema
    contable de la empresa: los 11 formatos sintéticos de las pruebas cubren los casos descritos arriba, y el
    asistente permite corregir cualquier formato que no se detecte bien.
  - **Pruebas (jsdom + el script real de `index.html` + SheetJS):** lectores contra los archivos reales de un cliente
    (ATS vs talón, retenciones vs Resumen, compras vs Detalle de Compras, importaciones, REVISION_SRI, IESS);
    importador de mayores con 11 formatos sintéticos + balance de comprobación; recarga desde Firebase simulado
    (mismas cifras y KPIs), aislamiento por empresa y modo solo lectura. Los datos reales del cliente solo se usaron
    en las pruebas; **no están dentro de la aplicación**.
- **Nuevo: enviar el Flujo de Caja Produbanco al Flujo de Caja de Banco Pacífico con una casilla (12va iteración).**
  Pedido en español del usuario (literal): "los datos del flujo de caja que hice en produbanco si yo pongo un
  check envialos al flujo de banco pacifico". En **📈 Flujo de Caja Proyectado Produbanco** (debajo de la
  verificación de consistencia) hay una tarjeta verde con la casilla **"☑ Enviar estos datos al Flujo de Caja de
  Banco Pacífico"** (id `pf-enviar-pacifico`, apagada por defecto, **por empresa**). Se guarda en el MISMO estado
  `pfEstadoPorEmpresa` y por tanto en el borrador existente `banco_produbanco_flujo_borrador` (sin rutas nuevas;
  `reglas_firebase_completas.json` no cambia). Al marcarla: toast "Datos enviados al flujo de Banco Pacífico" y,
  mientras siga marcada, cada recálculo (`pfRecalcularTodo` → `pfProgramarSyncPacifico`, debounce 400 ms) escribe en el
  **borrador de Pacífico** de la misma empresa (`abGetBorrador('pacifico', empresa)`, ruta existente
  `banco_borradores_auto`), así sobrevive a cambio de pestaña y recarga. Regla: mientras esté activa, los campos
  vinculados se sobrescriben con Produbanco y en Pacífico quedan **de solo lectura**, con la etiqueta
  "🔗 vinculado a Produbanco" y un banner "Datos tomados del Flujo Produbanco — 6 años, actualizado hh:mm". Al
  desmarcarla se deja de sincronizar y los últimos valores copiados quedan editables. Lo que el usuario escribió en
  Pacífico fuera de los campos vinculados (premisas, tablas de préstamos, nombre del cliente) nunca se toca. El
  vínculo vive en el borrador de Pacífico como claves planas `_pfLink`/`_pfLinkTs`/`_pfLinkNota`, por eso al abrir
  Pacífico primero tras una recarga ya se ve el estado correcto (aplicado en `pintarDocsBancoPacifico` después de
  `abRestaurar` y antes de `bpFlujoCajaLive`, vía `bpAplicarVinculoProdubanco()`). El envío es por empresa: aunque se
  cambie de empresa dentro del debounce, el cálculo pendiente se escribe en la empresa editada. Las funciones `ab*`
  (`abGetBorrador`/`abGuardarBorrador`/`abCargarBorradorSiHaceFalta`) ganaron un parámetro opcional de empresa
  (retrocompatible). **Mapeo** (Pacífico = Año 1 mensual + Años 2-5 por % de crecimiento; Año 1 = año base Produbanco
  con su año real vía `pfAnioReal`):

  | Campo Pacífico (Guía Flujo de Caja) | Origen Produbanco |
  |---|---|
  | `fc2-saldoinicial` | Saldo inicial de caja del año base (`pf-in-2025-saldoInicialCaja`) |
  | `fc2-ing-m1..m12` Ingresos por Ventas | Total ingresos operacionales del año base mes a mes (recaudaciones + otros ingresos operacionales; base caja) |
  | `fc2-costo-m1..m12` Costos de Ventas | Proveedores nacional + exterior, mes a mes |
  | `fc2-gasto-m1..m12` Gastos Adm. y Ventas | Gastos administrativos + ventas + personal + otros operativos + impuestos + participación trabajadores + otros egresos operacionales, mes a mes |
  | `fc2-ing-crec` / `fc2-costo-crec` / `fc2-gasto-crec` | Tasa compuesta equivalente entre el año base y base+4 de cada serie anual (0 si el valor inicial o final no es positivo) |
  | `fc2-aportes-monto` / `-mes` | Aporte de accionistas (total anual del año base) / mes de mayor movimiento |
  | `fc2-creditoing-monto` / `-mes` | Préstamos bancarios recibidos (total anual) / mes de mayor movimiento |
  | `fc2-capex-monto` / `-mes` | Obras de infraestructura + compra de activos fijos + compra de inversiones permanentes (total anual) / mes de mayor egreso |

  **No mapeado (y por qué):** sexto año de Produbanco (base+5; Pacífico solo tiene 5 años — se avisa en la nota visible
  bajo la casilla); tablas de préstamos 1-3 de Pacífico (las calcula con amortización francesa propia desde monto/tasa/plazo,
  Produbanco solo trae capital/intereses mensuales ya calculados); venta de activos/inversiones, préstamos de accionistas,
  dividendos, otros capital/intereses y cartas de crédito (Pacífico no tiene fila equivalente); recuperación de cartera de
  apertura (ya está dentro de los ingresos); cliente y las 4 premisas de texto. Aproximaciones declaradas: Años 2-5 de
  Pacífico siguen un crecimiento compuesto único (los años intermedios de Produbanco, con % propios por año, no se
  replican exactamente; el Año 5 sí coincide con base+4), y aportes/crédito/capex se concentran en un solo mes porque
  Pacífico admite un único monto y mes por concepto. Con esta base de caja, el flujo operacional del Año 1 de Pacífico
  coincide con el flujo neto operacional del año base de Produbanco. Limitación: la sincronización ocurre mientras el
  Flujo Produbanco está abierto (sus cifras se calculan desde la pantalla); si se edita en otro lado no hay recálculo.

- **Corregido: Flujo de Caja Proyectado Produbanco — "pusimos la opcion de no imprimir año
  base y si esta imprimiendo" (11va iteración).** Reporte en español del usuario (literal,
  con captura de pantalla): "ahora quiero imprimir y pusimos la opcion de no imprimir año base
  y si esta imprimiendo mira". Al imprimir con el checkbox "Incluir año base (AÑO) en la
  impresión" **desmarcado**, la tabla "Estado de Resultados Proyectado — Comparativo" seguía
  mostrando la columna del año base (ej. "2026 (Base)") en el documento impreso.
  - **Causa raíz confirmada por reproducción (jsdom, con y sin la traducción de año base de la
    8va iteración):** `pfContenidoCompletoHTML(emp, incluirBase)` (la función que arma el
    contenido de "🖨 Imprimir todo") tomaba las 2 tablas-resumen de 6 años — "📊 Resumen Anual
    Comparativo" (`#pfResumenAnualCont`) y "Estado de Resultados Proyectado — Comparativo"
    (`#pfEstadoResultadosTodosCont`, y también la tarjeta de detalle `#pfERDetalleCont`, que
    desde la 10ma iteración renderiza la misma tabla de 6 años) — vía `pfSnapshotHTML()`, es
    decir copiando literalmente el `innerHTML` YA RENDERIZADO en pantalla. Ese render en
    pantalla (`pfRecalcularTodo()` → `pfEstadoResultadosTodosHTML(erTodos)` /
    `pfResumenAnualHTML(r)`) **siempre** itera las 6 posiciones de `PF_TODOS_ANIOS` (año base +
    5 proyectados) sin excepción — ninguna de las 2 funciones aceptaba siquiera un parámetro
    `incluirBase`, así que el checkbox de impresión jamás se les comunicaba: el snapshot que se
    incrustaba en el documento impreso era el mismo sin importar si el checkbox estaba marcado o
    no. El comentario previo en el código (que decía que estas 2 tablas "se mantienen intactos a
    propósito, porque son tablas-resumen de los 6 años") describía el síntoma como si fuera una
    decisión de diseño, pero en realidad nunca existió ninguna lógica de exclusión de columna
    para estas 2 tablas — era simplemente el bug.
  - **Fix:** `pfEstadoResultadosTodosHTML(erTodos, incluirBase)` y `pfResumenAnualHTML(r,
    incluirBase)` ahora aceptan un 2º parámetro opcional (por defecto `true`, así que el uso en
    pantalla —`pfRecalcularTodo()`, que nunca pasa este argumento— no cambia en nada); cuando se
    pasa `incluirBase=false`, ambas funciones filtran `PF_TODOS_ANIOS` a solo `PF_PROJ_YEARS`
    (excluyen la posición/año 2025=base) tanto en el encabezado de columnas como en cada fila.
    `pfContenidoCompletoHTML()` ya no hace `pfSnapshotHTML()` de estas 2 tablas: en su lugar
    vuelve a calcular `r = pfCalcular()` / `erTodos = pfCalcularEstadoResultadosTodos(r.anios)` y
    llama directamente a `pfResumenAnualHTML(r, incluirBase)` / `pfEstadoResultadosTodosHTML(erTodos,
    incluirBase)` (usada tanto para la tarjeta de detalle como para el comparativo), pasándoles el
    valor real del checkbox. El resto del documento (tablas mensuales por año, Índices
    Financieros) no se tocó: sigue siendo snapshot del DOM como antes, sin cambios de
    comportamiento.
  - **Título dinámico:** se agregó `pfRangoAniosHTML(incluirBase)`, que devuelve
    `"<añoBase>-<añoFinal>"` cuando `incluirBase=true` o `"<primerAñoProyectado>-<añoFinal>"`
    cuando es `false` (ej. con año base 2026: "2026-2031" vs "2027-2031") — usado en los títulos
    `<h4>` de "Resumen Anual Comparativo" y "Estado de Resultados Proyectado (— Comparativo)"
    dentro del documento impreso, mismo patrón que ya usaba la sección del detalle mensual del
    año base (que se omite/incluye por completo según el checkbox).
  - **Verificado con reproducción jsdom** (antes y después del fix, con año base = 2025
    default y año base = 2026 escenario exacto del usuario): con `incluirBase=false` el fix
    elimina por completo la columna "(Base)" de ambas tarjetas de Estado de Resultados en los 2
    escenarios de año base (antes del fix la columna seguía presente en los 4 casos probados:
    confirma que se reprodujo el bug exacto reportado); con `incluirBase=true` ambas tarjetas
    siguen mostrando los 6 años correctamente en los 2 escenarios (sin regresión).

- **Corregido: Flujo de Caja Proyectado Produbanco — "el estado de resultados solo me sale del
  2027 me debe salir de todos los años" (10ma iteración).** Reporte en español del usuario
  (literal, con el año base ya cambiado a 2026 en la conversación previa): "el estado de
  resultados solo me sale del 2027 me debe salir de todos los años". Causa raíz confirmada por
  reproducción (jsdom, con y sin la traducción de año base de la 8va iteración):
  - Dentro de la pestaña "📅 Años Individuales" existe una tarjeta "📊 Estado de Resultados
    Proyectado (derivado 100% del Flujo de Caja)" (`pfEstadoResultadosHTML`/`#pfERDetalleCont`),
    **distinta** de la tabla de la pestaña "📊 Resumen Comparativo" (`#pfEstadoResultadosTodosCont`,
    que sí usa `pfCalcularEstadoResultadosTodos`/`PF_TODOS_ANIOS` y ya mostraba los 6 años
    correctamente — este bug NO la afectaba). Esa primera tarjeta estaba **hardcodeada a
    exactamente 2 columnas** (año base + el PRIMER año proyectado) vía
    `pfPintarEstadoResultados(y2025, y2026)` → `pfCalcularEstadoResultados(y2025, y2026)`
    (firma de 2 parámetros, nunca iteraba `PF_PROJ_YEARS`/`PF_TODOS_ANIOS`). Esto es un **bug
    preexistente, NO una regresión de la 8va/9na iteración**: ya existía con el año base en su
    valor original 2025 (mostraba "2025 (Base)" / "2026 (Proyectado)", solo 2 de 6 años) — nadie
    lo notó porque "2026" ahí coincidía casualmente con el primer año proyectado "de verdad". Al
    mover el año base a 2026 (`pfAnioReal`), esa 2ª columna pasó a rotularse "2027 (Proyectado)",
    y por eso el usuario ve literalmente "solo... 2027". La misma limitación de 2 columnas existía
    también en la hoja de Excel `ESTADO DE RESULTADOS` (vía el mismo `pfCalcularEstadoResultados`),
    mientras que la hoja `ESTADO RESULT. <base>-<base+5>` (comparativo) ya estaba correcta.
  - **Fix:** se eliminó el pintado de 2 columnas fijas. `pfPintarEstadoResultados(anios)` ahora
    recibe el objeto `anios` completo (los 6 años), calcula con
    `pfCalcularEstadoResultadosTodos(anios)` y reusa `pfEstadoResultadosTodosHTML(erTodos)` —
    la MISMA función que ya renderizaba correctamente el comparativo — para repintar
    `#pfERDetalleTablaCont` (nuevo contenedor interno de la tarjeta, reemplaza los antiguos
    spans fijos `pf-er-2025-*`/`pf-er-2026-*`). `pfRecalcularTodo()` ahora calcula `erTodos` una
    sola vez y lo reutiliza para ambas tarjetas (detalle y comparativo) — ya no se calcula dos
    veces. En el Excel, la hoja `ESTADO DE RESULTADOS` se regeneró con los 6 años (misma fuente
    `erTodos`) en vez de los 2 fijos; la hoja comparativa no se tocó (ya estaba bien). No se
    modificó la cadena de cálculo (`pfCalcularAnio`/`pfCalcularAnioAuto`) ni el motor `anios`: los
    datos de los 5 años proyectados siempre existieron correctamente, era puramente un bug de
    render (la tarjeta de detalle nunca pintaba más de 2 columnas).
  - **Verificado con reproducción jsdom:** con año base = 2025 (valor original) la tarjeta de
    detalle pasó de 2 columnas ("2025 (Base)"/"2026 (Proyectado)") a 6 columnas idénticas a las
    del comparativo ("2025 (Base)" .. "2030 (Proy.)"); con año base = 2026 (escenario exacto del
    usuario) pasó de 2 columnas ("2026 (Base)"/"2027 (Proyectado)") a 6 columnas ("2026 (Base)"
    .. "2031 (Proy.)"), con valores numéricos idénticos fila por fila a la tabla comparativa —
    confirmando que no es una regresión en los datos, solo en lo que se mostraba.

- **Corregido: Área Bancaria — "también los otros campos del área bancaria se borran y no se
  guardan" (9na iteración).** Reporte en español del usuario (literal): "tambien los otros
  campos del area bancaria se borran y no se guardan". Se auditó, sub-sección por sub-sección,
  el flujo guardar/cargar de las 5 partes de Área Bancaria (Bancos, Flujo de Caja simple,
  Documentos Banco Pacífico, Informe Básico Produbanco, Flujo de Caja Proyectado Produbanco,
  Estados Financieros) trazando el código real (no por suposición), con el siguiente resultado:
  - **Bancos** y **Flujo de Caja simple** (pestañas "Bancos"/"Flujo de Caja"): YA guardaban y
    cargaban correctamente — cada acción (agregar banco/línea/hipoteca, "Calcular y guardar
    proyección") escribe de inmediato a Firebase, y la pestaña recarga desde Firebase
    (`cargarBancos`/`cargarFlujoCaja`) cada vez que se abre. El reporte del usuario no aplica a
    estas 2 sub-secciones.
  - **📄 Documentos Banco Pacífico** (5 formatos) y **📋 Informe Básico Produbanco**: **bug real
    confirmado** — `pintarDocsBancoPacifico()`/`pintarDocsBancoProdubanco()` reconstruían el
    formulario completo (`cont.innerHTML = ...`) **cada vez que se volvía a entrar a esa pestaña**
    (cambiar a otra pestaña de Área Bancaria y volver, cambiar de empresa y volver, o recargar la
    página/reabrir sesión) — y, a diferencia de "Flujo de Caja Proyectado Produbanco" (que ya
    tenía desde la 6ta iteración un mecanismo de estado en memoria, `pfEstadoPorEmpresa`), estas 2
    secciones no tenían NINGÚN mecanismo que capturara lo tecleado antes de llegar a presionar su
    botón "✅ Terminar y Guardar" — cualquier dato a medio llenar se perdía apenas ocurría ese
    repintado. Causa raíz exacta: ninguna de las dos funciones leía nada de Firebase al abrirse
    (solo cargaban el HISTORIAL de documentos ya finalizados, vía `cargarDocsBancoPacifico`/
    `cargarDocsBancoProdubanco`, que es un registro aparte) ni conservaban nada en memoria entre
    repintados.
  - **📊 Estados Financieros**: **bug real confirmado**, de una naturaleza distinta y más sutil —
    SÍ existía estado en memoria (`efPlanCuentas`/`efEstados`, mutado directamente por los
    `oninput`/`onchange` de cada celda), por lo que cambiar entre los 5 "estados" (periodos) o
    editar el plan de cuentas no se perdía DENTRO de esa misma pestaña. Pero
    `pintarEstadosFinancieros()` volvía a ejecutar incondicionalmente
    `efPlanCuentas = datos.planCuentas; efEstados = ...` (el resultado de `cargarEstadosFinancieros()`,
    una lectura fresca de Firebase) **cada vez que se entraba a esta pestaña**, incluso si ya
    había ediciones sin guardar en memoria de una visita anterior en la misma sesión — es decir,
    cambiar a otra pestaña de Área Bancaria (p.ej. a "Bancos") y volver a "Estados Financieros"
    pisaba cualquier cambio no guardado explícitamente con "💾 Guardar plan de cuentas"/"💾
    Guardar valores" con la última versión ya guardada en Firebase (o con nada, si nunca se había
    guardado).
  - **📈 Flujo de Caja Proyectado Produbanco**: se confirmó el diagnóstico ya adelantado por la
    investigación previa (ver 6ta/7ma/8va iteración abajo): `pfEstadoPorEmpresa` sobrevivía a un
    cambio de pestaña/empresa DENTRO de la sesión, pero nunca se escribía a Firebase salvo al
    presionar "✅ Terminar y Guardar" (que además guarda un snapshot de HISTORIAL para
    ver/imprimir, no un borrador recuperable) — y no existía ningún código que leyera ese estado
    de vuelta al reabrir la pestaña. Recargar la página, cerrar sesión, o simplemente no haber
    presionado ese botón todavía, perdía absolutamente todo lo tecleado (año base incluido).
  - **Selector de empresa de Área Bancaria** (`empresaBancariaSeleccionada`/
    `cambiarEmpresaBancaria`): no tiene bug propio — ya estaba diseñado para aislar datos por
    empresa (cada `cargarXXX(empresaId)` ya filtra por empresa). El riesgo real estaba en que las
    4 sub-secciones de arriba, al no tener su propio estado por empresa, podían (en el caso de
    Documentos Banco Pacífico/Informe Básico Produbanco) mezclar visualmente el prellenado de
    nombre/RUC de una empresa con el formulario de otra si se cambiaba de empresa sin guardar
    — igual se corrige con el mismo arreglo de abajo, que aísla todo por empresa.
  - **Arreglo aplicado — autoguardado real, no solo "pedir que no se olvide guardar"**: se eligió
    la opción (a) pedida por el reporte (autoguardado con debounce) en vez de solo mejorar la UI
    del botón explícito, porque esta app no tenía ningún patrón de autoguardado ya establecido
    que replicar (se buscó expresamente antes de decidir: no hay ningún `debounce`/`autosave`
    previo en el resto de la app, fuera de Área Bancaria) — así que se diseñó uno nuevo, genérico,
    reutilizando SIEMPRE los mismos ids de campo que ya usa cada botón "Terminar y Guardar"/
    "Guardar" existente (no se tocó ningún id ni la lógica de cálculo de ninguna sección):
    - **Documentos Banco Pacífico** e **Informe Básico Produbanco**: nuevo módulo genérico
      (`abGetBorrador`/`abCapturarInput`/`abRestaurar`/`abProgramarAutoguardado`/
      `abGuardarBorrador`/`abCargarBorradorSiHaceFalta`), con el mismo patrón ya probado de
      `pfEstadoPorEmpresa` (un solo listener delegado de `'input'` sobre el contenedor raíz de
      cada sección, captura por empresa+sección), pero además persistido con debounce (~1.5s tras
      la última tecla) a la ruta nueva `banco_borradores_auto/${DATOS_UID}/${empresaId}/${areaKey}`
      y recuperado la PRIMERA vez que se abre esa sección para esa empresa en la sesión (si ya
      hay algo en memoria de esta sesión, eso gana — nunca se pisa un tecleo más reciente con una
      carga de red más lenta). La restauración ocurre DESPUÉS de los prellenados de referencia
      (`bpPrefillEmpresaEnDocs`/`pbPrefillDatos2024`), para que una edición real del usuario
      siempre gane sobre un valor de referencia — mismo criterio que `pfRestaurarEstado()`. Se
      agregó además un texto discreto ("Los cambios... se autoguardan automáticamente...") al
      tope de cada sección para que quede claro que ya no depende solo de recordar presionar el
      botón final.
    - **Estados Financieros**: se agregó una caché en memoria por empresa (`efCachePorEmpresa`)
      que `pintarEstadosFinancieros()` consulta PRIMERO — si ya hay algo en memoria de esta
      sesión para la empresa actual, se usa esa referencia (viva, se sigue mutando igual que
      antes) en vez de volver a leer de Firebase y pisarlo; además se agregó autoguardado real
      con debounce (`efProgramarAutoguardado()`, que llama a la MISMA `guardarEstadosFinancieros()`
      que ya usaban los botones "Guardar") enganchado a los mismos `oninput`/`onchange` que ya
      mutan `efPlanCuentas`/`efEstados` (plan de cuentas, etiqueta de periodo, valor de cada
      cuenta) y a las funciones que reemplazan el arreglo completo (plan predefinido NIIF/
      Supercías, importar CSV/Excel, agregar/eliminar cuenta o periodo).
    - **Flujo de Caja Proyectado Produbanco**: se extendió el mecanismo YA existente
      (`pfEstadoPorEmpresa`/`pfCapturarEstadoInput`/`pfCambiarAnioBase`) con autoguardado real a
      Firebase (`pfProgramarAutoguardado`/`pfGuardarBorrador`, debounce ~1.5s) hacia la ruta nueva
      `banco_produbanco_flujo_borrador/${DATOS_UID}/${empresaId}`, y una carga
      (`pfCargarBorradorSiHaceFalta`) que se ejecuta al inicio de `pintarPFFlujoProdubanco()`,
      **ANTES** de construir el `innerHTML` de la pantalla (no después, como el resto de valores)
      — esto es crítico: `pfGetAnioBase()`/`pfAnioReal()` se leen varias veces DENTRO de esa misma
      plantilla (título, aviso, encabezado del año base), así que cargar el año base restaurado
      DESPUÉS de pintar hubiera reproducido exactamente el mismo bug de desincronización ya
      corregido en la 8va iteración. No se tocó `pfCapturarEstadoInput` en lo que respecta a la
      exclusión de `"pf-anio-base"` de la captura genérica (sigue solo escribiéndose desde
      `pfCambiarAnioBase`, que ahora también dispara el autoguardado).
  - **Verificado con 5 simulaciones Node/jsdom del motor completo de la app** (cargando el
    `<script>` real de `index.html` dentro de un `vm` con un Firebase simulado en memoria, sin
    copiar/reescribir ninguna función): (1) el módulo genérico `ab*` — tecleo → autoguardado real
    a Firebase tras el debounce → sobrevive un cambio de pestaña dentro de la sesión → sobrevive
    una recarga completa simulada (estado en memoria vaciado a propósito, luego restaurado
    exclusivamente desde el Firebase simulado); (2) el borrador de Flujo de Caja Produbanco
    (año base + celdas mensuales) sobrevive una recarga completa simulada; (3) el render completo
    de `pintarPFFlujoProdubanco()` tras una recarga simulada confirma que el `<input>` del año
    base Y las etiquetas derivadas ("años proyectados...") quedan sincronizados en el mismo año
    restaurado (2028 en la prueba, con "proyectados 2029-2033" correctamente derivado) — sin
    reproducir el bug de la 8va iteración; (4) Estados Financieros: una cuenta agregada sin
    presionar "Guardar" sobrevive tanto un cambio de pestaña dentro de la sesión como una recarga
    completa simulada (tras esperar el debounce); (5) aislamiento por empresa: escribir en el
    mismo campo para la empresa A y luego para la empresa B, cambiando de una a otra, nunca
    mezcla ni pisa los datos de la otra (ni en memoria ni en los 2 nodos separados de Firebase).
  **Ruta nueva en Realtime Database**: `banco_borradores_auto` (borradores de Documentos Banco
  Pacífico e Informe Básico Produbanco) y `banco_produbanco_flujo_borrador` (borrador de Flujo de
  Caja Proyectado Produbanco) — mismo patrón `$uid` que las demás; si tu proyecto no usa la regla
  comodín `$other` de administrador, agrega estas 2 rutas a las reglas de Realtime Database.

- **Corregido: Flujo de Caja Proyectado Produbanco — el recuadro "📅 Año Base de esta
  proyección" quedaba desincronizado del resto de la pantalla tras cambiarlo (8va iteración).**
  Reporte (con captura de pantalla): tras cambiar el año base, el `<input id="pf-anio-base">`
  mostraba un año distinto al que mostraban, en la MISMA pantalla, el texto de ayuda justo debajo
  ("...años proyectados automáticamente: **AAAA-AAAA**") y el encabezado del panel "⚙️ Supuestos /
  Porcentajes — Año Base AAAA" — es decir, dos lecturas del mismo valor (`pfGetAnioBase()`)
  divergiendo dentro de un mismo repintado, algo que en teoría no debería poder pasar porque TODAS
  esas etiquetas (incluido el atributo `value` del propio input) se generan dentro de la MISMA
  plantilla de `cont.innerHTML` en `pintarPFFlujoProdubanco()`, en una sola pasada síncrona. Se
  reprodujo la causa exacta con una simulación Node/jsdom del motor completo de esta herramienta
  (ver detalle abajo) ANTES de tocar nada, siguiendo el protocolo de este archivo: cambiar el año
  base tecleando dígito por dígito (como realmente teclea un usuario) reproducía, de forma 100%
  determinística, una desincronización real entre el input y las etiquetas derivadas — la causa
  raíz: `pfCapturarEstadoInput()` (el listener delegado de `'input'` que guarda en vivo, tecla por
  tecla, cada celda `pf-in-.../pf-pct-...` en el estado en memoria por empresa — ver 6ta iteración
  abajo) incluía también, a propósito, el id `"pf-anio-base"` en esa captura genérica. Como el
  navegador dispara el evento `'input'` en CADA tecla ANTES del evento `'change'` que finalmente
  invoca `pfCambiarAnioBase()`, para el momento en que esa función corría, el valor NUEVO que el
  usuario acababa de teclear ya estaba escrito en `pfEstadoActualRef()['pf-anio-base']` — el MISMO
  lugar del que `pfCambiarAnioBase()` lee `anterior = pfGetAnioBase()` para decidir si de verdad
  hubo un cambio. Es decir, `anterior` ya no reflejaba el año base previo realmente vigente, sino
  el año que el usuario acababa de escribir — por lo que `if(nuevo === anterior) return;` se
  cumplía y la función salía **sin repintar nada**, dejando en pantalla el último repintado
  realmente exitoso (con las etiquetas del año base ANTERIOR), mientras que el propio `<input>` —
  que nadie volvió a tocar porque el repintado nunca ocurrió — seguía mostrando en el DOM lo que el
  usuario tecleó. Fix: `pfCapturarEstadoInput()` ya NO incluye `"pf-anio-base"` en su captura
  genérica por tecleo (solo sigue capturando `pf-in-*`/`pf-pct-*`, las ~330 celdas de datos, igual
  que antes); el año base sigue guardándose en el mismo estado en memoria por empresa, pero
  EXCLUSIVAMENTE dentro de `pfCambiarAnioBase()`, en el momento correcto (ya comparado contra el
  valor anterior real). Con eso, `anterior` vuelve a reflejar fielmente el último año base
  repintado, la función repinta cuando corresponde, y el `<input>` y todas las etiquetas derivadas
  (texto de años proyectados, encabezado de Supuestos, etc.) quedan siempre leyendo la misma
  fuente de verdad. Verificado con una simulación Node/jsdom del motor completo de esta
  herramienta: cambio de año base tecleando dígito por dígito (el escenario que de verdad
  reproduce el bug — asignar el valor final de un solo golpe, sin disparar los eventos `'input'`
  intermedios, NO lo reproducía), recarga completa de página simulada (reiniciando el script desde
  cero, dado que el estado en memoria de esta herramienta nunca se persiste a Firebase — solo el
  historial de flujos guardados vía "Terminar y Guardar" se persiste), cambio de pestaña dentro de
  Área Bancaria y vuelta, y cambio de empresa y vuelta (cada empresa conserva su propio año base,
  sin mezclarse con el de otra) — en todos los casos el `<input>` y las etiquetas derivadas
  quedaron sincronizados antes y después del fix (antes del fix, solo el primer escenario —
  cambiar el año base tecleando — fallaba, exactamente como en el reporte).

- **Nuevo: Flujo de Caja Proyectado Produbanco — Año Base editable (7ma iteración).** El reporte
  anterior ("no puedo cambiar el año base") se había diagnosticado — correctamente, ver el bullet
  de la 6ta iteración abajo — como que el valor tecleado en una celda del año base no se conservaba
  al repintar. Una vez corregido eso, el usuario aclaró el pedido real: no existía ningún control
  en la UI para elegir CUÁL año es el año base — estaba fijo en 2025 (con los 5 años proyectados
  fijos en 2026-2030) para siempre, lo cual ya no tiene sentido una vez pasado ese año. Se agregó
  un control "📅 Año Base de esta proyección" (un `<input type="number" id="pf-anio-base">`) al
  tope de la pestaña, justo encima del formulario de supuestos/tablas. Internamente, los ids/claves
  de esta herramienta (`pf-in-2025-...`, `pf-pct-2026-...`, `PF_PROJ_YEARS=[2026..2030]`, etc.)
  se mantienen como **posiciones fijas** (no fue necesario ni seguro renombrar ~330 ids ni la
  cadena de cálculo compuesta `pfCalcular`/`pfCalcularAnioAuto`): la posición 2025 sigue siendo el
  "año base" y 2026-2030 los "5 años proyectados", pero la función `pfAnioReal(posicion)` traduce
  cada posición al año REAL que corresponde según el año base elegido (`pfGetAnioBase() + (posicion
  - 2025)`), y se usa en vez del número fijo en absolutamente todas las etiquetas visibles al
  usuario: títulos de tarjeta, encabezados de tabla (Resumen Comparativo, Estado de Resultados
  Comparativo, Índices Financieros), encabezados/pies de impresión (todo, por año individual, y
  resumen), nombres de hoja y encabezados de columna del Excel exportado, el reporte de
  verificación de consistencia, y la descripción guardada en el historial. El año base elegido se
  guarda en el MISMO estado en memoria por empresa del fix anterior (`pfEstadoPorEmpresa` bajo la
  clave de id `"pf-anio-base"`), así que cambiar de pestaña/empresa y volver lo conserva, y se
  guarda a Firebase automáticamente junto con el resto de los campos de este formulario (es un
  `<input>` más dentro de `#pfDocsRoot`, así que `terminarYGuardarPF()` ya lo incluye sin cambios).
  Si ya hay cifras digitadas para el año base actual, cambiar el año pide confirmación (no se
  pierde nada — las cifras quedan en los mismos ids internos — pero el usuario debe saber que
  pasarán a mostrarse bajo la etiqueta del año nuevo). Si una empresa nunca eligió un año base,
  por defecto se usa el año real actual (`new Date().getFullYear()`), no 2025. Los valores de
  referencia reales de la hoja de trabajo (`pfPrefillDatosReales`/`PF_DEF2025`/`PF_PCT_DEFAULTS`)
  ahora solo se precargan cuando el año base elegido es efectivamente 2025 **y** la empresa
  coincide con Alta Tensión Altaten S.A. — para cualquier otro año base, o cualquier otra empresa,
  el formulario nace en blanco/cero, igual que antes. Verificado con una simulación Node/jsdom del
  motor completo de esta herramienta (cambio de año base con y sin datos previos, cancelar/
  confirmar el diálogo, cambio de empresa y vuelta, y el gating del prefill real 2025/ALTATEN).

- **Corregido: Flujo de Caja Proyectado Produbanco — "no puedo cambiar el año base" y "si paso
  de pestaña se pierde la información" (6ta iteración).** Se reportaron dos bugs que, tras leer
  de punta a punta el motor completo de esta herramienta (`pfCalcularAnio`, `pfRecalcularTodo`,
  `pfCambiarVistaAnios`, `pintarPFFlujoProdubanco`, etc.), resultaron tener **una misma raíz
  común**: esta herramienta no tenía ninguna fuente de estado en memoria — su único "estado" era
  el propio DOM — y `pintarPFFlujoProdubanco()` reconstruye TODO ese DOM desde cero
  (`cont.innerHTML = ...`) cada vez que se la invoca, lo cual ocurre no solo al entrar por
  primera vez sino **cada vez que se cambia de pestaña dentro de Área Bancaria** (Bancos / Flujo
  de Caja / Documentos Banco Pacífico / Informe Básico Produbanco / Flujo Proyectado Produbanco /
  Estados Financieros — incluso al volver a pulsar la pestaña YA activa) y cada vez que se
  cambia de empresa. Lo único que sobrevivía a ese reinicio era `pfPrefillDatosReales()`, que
  solo rellena, para UNA empresa específica, un juego de valores de REFERENCIA fijos — nunca lo
  que el usuario tecleó. Por eso cualquier edición en el año base 2025 (o en los % de los años
  proyectados) que no se hubiera guardado explícitamente con "Terminar y Guardar" se perdía en
  el siguiente repintado: eso es exactamente lo que se reportaba como "no puedo cambiar el año
  base" (la celda editable SÍ aceptaba el tecleo — no estaba deshabilitada ni de solo lectura, y
  `pfRecalcularTodo()` no la sobrescribía en cada tecla — pero el valor desaparecía apenas algo
  disparaba un repintado completo) y como "si paso de pestaña se pierde la información" (el
  mismo repintado, disparado explícitamente al cambiar de pestaña). Se confirmó con una
  simulación Node/jsdom que reproduce la app completa: escribir en una celda del año base
  funcionaba perfecto de forma aislada, pero cambiar de pestaña y volver (o re-seleccionar la
  misma empresa) borraba el valor recién tecleado. **Arreglo**: una única fuente de verdad en
  memoria (`pfEstadoPorEmpresa`, separada por empresa para no mezclar datos entre empresas
  distintas al cambiar de una a otra) que se actualiza en cada tecleo mediante delegación de
  evento `'input'` sobre el contenedor (`pfCapturarEstadoInput`, sin tener que tocar los ~330
  atributos `oninput=` de cada celda individual), y que `pintarPFFlujoProdubanco()` usa para
  **restaurar** esas ediciones en vivo (`pfRestaurarEstado()`) cada vez que reconstruye su HTML
  — con prioridad sobre los valores de referencia precargados: si el usuario ya tecleó algo
  (incluso dejar una celda vacía a propósito), eso es lo que se restaura; los valores de
  referencia solo rellenan lo que el usuario nunca tocó. Con esto, los cambios de pestaña dentro
  de Área Bancaria, la navegación entre "Años Individuales"/"Resumen Comparativo"/"Índices
  Financieros", y colapsar/expandir una tarjeta de año ya NO borran datos sin guardar; solo se
  sigue perdiendo lo no guardado si se cambia explícitamente de empresa (se mantiene aislado por
  empresa, por diseño) o se navega a otra sección de la app fuera de Área Bancaria por completo.

- **Corregido: Flujo de Caja Proyectado Produbanco — filas de gasto en $0.00 mensual y "Imprimir
  todo" mostrando solo un año (5ta iteración).** Dos bugs reales encontrados y corregidos tras
  leer el motor de cálculo/impresión completo de punta a punta:
  (1) **Gastos Administrativos, Gastos de Ventas, Gastos de Personal, Otros Gastos Operativos,
  Impuestos, Participación Trabajadores y Otros Egresos Operacionales aparecían en $0.00 en
  TODAS las celdas mensuales de los años proyectados (2026-2030)**, aunque el TOTAL de cada fila
  y el resto de la cadena (TOTAL EGRESOS OPERACIONALES, FLUJO NETO OPERACIONAL, etc.) sí
  reflejaban su aporte correctamente — comprobado a mano en Node: para 2030, Gastos
  Administrativos calcula $51,064.21/mes (base 2025 de $43,600 compuesto por el % de
  crecimiento propio de cada año 2026→2030), y el TOTAL anual mostrado en pantalla ($612,770.54)
  ya reflejaba ese valor, pero la celda mensual mostraba "$0.00". Causa raíz: `pfPintarAnio()`
  pintaba el TOTAL anual de estas 9 filas (`pfSetTxt` sobre `pf-out-{año}-{rubro}-tot`) pero
  **nunca llamaba a `pfUpdateMonthly()`** para ellas (a diferencia del resto de filas, que sí se
  pintan mes a mes) — quedó así desde el refactor que convirtió 2026 al mismo cálculo 100%
  automático que 2027-2030. Arreglado agregando `pfUpdateMonthly(year,k,y[k])` a esas 9 filas,
  igual que el resto; para el año base 2025 (donde son `<input>` editables, no celdas de
  salida) la llamada es un no-op seguro, igual que ya ocurría con "ventas".
  (2) El botón **"🖨 Imprimir todo"** podía terminar mostrando solo el último año impreso
  individualmente (p.ej. 2030) en vez del documento completo de 6 años. El generador de
  contenido (`pfContenidoCompletoHTML`) en sí mismo es correcto — se verificó con un script
  Node/jsdom que simula la app completa con datos reales y confirma que siempre incluye los 6
  encabezados (2025 Base + 2026-2030) con su tabla mensual completa cada uno, sin importar qué
  tarjetas estén colapsadas en pantalla. La causa real está en `bpAbrirVentanaImpresion()`
  (compartida por TODOS los botones de impresión de la app): no comprobaba si
  `window.open()` tuvo éxito. Si el navegador bloquea o difiere la apertura de una ventana
  nueva — algo común cuando se hacen varios clics de impresión seguidos, p.ej. "Imprimir 2030"
  de una tarjeta individual y enseguida "Imprimir todo" —, `window.open()` devuelve `null` y el
  `win.document.write(...)` siguiente lanzaba una excepción silenciosa (no visible para el
  usuario): no se abría ninguna ventana nueva y la ÚLTIMA ventana de impresión que sí se había
  logrado abrir (p.ej. la del año 2030) seguía siendo lo único visible en pantalla, dando la
  falsa impresión de que "Imprimir todo" solo había impreso ese año. Arreglado con un chequeo
  explícito (`if(!win){ toast/alert de aviso; return; }`) y un `win.focus()` tras escribir el
  documento, para que la ventana de impresión correcta siempre quede al frente. Validado con
  Node/jsdom: `node --check` sobre el `<script>` extraído, sin funciones duplicadas, todos los
  `onclick/onchange/oninput` con su función definida, contenido de impresión completo con los 6
  años presentes y con valores mensuales no-cero coincidiendo con el cálculo manual, y la cadena
  de cascada por año (cambiar el % de 2028 no afecta 2026/2027, sí afecta 2029/2030) intacta.

- **Nuevo (6ta iteración): paridad del panel 2025, verificación automática de consistencia y
  pestaña de Índices Financieros — Flujo de Caja Proyectado Produbanco.**
  (1) **Panel "⚙️ Supuestos / Porcentajes — Año Base 2025"** ahora muestra, además de los 4 %
  de composición (contado, prov. nacional, prov. exterior, crédito directo), un bloque
  informativo en vivo "% de Gastos sobre Ventas — 2025" con el total anual y el % sobre Ventas
  de los mismos 7 rubros de gasto que 2026-2030 muestran como "% de crecimiento" (Gastos
  Administrativos, de Ventas, de Personal, Otros Gastos Operativos, Impuestos, Participación
  Trabajadores, Otros Egresos Operacionales). 2025 no tiene un "% de crecimiento" propiamente
  dicho porque es el año base con montos mensuales reales digitados a mano (no existe un "2024"
  dentro de esta herramienta del cual crecer — se revisó `pbPrefillDatos2024`, que carga datos
  2024 para el Informe Básico de otra sub-sección, y no aporta montos mensuales de flujo de caja
  utilizables aquí); en su lugar se calculó el ratio real de cada rubro sobre Ventas 2025, que
  además sirve de referencia razonable al decidir el % de crecimiento de 2026. Esto resuelve el
  reclamo "en el 2025 no aparece todos los porcentajes": ahora TODOS los años muestran el mismo
  tipo de panel de Supuestos/Porcentajes con las mismas 7 categorías de gasto, con la única
  diferencia lógica de que en 2025 es informativo/calculado (montos ya reales) y en 2026-2030 es
  editable (define cuánto crece cada rubro).
  (2) **Verificación automática de consistencia (`pfValidarFlujo()`).** Proceso 100%
  determinístico (no es una llamada a IA — no hay backend propio para eso en esta app estática)
  que recalcula, de forma independiente A PARTIR DE LAS CELDAS YA RENDERIZADAS EN PANTALLA (no
  del objeto interno que las generó), cada total/subtotal del flujo de los 6 años: Recaudaciones
  = Contado + Rec. Cartera; TOTAL INGRESOS/EGRESOS OPERACIONALES = suma de sus componentes;
  FLUJO NETO OPERACIONAL = Ingresos − Egresos; lo mismo para Inversión, Financiamiento, FCF y
  Flujo Neto Generado; Flujo Acumulado = Flujo Generado + Saldo Inicial, y Saldo Inicial(mes) =
  Acumulado del mes anterior; columna TOTAL = suma de los 12 meses para 39 filas distintas
  (detectaría de inmediato el mismo tipo de bug corregido en la iteración anterior); rangos de
  %, incluida una advertencia de "posible error de escala" si un % de crecimiento luce como un
  error de digitación (ej. "374" en vez de "3.74"); saldo de caja implausiblemente negativo
  (advertencia); y la cadena de crecimiento interanual de ventas (Ventas(año) = Ventas(año-1) ×
  (1+% propio), verificado al centavo). Se ejecuta automáticamente en cada recálculo, mostrando
  una insignia persistente ("✅ Flujo consistente" / "⚠️ N inconsistencias detectadas"), y bajo
  demanda con el botón **"✅ Verificar Consistencia del Flujo"**, que abre un reporte detallado
  (esperado vs. actual, año/mes/concepto). Validado con Node/jsdom contra los datos reales por
  defecto (0 inconsistencias, 0 advertencias) y, deliberadamente, corrompiendo celdas del DOM
  (total mensual, columna TOTAL anual, cascada de ventas, % de crecimiento con error de escala):
  el validador detectó las 4 corrupciones sin excepción. De paso, al construir este validador se
  encontró y corrigió un bug real gemelo al de la iteración anterior: las 12 filas de
  Inversión/Financiamiento (Venta de Activos Fijos, Aporte Accionistas, Préstamos Bancarios,
  etc.) tampoco pintaban sus 12 celdas mensuales en los años proyectados (solo el TOTAL) —
  corregido en `pfPintarAnio()` con el mismo patrón ya usado para los 9 rubros de gasto.
  (3) **Nueva pestaña "📐 Índices Financieros"** (junto a "📅 Años Individuales" y "📊 Resumen
  Comparativo"): tabla comparativa 2025-2030 con Liquidez/Flujo (Flujo Neto Operacional, margen
  de caja operativa, cobertura de gastos operativos, días de cartera aproximados), Rentabilidad
  desde el Estado de Resultados enlazado (márgenes Bruto/Operacional/Neto, Costo de Ventas/
  Ventas), Estructura de Costos (cada rubro de gasto como % de Ventas y como % del Total de
  Egresos Operacionales), Crecimiento interanual (Ventas, Utilidad Operacional, Utilidad Neta) y
  Financiero (Gastos Financieros, Cobertura de Intereses) — con botón de impresión propio
  (horizontal) e incluida como hoja "INDICES FINANCIEROS" en el Excel exportado. NO se calculan
  índices de apalancamiento tipo Deuda/Patrimonio ni un Ciclo de Conversión de Efectivo completo
  porque esta herramienta no registra saldos de Balance General ni plazos de pago a proveedores
  — se documenta esa omisión en la propia pestaña en vez de inventar cifras. Verificado a mano
  en Node contra los datos reales por defecto: Margen Bruto 2025, Margen Operacional 2026,
  Gastos Administrativos/Ventas 2025, % Crecimiento de Ventas 2027, Días de Cartera 2025 y
  Cobertura de Gastos Operativos 2025 coinciden al cuarto decimal con el cálculo manual
  independiente.

- **Mejorado: Flujo de Caja Proyectado Produbanco — impresión configurable por año y Resumen
  Comparativo en pestaña propia (4ta iteración).** Tres refinamientos sobre la herramienta:
  (1) el botón **"🖨 Imprimir todo"** ahora respeta un checkbox **"Incluir año base (2025) en
  la impresión"** (activado por defecto) — al desmarcarlo, el documento impreso completo omite
  la tabla mensual detallada de 2025 pero conserva el Resumen Anual Comparativo y el Estado de
  Resultados Comparativo (que sí muestran 2025 como columna de referencia); (2) cada tarjeta de
  año (2025 base y 2026-2030 proyectados) tiene ahora su propio botón **"🖨️ Imprimir [año]"**
  que abre una ventana de impresión con SOLO la tabla mensual de ese año y un encabezado
  profesional (empresa + período Enero-Diciembre del año); (3) el **"📊 Resumen Anual
  Comparativo 2025-2030"** se movió a su propia sub-pestaña **"📊 Resumen Comparativo"**
  (junto a "📅 Años Individuales", mismo patrón de pestañas `doc-tab`/`doc-content` que el resto
  de la app), con su propio botón de impresión que genera un documento aparte (horizontal) con
  solo la tabla comparativa y el Estado de Resultados Comparativo — sigue actualizándose en vivo
  igual que antes. Ninguno de estos cambios tocó el motor de cálculo (`pfCalcular`,
  `pfCalcularAnioAuto`, `pfCalcularAnio`): el % independiente por año y la cadena de cascada
  hacia adelante (cambiar el % de un año solo afecta a ese año y a los posteriores) siguen
  intactos.

- **Mejorado: Flujo de Caja Proyectado Produbanco — porcentajes independientes por año y
  secciones colapsables.** Antes, un único juego de % del panel "⚙️ Supuestos / Porcentajes" se
  reutilizaba para componer los 5 años proyectados (2026-2030). Ahora **cada año proyectado
  tiene su propio panel de % 100% independiente y editable** (crecimiento de ventas, mezcla
  contado/crédito, proveedores nacional/exterior, crédito directo, y % de crecimiento de cada
  rubro de gasto), todos precargados por defecto con los mismos valores reales de la hoja de
  trabajo. Cambiar el % de un año recalcula **ese año y todos los años posteriores** (cadena
  compuesta), sin tocar nunca los años anteriores — verificado con un script Node que simula
  cambiar el % de 2028 y confirma que 2026/2027 quedan intactos mientras 2028-2030 se
  recalculan. El año 2026 dejó de tener celdas mensuales editables a mano (ahora se calcula
  igual que 2027-2030, 100% a partir de su propio %) para que los 5 años proyectados sean
  consistentes entre sí. Cada año proyectado ahora se muestra en una **tarjeta colapsable**
  (con un resumen de una línea siempre visible: ventas, egresos y flujo neto totales) — 2026
  nace expandido y 2027-2030 nacen colapsados para no abrumar con 5 tablas mensuales a la vez —
  y hay botones globales **"Expandir todos" / "Contraer todos"** para ver el detalle completo
  de un vistazo. La tabla "Resumen Anual Comparativo 2025-2030" y el Estado de Resultados
  Proyectado siguen reflejando los totales correctos sin importar qué años estén colapsados
  (las tarjetas colapsadas siguen en el DOM, solo ocultas, así que imprimir/exportar/guardar
  toman siempre el cálculo completo). El guardado en `banco_produbanco_flujo/${DATOS_UID}/${empresaId}`
  ahora incluye además un campo explícito `porcentajesPorAnio` con el juego de % usado en cada
  año (2025 base + 2026-2030), junto al resto de campos del formulario.

- **Nuevo: Documentos Banco del Pacífico (dentro de Área Bancaria → pestaña "📄 Documentos
  Banco Pacífico")** — 5 formatos oficiales adjuntos del banco, llenables e imprimibles con un
  diagramado similar al del banco: **Guía de Flujo de Caja Proyectado v2.0** (premisas,
  ingresos/costos/gastos mensuales del Año 1 proyectados a 5 años, hasta 3 tablas de
  amortización de préstamos con sistema francés/cuota fija que se calculan solas, y un Flujo de
  Caja Consolidado que se recalcula automáticamente a partir de esos datos), **Anexo de
  Evaluación de CxC, Inventarios y CxP** (antigüedad de cartera, principales clientes,
  inventarios y cuentas por pagar, con los porcentajes vs. el total calculados en vivo),
  **Reporte de Información Básica (005)**, **Solicitud de Avalúo/Reavalúo (REGADMAV001)** —
  con los check-list documentales por tipo de bien (terreno, vivienda, agrícola-acuícola,
  maquinarias, prendas, vehículo, construcción/avance de obra, urbanización y reavalúo con
  incremento de riesgo) — y **Solicitud Jurídica** (perfil "Conozca a su Cliente" para persona
  jurídica). Cada documento tiene vista previa, impresión con estilo "papel del banco", y
  guardado en un historial consultable. Como solo se contaba con extracciones de texto plano
  del Excel/Word originales (no los archivos binarios con fórmulas), las fórmulas de Excel se
  reimplementaron como cálculo en vivo en JavaScript (verificado a mano contra los números de
  ejemplo de la guía original) en vez de leerse de un archivo; algunos campos repetitivos se
  limitaron a un número fijo de filas (por ejemplo 3 a 5 registros por tabla) en vez de filas
  ilimitadas. **Requiere agregar la ruta nueva `banco_pacifico_docs` a las reglas de Realtime
  Database** (mismo patrón `$uid` que las demás, ver el bloque de reglas más abajo). Los
  documentos guardados de esta sección ahora también quedan **etiquetados con el `empresaId`**
  de la empresa seleccionada en el selector de "Área Bancaria" (los documentos guardados antes
  de este cambio, sin `empresaId`, se siguen mostrando para cualquier empresa).

- **Nuevo: Informe Básico del Cliente — Produbanco (dentro de Área Bancaria → pestaña "📋 Informe
  Básico Produbanco")** — reproduce el formulario oficial "IBC_Corp_Emp" de Produbanco (hoja
  "Informe_Clientes" del Excel original, 341 filas), con sus 9 secciones completas:
  1. Generalidades; 2. Información Accionarial/Administradores/Directores/Compañías
  Relacionadas (2.1 Accionistas Finales, 2.2 Administradores/Ejecutivos, 2.3 Directores, 2.4
  Compañías Relacionadas del Exterior, 2.5 Gobierno Corporativo/Empresa Familiar); 3. Recursos
  Humanos (3.1 Número de Empleados, 3.2 Políticas de SSO); 4. Datos del Negocio (4.1 Mix de
  Ventas o Líneas de Productos/Servicios — con **% de participación en ventas y totales
  calculados en vivo**, igual que el Excel original —, 4.1.1 Otras Variables de los Ingresos,
  4.2 Canales de Distribución, 4.3 Participación de Mercado, 4.4 Clientes/Proveedores);
  5. Principales Eventos Internos/Externos; 6. Aspectos Ambientales y de Calidad;
  7. Instalaciones y Seguros; 8. Mercado de Valores y Líneas de Crédito; 9. Estrategias Futuras
  del Cliente. Los desplegables de nacionalidad, país de domicilio y cargo se llenaron con el
  catálogo real del Excel (hoja "Catalogo": 236 países, 7 cargos). Vista previa, impresión con
  el mismo estilo "papel del banco" y guardado en historial (`banco_produbanco_docs`, con
  `empresaId`). Simplificación: las tablas repetitivas (accionistas, administradores,
  directores, compañías relacionadas, líneas de negocio) se limitaron a 5-6 filas en vez de
  filas ilimitadas, y algunas secciones muy descriptivas del formulario original (instalaciones,
  líneas de crédito, eventos, estrategias) se capturan como texto libre en vez de sub-tablas
  exactas, para mantener el formulario manejable. **Requiere agregar la ruta nueva
  `banco_produbanco_docs` a las reglas de Realtime Database.**

- **Nuevo: precarga de datos de referencia 2024 en el Informe Básico Produbanco** — se cargó el
  IBC real y ya lleno de **ALTA TENSIÓN ALTATEN S.A. (RUC 1791189159001)**, ejercicio fiscal
  2024, como valores por defecto (`PRODUBANCO_DATOS_2024_DEFAULT`): Generalidades, los 2
  accionistas finales, los 3 administradores/ejecutivos, empleados (12 administrativos + 4 de
  producción + 8 comerciales = 24; 15 hombres/9 mujeres; nómina $22,300), las 6 líneas del Mix
  de Ventas 2024 (cuadra con el total real de $8,379,231) y el resto de secciones descriptivas
  (gobierno corporativo, SSO, canales, competidores, clientes/proveedores, eventos, ambiental,
  instalaciones, líneas de crédito y estrategias). La precarga es **específica de esa empresa**:
  `pbPrefillDatos2024()` solo actúa cuando la empresa seleccionada en Área Bancaria coincide por
  RUC o por nombre con `PRODUBANCO_EMPRESA_2024_REF`; para cualquier otra empresa el formulario
  queda completamente en blanco, igual que antes. Además solo rellena campos vacíos de un
  formulario recién pintado (mismo patrón que `bpPrefillEmpresaEnDocs`), nunca sobrescribe lo que
  el usuario ya haya escrito, y deja intencionalmente en blanco la columna del año en curso
  (2025) en la sección 4.1 para que el usuario la complete. Cuando aplica, se muestra un aviso
  amarillo en la pantalla: "Datos de referencia 2024 precargados... Verifique y actualice cada
  campo".

- **Nuevo: Flujo de Caja Proyectado Produbanco (dentro de Área Bancaria → pestaña "📈 Flujo de
  Caja Proyectado Produbanco")** — replica fila por fila la hoja de trabajo real "FLUJO DE CAJA
  PROYECTADO PRODUBANCO 2025" de **ALTA TENSIÓN ALTATEN S.A. (RUC 1791189159001)** (hojas "FLUJO
  DE CAJA 2025", "FLUJO DE CAJA 2026" y "ESTADO DE RESULTADOS PROYECTADO"): año base 2025 editable
  mes a mes, año proyectado 2026 calculado en vivo, y el Estado de Resultados Proyectado (ambos
  años) derivado 100% de los totales del flujo, igual que las fórmulas del Excel. Todos los
  porcentajes/ratios reales que en el Excel determinan el 2026 a partir del 2025 quedan en un
  panel **"⚙️ Supuestos / Porcentajes" 100% editable** que recalcula todo en vivo (`oninput`): %
  de crecimiento de ventas (3.74%), % ventas al contado/crédito (80%/20%, por año), % proveedores
  nacionales/exterior sobre ventas (45.6525%/45.5102% y 20.6398%/19.3232%), % crédito directo
  sobre proveedores exterior (30%), y el % de crecimiento/decrecimiento de cada rubro de gasto
  (Gastos Administrativos, de Ventas, de Personal, Otros Gastos Operativos, Impuestos,
  Participación Trabajadores, Otros Egresos Operacionales) — estos últimos, calculados por
  defecto desde la razón real 2026/2025 de la propia hoja de trabajo, recalculan los 12 meses de
  2026 de ese rubro al cambiar el %, y cada mes sigue siendo editable a mano. Verificado a mano
  (script Node) contra los valores reales cacheados del Excel (ventas, proveedores, crédito
  directo, egresos operacionales, utilidad operacional y utilidad del ejercicio de ambos años
  coinciden al centavo; el saldo final de caja difiere en menos de $1 porque la hoja fuente
  redondea a dólares enteros el saldo inicial del año siguiente). Vista previa, impresión con el
  mismo estilo "papel del banco", exportación a Excel (SheetJS, 3 hojas: Flujo 2025, Flujo 2026,
  Estado de Resultados) y guardado en historial **por empresa**
  (`banco_produbanco_flujo/${DATOS_UID}/${empresaId}`). Los valores reales 2025/2026 solo se
  precargan cuando la empresa seleccionada coincide con `PRODUBANCO_EMPRESA_2024_REF` (mismo
  criterio que `pbPrefillDatos2024`); para cualquier otra empresa el formulario nace en blanco.
  **Requiere agregar la ruta nueva `banco_produbanco_flujo` a las reglas de Realtime Database.**

- **Corregido/Mejorado: Flujo de Caja Proyectado Produbanco — 3 ajustes.** (1) **Branding:** la
  impresión de este flujo de caja y del Informe Básico del Cliente Produbanco reutilizaba, por
  copiar la función `bpAbrirVentanaImpresion` del Banco del Pacífico, el mismo membrete "🏦 BANCO
  DEL PACÍFICO S.A." — ahora esa función acepta un parámetro de banco y para todo lo de
  Produbanco imprime "🏦 PRODUBANCO" con paleta verde propia; el resto de documentos reales del
  Banco Pacífico (Guía de Flujo de Caja, Anexo CxC/Inventarios/CxP, Información Básica, Avalúo,
  Solicitud Jurídica) no se tocaron y siguen mostrando el membrete del Pacífico. (2) **Proyección
  automática a 5 años:** además de 2025 (base) y 2026 (editable, como antes), el flujo ahora
  proyecta automáticamente **2027, 2028, 2029 y 2030**, cada año compuesto sobre el anterior con
  los mismos % del panel de Supuestos (ventas = año anterior × (1+%crecimiento), mismos ratios de
  proveedores/crédito directo, y cada rubro de gasto crece con su propio % de la sección "%
  Crecimiento/Decrecimiento de Gastos") — se agregó una tabla **"Resumen Anual Comparativo
  2025-2030"** con los totales de cada año lado a lado, pestañas para ver el detalle mensual de
  cualquiera de los 4 años auto-proyectados (2027-2030, sin celdas editables porque son 100%
  calculados), y el Estado de Resultados Proyectado ahora también tiene una tabla comparativa de
  los 6 años además de la vista de detalle 2025 vs 2026 que ya existía; todo se recalcula en vivo
  al cambiar cualquier % de Supuestos, incluidos los 5 años proyectados. La exportación a Excel
  ganó una hoja por cada año 2025-2030, una hoja "RESUMEN ANUAL 2025-2030" y una hoja "ESTADO
  RESULT. 2025-2030". (3) **Impresión horizontal:** tanto la impresión de este flujo de caja como
  la reimpresión desde el historial ahora usan `@page{ size:landscape }` (antes A4 vertical), con
  fuente más compacta para que quepan los 12 meses + columna TOTAL sin desbordarse; además se
  corrigió que la impresión y el guardado en historial regeneraban una tabla en blanco (con
  "$0.00" en cada celda) en vez de tomar los valores ya calculados en pantalla — ahora ambos
  toman una "foto" del HTML ya calculado de la tabla visible, igual que el resto de documentos
  bancarios de la app.

- **Corregido: Flujo de Caja Proyectado Produbanco — "&nbsp;" visible en pantalla e impresión.**
  Las filas "Ventas al Contado" y "Ventas a Crédito (informativo)" se indentan como sub-filas de
  "Recaudaciones por Ventas"; esa indentación estaba codificada como el entity HTML `&nbsp;&nbsp;`
  dentro del texto de la etiqueta, pero esa etiqueta pasa por `escapeHtml()` (para proteger contra
  caracteres especiales), la cual convierte el `&` de `&nbsp;` en `&amp;`, y el navegador termina
  mostrando literalmente el texto "&nbsp;&nbsp;Ventas al Contado" en vez de una sangría — tanto en
  pantalla como en el documento impreso/guardado (que toma una foto del mismo HTML ya renderizado).
  Se reemplazó el entity `&nbsp;` por el carácter Unicode de espacio irrompible real (U+00A0)
  directamente en el texto de la etiqueta, el cual `escapeHtml()` no toca (solo escapa `& < > " '`)
  y el navegador renderiza como una sangría visual normal, sin depender de que el HTML se inserte
  sin escapar. Se revisó el archivo completo por el mismo patrón (una etiqueta con `&nbsp;` literal
  que termine pasando por `escapeHtml`) y no se encontraron más casos: el resto de usos de
  `&nbsp;` en la app está escrito directamente en plantillas HTML (fuera de cualquier llamada a
  `escapeHtml`) y se inserta correctamente vía `innerHTML`.

- **Nuevo: Estados Financieros (dentro de Área Bancaria → pestaña "📊 Estados Financieros")** —
  plan de cuentas editable en tabla (código, nombre, tipo Activo/Pasivo/Patrimonio/Ingreso/
  Costo/Gasto, corriente Sí/No, nivel para la jerarquía) que se puede escribir a mano o
  **importar desde un CSV o Excel** (columnas código/nombre/tipo, con parser propio para CSV y
  SheetJS para .xlsx/.xls — sin agregar ninguna librería nueva, xlsx.full.min.js ya estaba
  cargado en la app). Sobre ese plan de cuentas se capturan valores manuales para **hasta 5
  estados** (periodos/años/escenarios) en paralelo, y se generan automáticamente el **Estado de
  Situación Financiera** (Activo = Pasivo + Patrimonio + Utilidad, con agrupación corriente/no
  corriente e indicador visual de cuadre/descuadre) y el **Estado de Resultados** (Ingresos −
  Costos − Gastos = Utilidad), con subtotales y una vista de **comparación lado a lado** de los
  5 estados. Presentación ejecutiva reutilizando las mismas convenciones CSS del reporte de
  Activos Fijos (`.tarjetas`, `.tarjeta`, `h2.seccion`, `tfoot`, `@page`), con **impresión a
  PDF** vía la ventana de impresión del navegador y **exportación a un archivo .xlsx real**
  (SheetJS, 3 hojas: Situación Financiera, Resultados y Plan de Cuentas). Datos guardados en
  `estados_financieros/{uid}/{empresaId}` (plan de cuentas + los hasta 5 estados). **Requiere
  agregar la ruta nueva `estados_financieros` a las reglas de Realtime Database.**

- **Nuevo: Plan de Cuentas NIIF PYMES predefinido (dentro de Estados Financieros → Plan de
  Cuentas)** — ahora, además de importar un CSV/Excel propio o crear cuentas manualmente, se
  puede cargar con un clic un **catálogo de cuentas NIIF para PYMES completo y listo para usar**
  (184 cuentas, siguiendo la estructura corporativa típica usada en Ecuador: Activo Corriente/No
  Corriente, Pasivo Corriente/No Corriente, Patrimonio, Ingresos, Costos y Gastos, con
  codificación jerárquica tipo `1.1.01.01` e IVA/retenciones/IESS/jubilación patronal/desahucio
  ya incluidos como cuentas típicas ecuatorianas). Las tres opciones — predefinido, importar o
  manual — conviven como botones separados en la parte superior de la sección; si ya existe un
  plan de cuentas con datos, cargar el predefinido pide confirmación antes de reemplazarlo (no
  sobrescribe en silencio). El catálogo usa exactamente el mismo modelo de datos que ya tenía la
  sección (código/nombre/tipo/nivel/corriente) y no requiere ningún cambio en el cálculo de
  totales o en las reglas de Realtime Database.

- **Nuevo: segundo catálogo predefinido "🏛️ Superintendencia de Compañías" (dentro de Estados
  Financieros → Plan de Cuentas)** — junto al catálogo NIIF PYMES genérico, ahora hay un segundo
  botón que carga con un clic un catálogo (`PLAN_CUENTAS_SUPERCIAS_DEFAULT`, 174 cuentas)
  estructurado para calzar con la codificación numérica que usa el portal de la Superintendencia
  de Compañías, Valores y Seguros para la presentación anual de Estados Financieros bajo NIIF
  (Estado de Situación Financiera + Estado de Resultado Integral): 1=Activo, 2=Pasivo,
  3=Patrimonio, 4x=Ingresos, 42/5x=Costos y Gastos, con codificación jerárquica de 1/3/5/7
  dígitos (ej. `1`→`101`→`10101`→`1010201`) en vez del formato con puntos del catálogo NIIF PYMES
  genérico. Reutiliza la misma función `efUsarPlanPredefinido(catalogo)` (ahora recibe `'niif'` o
  `'supercias'`) y el mismo flujo de confirmación antes de sobrescribir un plan existente. Incluye
  **12 cuentas "contra"** (ej. "(-) Depreciación Acumulada de Propiedades, Planta y Equipo", "(-)
  Provisión Cuentas Incobrables y Deterioro", "(-) Inventario Final..." en el costo de ventas,
  "(-) Pérdidas Acumuladas") marcadas con la bandera `contra:true`: el usuario ingresa el valor
  como magnitud positiva y el motor de cálculo (`efValorCuenta`, usado ahora por
  `efCalcularEstados`, la vista de resultados, la impresión y la exportación a Excel) le resta el
  valor absoluto al total de su tipo automáticamente — verificado a mano en Node (ej. PPE bruto
  $100,000 con depreciación acumulada $20,000 neta correctamente a $80,000 en Activo No
  Corriente, y un caso completo Activo = Pasivo + Patrimonio + Utilidad cuadrando con una cuenta
  contra de por medio). El catálogo NIIF PYMES original no usa esta bandera y sigue funcionando
  exactamente igual que antes (compatibilidad hacia atrás verificada). La línea oficial "92 —
  GANANCIA (PÉRDIDA) NETA DEL PERIODO" se excluyó a propósito del catálogo importable porque ya es
  el resultado que calcula `efCalcularEstados()` (Ingresos − Costos − Gastos), no una cuenta
  capturable. **⚠️ Advertencia de proveniencia (best-effort, verificar antes de usar para una
  presentación regulatoria real):** este catálogo se reconstruyó a partir de la estructura pública
  y conocida de codificación NIIF de la Superintendencia de Compañías; **no se descargó
  directamente del PDF oficial vigente** porque este entorno de desarrollo no tuvo acceso a
  internet hacia supercias.gob.ec. La misma advertencia se muestra de forma visible en la interfaz
  junto a los botones de plan de cuentas ("Basado en la estructura pública de códigos NIIF de la
  Superintendencia de Compañías. Verifica los códigos exactos contra el plan de cuentas oficial
  vigente (appscvsmovil.supercias.gob.ec) antes de usar para una presentación regulatoria."). No
  requiere ningún cambio en las reglas de Realtime Database.

- **Nuevo: botón "✏️ Corregir monto" en Cuentas por Pagar (Forma de Pago de una retención)** —
  antes solo se podía SUMAR al monto acumulado ("+ Agregar"), sin forma de corregirlo si
  quedaba mal (por ejemplo, tras recalcular una retención con la corrección del "valor neto a
  pagar" — ver nota anterior). Este botón permite escribir directamente el monto correcto en
  vez de tener que sumar/restar mentalmente la diferencia.

- **Corregido: error "set failed: value argument contains undefined" al editar y recalcular una
  retención ya guardada** — al editar un registro de retención guardado antes de que existiera
  la función de "forma de pago" (pagosBanco), ese campo no existía en el registro viejo
  (`undefined`), y al intentar preservarlo durante el recálculo, Firebase rechazaba el guardado
  completo (Firebase no permite ningún valor `undefined` en ningún punto del árbol de datos).
  Se corrigió con un respaldo explícito (`?? []`, `?? null`, `?? 0`) para ese caso puntual, y
  además se agregó una **limpieza automática recursiva** antes de cada guardado de Dividendos
  (`limpiarUndefined`) que elimina cualquier valor `undefined` en cualquier parte de la
  estructura — una protección general, ya que esta estructura de datos es enorme y muy anidada
  y sería fácil que apareciera un caso similar en otro campo más adelante.

- **Corregido: "Valor neto a pagar" en los informes individuales de retención (Dividendos →
  Escenarios) restaba la retención del valor registrado completo, en vez de la base imponible**
  — con franja exenta, la retención solo se calcula sobre la base imponible (lo que supera la
  franja), así que el valor neto a pagar debe ser **base imponible − retención**, no
  **valor registrado − retención**. Con el ejemplo real (valor registrado $57,731.58, franja
  exenta $1,446.00, base imponible $56,285.58, retención $6,754.27), el valor neto a pagar
  correcto es **$49,531.31** (antes salía $50,977.31, incorrecto). Afecta el informe generado
  por IA y el registro guardado de la retención.

- **Nuevo: "💵 Ingreso de Caja"** en Documentos Legales — comprobante profesional de ingreso de
  caja, con desglose por forma de pago: **efectivo, cheque (con N° de cheque y banco) y
  transferencia (con N° de referencia y banco)**, todo en el mismo comprobante y sumando
  automáticamente el total recibido. Incluye N° de comprobante, recibido de, C.I./RUC (con
  validación real), concepto, observaciones, y firmas de quien recibe y quien entrega. Se
  guarda en el historial y se puede exportar a CSV, igual que los demás documentos.

- **Nuevo: cédula del cónyuge en Pagaré y Letra de Cambio** — cuando se solicita la firma del
  cónyuge (deudor/librado casado o en unión de hecho), ahora también se pide su **número de
  cédula**, con la misma validación real (módulo 10) que el resto de identificaciones — se
  incluye tanto en la cláusula de garantía conyugal como en su línea de firma en el documento
  generado.

- **Corregido: ahora se puede elegir MÁS DE UN miembro responsable por empresa** — antes era un
  selector de uno solo; ahora es una lista de checkboxes donde puedes marcar varios miembros a
  la vez, más un campo de texto libre aparte (separado por coma) para responsables que no estén
  registrados en Miembros. Al reabrir una empresa para editar, cada campo muestra correctamente
  lo suyo (los miembros marcados y el texto libre por separado), sin duplicarse entre sí.

- **Nuevo: opción de firma del cónyuge también en Letra de Cambio** — el Pagaré ya tenía esto
  (estado civil del deudor + pregunta "¿Solicitar firma del cónyuge?"); ahora Letra de Cambio
  también lo tiene, para el **Librado** (quien debe pagar): si su estado civil es "Casado/a" o
  "Unión de Hecho", aparece la pregunta de si se solicita la firma del cónyuge — si eliges
  "Sí" y escribes su nombre, se agrega la cláusula de garantía conyugal (Art. 180 y siguientes
  del Código Civil) y su línea de firma en el documento generado.

- **Nuevo: reporte ejecutivo de Activos Fijos con totales generales y por categoría** — el
  reporte imprimible (el financiero, no el de toma física) ahora tiene formato profesional
  (encabezado con línea de color, tarjetas de resumen) con: total de activos, vigentes vs. dados
  de baja, costo total de compra, depreciación acumulada total y valor en libros total. Debajo,
  una tabla de **totales por categoría** (N° de activos, costo, depreciación y valor en libros
  de cada categoría, con fila de TOTAL GENERAL), y después el detalle por activo de siempre.

- **🔴 Nuevo: 4° nivel de permiso "Puede agregar, no editar/eliminar"** — en Administración de
  Usuarios, además de Sin acceso/Solo lectura/Acceso completo, ahora hay un nivel intermedio:
  el usuario puede **guardar información nueva** en esa área, pero **no puede editar ni
  eliminar** lo que ya existe. Para las funciones que sirven tanto para crear como editar (el
  patrón más común, "guardarXForm(id)"), la app decide mirando si el formulario está vacío
  (creación, permitido) o trae datos existentes (edición, bloqueado). Hay un botón de acción
  rápida "➕ Puede agregar (no editar) a todas" en el panel de permisos.

- **🔴 Nuevo: módulo "🧑‍🤝‍🧑 Miembros"** — directorio general de personas, compartido con
  Cumpleaños/Festejos (mismos datos "colaboradores"). Cada miembro tiene nombre, cargo, fecha de
  nacimiento y un **correo de acceso opcional** — si ese correo coincide con un usuario creado
  en Administración de Usuarios, aparece un botón "⚙️ Permisos" directo desde Miembros para
  configurar sus permisos por área, sin tener que ir a buscarlo en la otra pantalla.
  ⚠️ **Requiere actualizar la regla de Firebase de `colaboradores`** (ver abajo) para que
  también reconozca el área "miembros", no solo "cumpleanos".

- **Nuevo: selector de Miembros en Reuniones y Eventos** — al crear una reunión/evento, ahora
  puedes marcar participantes de la lista de Miembros (checkboxes) y/o escribir otros nombres
  que no estén registrados. Los participantes aparecen en la tabla y se incluyen en el mensaje
  de WhatsApp/correo.

- **Nuevo: selector de Miembros en Equipo de Trabajo** — al agregar un integrante a un
  proyecto/equipo, puedes elegirlo de la lista de Miembros o escribir un nombre distinto. El
  panel principal ahora muestra los **nombres** de los integrantes (no solo la cantidad).
  Además, si un usuario "solo lectura" está vinculado a un Miembro (por su correo de acceso),
  **solo ve los equipos donde ese miembro participa** — los demás quedan ocultos para él.

- **Nuevo: miembro responsable y obligaciones manuales en Empresas** — en el formulario de
  empresa, el campo "Responsable" ahora es un selector de la lista de Miembros (con un campo de
  texto libre de respaldo si no está en la lista). Además, nueva sección "📋 Obligaciones
  manuales adicionales" en el detalle de cada empresa: puedes agregar obligaciones que no estén
  en el catálogo automático (nombre, institución, periodicidad mensual/anual, día de
  vencimiento) — se suman al checklist normal.

- **Nuevo: mejoras como líneas separadas en Activos Fijos** — cada mejora registrada en un
  activo ahora se deprecia por su cuenta (con la misma vida útil del bien, contada desde la
  fecha de la mejora) y aparece como su **propia línea** en un desglose de "Valor en libros",
  junto con el bien base y un **total combinado** (bien + todas las mejoras). Ese total es el
  que ahora se muestra en la tabla principal y en el reporte imprimible de activos.

### Actualización de reglas de Firebase necesaria para "Miembros"

Reemplaza la regla de `colaboradores` en tus reglas de Firebase por esta versión (reconoce
tanto el área "cumpleanos" como "miembros" — cualquiera de las dos con "Acceso completo" permite
editar; con cualquiera distinta de "Sin acceso" permite ver):

```json
"colaboradores": {
  "$uid": {
    ".read": "$uid === auth.uid || auth.uid === 's51EqDX0m9hWmo9C4Hy00dFqD0C3' || root.child('roles_control_documental').child(auth.uid).val() === 'admin' || root.child('roles_control_documental').child(auth.uid).child('rol').val() === 'admin' || (root.child('roles_control_documental').child(auth.uid).exists() && (root.child('roles_control_documental').child(auth.uid).child('areas').child('cumpleanos').val() !== 'sin_acceso' || root.child('roles_control_documental').child(auth.uid).child('areas').child('miembros').val() !== 'sin_acceso'))",
    ".write": "$uid === auth.uid || auth.uid === 's51EqDX0m9hWmo9C4Hy00dFqD0C3' || root.child('roles_control_documental').child(auth.uid).val() === 'admin' || root.child('roles_control_documental').child(auth.uid).child('rol').val() === 'admin' || root.child('roles_control_documental').child(auth.uid).child('areas').child('cumpleanos').val() === 'completo' || root.child('roles_control_documental').child(auth.uid).child('areas').child('miembros').val() === 'completo'"
  }
}
```

- **Corregido: era fácil configurar mal "que solo vea un área" y terminar viendo todas** — el
  problema real: al guardar los permisos, se guarda el valor de **las 18 áreas a la vez**, y si
  no tocabas manualmente cada una (dejándolas en su valor por defecto "Solo lectura"), esas
  quedaban visibles aunque tu intención fuera que el usuario viera solo 1 o 2 áreas — era fácil
  que se te olvidara alguna. Ahora hay 3 botones de acción rápida arriba del panel de permisos:
  **"🚫 Sin acceso a todas"**, **"👁️ Solo lectura a todas"** y **"✏️ Acceso completo a todas"** —
  para "que solo vea Documentos Legales", usa primero "🚫 Sin acceso a todas" y después cambia
  únicamente esa área a "Solo lectura" o "Acceso completo", y guarda — así no se te escapa
  ninguna.

- **Corregido: las subáreas de Dividendos marcadas "Sin acceso" seguían siendo visibles** —
  antes, el permiso "Sin acceso" en una subárea (ej. Comparativo SRI) solo bloqueaba la edición,
  pero la pestaña seguía apareciendo y se podía entrar a verla. Ahora esa pestaña se **oculta
  por completo** del módulo de Dividendos para ese usuario, igual que ya pasaba con las áreas
  principales del menú — consistente en todos los niveles.

- **🔴 Nuevo: permisos por área y subárea (no solo admin/solo lectura global)** — en
  "Administración de Usuarios", cada usuario con rol "Solo lectura" ahora tiene un botón
  **"⚙️ Permisos por área"** que abre una lista con las 19 áreas de la app (Empresas, Trámites,
  Documentos Legales, Dividendos, etc.), cada una con 3 niveles configurables:
  - **Sin acceso**: el área se oculta por completo del menú, no puede entrar ni por URL directa.
  - **Solo lectura** (nivel por defecto si no configuras nada): puede ver el área, pero no
    editar/guardar/eliminar nada ahí.
  - **Acceso completo**: puede ver y editar esa área específica.

  El módulo **Dividendos**, al ser el más complejo, además tiene permisos por **subárea**
  (Importar, Auditoría, Trabajar con Resúmenes, Escenarios, Distribución Actual, Resumen de
  Capital, Comparativo SRI) — si no configuras una subárea en particular, hereda el nivel del
  área general.

  Los usuarios ya creados antes de este cambio **no pierden acceso a nada** — por defecto, sin
  ninguna área configurada explícitamente, un usuario "Solo lectura" sigue viendo todo (sin
  poder editar), exactamente como antes; los permisos por área son para restringir
  selectivamente cuando lo necesites, no algo que tengas que configurar obligatoriamente.

  ⚠️ **Alcance de esta protección — importante que lo sepas**: el bloqueo de "Sin acceso" (oculta
  el área) y "Solo lectura" (bloquea los botones de editar/guardar) funciona igual de sólido que
  antes — se aplica en la app y, para la distinción admin/no-admin, también en las reglas de
  Firebase. Sin embargo, el nivel **"Acceso completo" otorgado a un usuario con rol base "Solo
  lectura"** (para darle permiso de editar solo en un área puntual, sin hacerlo administrador
  general) **todavía no está reforzado a nivel de las reglas de Firebase** — hoy esas reglas
  distinguen únicamente "admin" vs "no-admin" para todo el resto de la app. En la práctica, hoy
  por hoy, para que alguien pueda editar de verdad en cualquier área necesita el rol
  "Administrador" (acceso completo a todo); usar "Acceso completo" en un área específica para un
  usuario "Solo lectura" oculta/muestra correctamente los botones de edición en la app, pero
  Firebase rechazaría el guardado real hasta que actualicemos las reglas para que sean
  conscientes de estos permisos por área — avísame si quieres que hagamos ese ajuste adicional
  de reglas (es un cambio más grande, ruta por ruta).

- **Mejorado: el mensaje de WhatsApp ahora incluye el evento como calendario** — WhatsApp no
  permite adjuntar archivos (como un archivo de calendario) a través de su enlace directo, solo
  admite texto — por eso el mensaje ahora incluye un **enlace para agregar el evento
  directamente a Google Calendar con un clic**, además del resumen de texto de siempre. También
  se agregó el botón **"📆 .ics"** en cada evento, que descarga un archivo de calendario
  estándar (compatible con Outlook, Apple Calendar, Google Calendar) — útil para adjuntarlo
  manualmente donde haga falta, o abrirlo directo para agregarlo a tu propio calendario.

- **Nuevo: módulo "📅 Reuniones y Eventos"** — planifica reuniones y eventos con: nombre,
  descripción, fecha y hora de inicio, un checkbox "Incluir hora de finalización" (si lo
  marcas, aparece el campo de hora de fin; si no, el evento queda sin hora de cierre definida),
  y ubicación. Cada evento se puede enviar por **WhatsApp** (abre WhatsApp con el mensaje ya
  armado, listo para elegir el contacto/grupo) o por **correo** (abre tu cliente de correo con
  asunto y cuerpo ya armados) — en ambos casos se comparte el mismo resumen: nombre,
  descripción, fecha, hora y ubicación. Los eventos ya pasados se muestran atenuados con la
  etiqueta "Realizada".
  ⚠️ **Requiere agregar la ruta `reuniones_eventos` a las reglas de Firebase Realtime
  Database** (mismo patrón que las demás rutas — lectura/escritura solo para el usuario dueño
  o con rol asignado, ver la sección de reglas de Control Documental más arriba).

- **Nuevo: "🎉 Festejos — Responsables del sorteo"** en el módulo de Cumpleaños — debajo de la
  tabla de colaboradores, una lista con un checkbox "Participa" por cada persona (marcado por
  defecto; si le quitas el check, no se le toma en cuenta en el sorteo). Botón "🎲 Sortear 2
  responsables" que elige al azar 2 personas entre las que tienen el check marcado — **quien
  cumple años en los próximos 30 días queda excluido automáticamente** del sorteo (no puede
  organizar su propio festejo). Se puede volver a sortear las veces que quieras.

- **🔴 Reemplazado por completo: módulo "Documentos Legales"** — se quitó el sistema de
  plantillas simples que tenía antes y se reemplazó por el módulo profesional adaptado desde
  FinanceOS Ecuador, con:
  - **8 tipos de documento**: Pagaré, Letra de Cambio, Recibo, Contrato de Servicios, Contrato
    de Alquiler, Contrato de Trabajo, Mutuo entre Empresas, Mutuo entre Personas.
  - **Validación real de cédula/RUC ecuatoriano** (algoritmo módulo 10/11 del SRI, en vivo
    mientras escribes, para persona natural, sociedad pública y sociedad privada).
  - **Cláusulas condicionales según el caso**: firma de cónyuge si el deudor es casado/unión de
    hecho, endosos (con espacio en blanco listo para usar), cláusula de mediación previa,
    dispensa de protesto en letra de cambio, período de prueba laboral, 7 modalidades de
    contrato de trabajo (indefinido, plazo fijo, obra, eventual, temporada, tiempo parcial,
    doméstico) cada una con su cláusula legal correspondiente.
  - **Cálculo automático de beneficios laborales** (IESS, décimos, fondos de reserva, costo
    total anual) en el contrato de trabajo.
  - **Notificaciones flotantes** en vez de alertas emergentes para los avisos de validación.
  - Los documentos generados se **guardan en tu Firebase existente** (misma ruta
    `documentos_legales` de antes — no necesitas ninguna regla nueva), organizados por tipo, con
    opción de volver a verlos/reimprimirlos o eliminarlos.
  - Se reutilizó tu función `montoEnLetrasUSD` ya existente para el monto en letras (evitando
    duplicar una función parecida), y se corrigió una función duplicada (`showDocTab`) que
    quedó de la adaptación.
  - ⚠️ Son plantillas profesionales con referencia legal general — para operaciones de monto
    alto o casos particulares, sigue siendo recomendable la revisión de un abogado.

- **Corregido definitivamente: el total retenido compensa SOLO el año más bajo, nunca se
  reparte entre años** — los intentos anteriores repartían (FIFO) o igualaban por año propio;
  ambos estaban mal. El comportamiento correcto: el total de todas las retenciones formales
  realizadas se aplica **únicamente al año más bajo** con anticipo registrado, hasta el monto de
  ese año. Los demás años quedan siempre en $0 de compensado, sin tocar. Si el total retenido
  supera el monto de ese primer año, la diferencia **no se traslada a ningún otro año** — ya se
  retuvo/debe pagarse, así que aparece en un recuadro aparte "⚠️ Diferencia a pagar" con: el
  monto (automático), si se pagó con cheque o transferencia, y un campo de observaciones para
  anotar el N° de formulario.

- **Nuevo: la forma de pago de las filas automáticas de "Pago a cuenta" viene sola desde las
  retenciones** — antes cada fila auto tenía su propio botón "💳 Pago" independiente. Ahora esas
  filas muestran un resumen de solo lectura de la forma de pago que ya registraste en la(s)
  retención(es) de ese año (Escenarios → 💳 Pago en cada retención) — no hay que registrarla dos
  veces; se gestiona en un solo lugar (la retención) y se refleja aquí automáticamente.
- **Nuevo: excedente de retenciones que supera los anticipos, sin trasladarse a otro año** — si
  el total de retenciones formales realizadas supera lo registrado como anticipos en TODOS los
  años (después de aplicar la compensación FIFO), ese excedente ya se pagó y **no se traslada a
  un año futuro** como si fuera un crédito pendiente. En vez de eso, aparece un aviso "⚠️
  Retenciones que superan los anticipos registrados" en Pago a Cuenta, con campos para
  documentar cómo se pagó (transferencia/cheque/cuentas por pagar/efectivo) y el N° de
  formulario o documento correspondiente.

- **Rediseñado: "Pago a cuenta" ahora tiene una fila por AÑO de anticipos (no por retención), con
  compensación FIFO** — antes, cada retención guardada creaba su propia fila (vinculada 1 a 1).
  Ahora:
  - Hay una fila automática por cada año que tenga anticipos registrados en Escenarios (ej. si
    hay anticipos en 2025 y 2026, aparecen ambos años, no solo el de la retención más reciente).
  - El total de TODAS las retenciones formales realizadas (sin importar en qué año se hicieron)
    se reparte como "Compensado" empezando por el año **más antiguo**: primero se termina de
    compensar por completo ese año, y lo que sobra se va abonando al siguiente año más reciente,
    y así sucesivamente — dejando el saldo disponible correcto en cada año.
  - Estas filas se recalculan solas cada vez que agregas/editas/eliminas un anticipo o una
    retención, o simplemente al abrir Escenarios o Distribución Actual — no hay que hacer nada
    manual.

- **Corregido: en "Pago a cuenta", la fila auto-generada desde una retención tenía el Monto y
  el Compensado invertidos** — antes, "Monto pagado" usaba directamente la retención del 12% (el
  impuesto retenido), y "Compensado" se quedaba en $0. Ahora es al revés, que es lo correcto:
  "Monto pagado" toma el total de **anticipos de dividendos** entregados ese año (los que
  registras en Escenarios), y "Compensado/usado" toma la **retención formal ya hecha** — porque
  es la retención la que compensa/consume ese anticipo, no al revés. Esto se actualiza solo
  cada vez que abres Escenarios o Distribución Actual (misma reparación automática de siempre),
  así que no tienes que hacer nada para que tu fila existente se corrija.

- **🔴 Nuevo — requiere configuración manual: sistema de usuarios con roles (Administrador /
  Solo lectura)** — ahora puedes crear usuarios adicionales para esta app, con dos roles:
  - **Administrador**: acceso completo, igual que tu cuenta principal.
  - **Solo lectura**: puede ver e imprimir/descargar todo, pero **no puede editar, guardar ni
    eliminar nada** — la app bloquea esas acciones con un aviso claro, y además las reglas de
    Firebase (ver abajo) lo rechazan del lado del servidor aunque alguien intentara saltarse la
    app.
  Todos los usuarios (principal, admin adicionales, solo lectura) ven **los mismos datos** de
  la empresa — no se crean copias separadas por usuario.

  ### Paso 1 — Agrega esta regla a Firebase Realtime Database
  Sin esto, el sistema de roles no funciona. Entra a Firebase Console → tu proyecto → Realtime
  Database → pestaña "Reglas", y agrega esta ruta al mismo nivel que tus demás rutas (junto a
  `dividendos_data`, `actas_juntas`, etc., que ya caen bajo tu regla `$other` existente y no
  necesitan cambios):
  ```json
  "roles_control_documental": {
    "$uid": {
      ".read": "auth.uid === $uid || auth.uid === 's51EqDX0m9hWmo9C4Hy00dFqD0C3'",
      ".write": "auth.uid === 's51EqDX0m9hWmo9C4Hy00dFqD0C3'"
    }
  }
  ```
  Esto permite que cada usuario consulte su propio rol al iniciar sesión, y que solo tu cuenta
  principal pueda asignar/cambiar roles directamente en la base de datos (la gestión normal de
  usuarios la harás desde la nueva pantalla "👥 Administración de Usuarios" en la app, que usa
  el servidor, no esta regla directamente — pero la regla debe existir de todas formas).

  ### Paso 2 — Configura la cuenta de servicio de Firebase en Netlify
  Crear/gestionar usuarios requiere el SDK de administración de Firebase, que corre en el
  servidor (nunca en el navegador, por seguridad). Pasos:
  1. Firebase Console → ⚙️ Configuración del proyecto → pestaña "Cuentas de servicio".
  2. Botón "Generar nueva clave privada" → descarga un archivo `.json`.
  3. Abre ese archivo y copia estos 3 valores.
  4. En Netlify: tu sitio → Site configuration → Environment variables → agrega:
     - `FIREBASE_PROJECT_ID` → el campo `project_id` del JSON
     - `FIREBASE_CLIENT_EMAIL` → el campo `client_email` del JSON
     - `FIREBASE_PRIVATE_KEY` → el campo `private_key` del JSON, **completo, con las comillas y
       los `\n` tal cual aparecen** (no los reemplaces por saltos de línea reales)
     - `FIREBASE_DATABASE_URL` → la URL de tu Realtime Database (ej.
       `https://financierogea-ec95d-default-rtdb.firebaseio.com`)
  5. Vuelve a desplegar el sitio (un nuevo commit/push ya lo hace automáticamente).

  ### Paso 3 — Crea usuarios desde la app
  Con tu cuenta principal, entra a **"👥 Administración de Usuarios"** (nuevo ítem en el menú,
  solo visible para administradores) → completa correo, contraseña y rol → "Crear usuario". Ya
  puedes compartirle esas credenciales a esa persona para que inicie sesión.

  **Actualización — encontrada la causa raíz definitiva (con el log de build de Netlify)**: el
  problema real no era solo el bundler — el **build completo estaba fallando** ("Cannot find
  module 'firebase-admin'"), lo que significa que **ningún cambio se estaba publicando en
  absoluto**, ni siquiera los que no tenían nada que ver con esto. Netlify explica en su propio
  log: los `package.json` puestos DENTRO de la carpeta de una función no se instalan
  automáticamente. La solución (recomendada por el propio mensaje de error de Netlify como "la
  más rápida y segura"): se movió la dependencia `firebase-admin` del `package.json` que estaba
  en `netlify/functions/` a uno nuevo en la **raíz del proyecto** (junto a `index.html` y
  `netlify.toml`), que es donde Netlify sí la instala automáticamente antes de construir las
  funciones. **Este es el archivo que faltaba subir junto con los demás.**

- **Corregido: error en consola al navegar rápido desde el Dashboard** ("Cannot set properties
  of null, setting 'innerHTML'") — si el usuario cambiaba de pantalla mientras el Dashboard
  todavía estaba cargando datos, la carga intentaba actualizar elementos que ya no existían.
  Ahora se detecta ese caso y simplemente no hace nada, sin error.

- **Nuevo: enlaces a actas de junta realizadas anteriormente** — en "Actas de Junta", debajo de
  la lista de actas generadas en la app, nueva sección "🔗 Actas de junta realizadas
  anteriormente (enlaces)". Guarda ahí los enlaces (OneDrive, Google Drive, etc.) de actas que
  la empresa ya haya hecho antes de usar esta app — cada una con su propia descripción y
  enlace, para tenerlas a mano sin tener que buscarlas en otro lado. Es por empresa (cada
  empresa ve solo sus propios enlaces).
  ⚠️ **Requiere agregar la ruta `enlaces_actas_juntas` a las reglas de Firebase Realtime
  Database** (mismo patrón que las demás rutas — lectura/escritura solo para `auth.uid === $uid`).

- **Corregido: la IA "tardaba demasiado" al generar Actas de Junta (y otros documentos de texto
  largo)** — Netlify tiene un límite de ~27 segundos para funciones síncronas, y Sonnet a veces
  lo superaba en documentos largos. Se cambió el modelo usado para generar/revisar Actas de
  Junta, Memos, Oficios y Cesión de Acciones a **Haiku 4.5** — mucho más rápido, evita el
  timeout, y sigue siendo confiable para redactar este tipo de documento formal (el
  Diagnóstico de Oficios, Soportes y los cálculos de Dividendos siguen en Sonnet 5, que sí
  necesitan más razonamiento).
- **Mejorado: Pagaré y Letra de Cambio** — se quitó la mención de "prescripción" del texto (ya
  no aparece en ninguno de los dos). Al imprimir/descargar (PDF y Word), ahora **siempre**
  aparece la sección de "ENDOSOS" con una tabla (fecha, endosante, endosatario, firma) — con
  filas en blanco listas para usar aunque todavía no se haya registrado ningún endoso en la
  app, porque el documento puede circular y endosarse más adelante.
- **Nuevo: diseño profesional en la impresión/PDF de Documentos Legales** — encabezado con
  línea de color e identificación del tipo de documento, y pie de página — en vez de solo texto
  plano. Se agregó también el botón **"⬇️ Descargar PDF"** (antes solo había Imprimir y
  Descargar Word).
- **Nuevo: "🎂 Próximos cumpleaños" en el Dashboard** — muestra los cumpleaños de los próximos
  30 días (misma lógica que el módulo de Cumpleaños), con un botón "Ver todos" para ir al
  módulo completo.

- **Corregido: "Saldo de Crédito Tributario" excluía los pagos auto-generados desde
  retenciones, aunque ya estuvieran acreditados** — antes solo contaba los pagos a cuenta
  manuales (Art. 39.2.1), dejando fuera los que vienen de una retención ya efectuada. Ahora
  incluye TODOS los pagos a cuenta registrados (manuales y auto-generados), tratándolos igual
  para efectos de vigencia, "Compensado/usado" y saldo disponible — usando el monto real según
  la forma de pago registrada, si ya existe.

- **Corregido: "Monto de pago(s) a cuenta ya realizado" no traía el valor real cuando ya
  tenías registrada la forma de pago** — el resumen seguía sumando el campo "Monto" original de
  cada pago a cuenta, ignorando lo que ya habías confirmado en "💳 Pago" (banco o cuentas por
  pagar), que es el valor real/confirmado. Ahora, si un pago a cuenta ya tiene forma de pago
  registrada, se usa ese valor (suma de cheques/transferencias, o el acumulado de cuentas por
  pagar) tanto en el campo autocompletado como en la nota de "Pago(s) a cuenta vigentes" y en lo
  que se le envía a la IA — si todavía no tiene forma de pago registrada, sigue usando el
  "Monto" original.

- **Corregido: una retención calculada NO es un "anticipo"** — quité la sincronización que
  creaba automáticamente una fila en "Anticipos de dividendos" a partir de cada retención
  guardada; era conceptualmente incorrecto (la retención formal es un hecho distinto al
  anticipo). Ahora "Anticipos de dividendos pagados por año" es **100% manual** — tú registras
  ahí lo que realmente se entregó por adelantado, por año (en cuotas si aplica). Las filas que
  ya se habían creado mal por versiones anteriores se limpian solas automáticamente al abrir
  Escenarios o Distribución Actual.
- **Nuevo: "⚖️ Saldo: Anticipos vs. Retenciones Realizadas"** (Escenarios) — calcula: suma de
  todos los anticipos registrados, menos la suma de lo formalmente retenido en las retenciones
  guardadas. Si el resultado es positivo, se muestra como **Crédito Tributario a favor**; si es
  negativo, como **Valor a Pagar (pendiente)**. El campo "Retenciones ya realizadas" también se
  auto-completa ahora con el total retenido de las retenciones guardadas (antes había que
  escribirlo a mano).

- **Corregido: retenciones guardadas antes de la sincronización automática no pasaban a "Pago a
  cuenta" ni a "Anticipos de dividendos"** — la sincronización solo se disparaba al calcular una
  retención NUEVA, así que las que ya existían de antes (calculadas antes de que se agregara esa
  función) se quedaban sin su entrada vinculada. Ahora, cada vez que abres Escenarios o
  Distribución Actual, la app revisa automáticamente TODAS las retenciones guardadas de la
  empresa y crea (o actualiza) sus entradas en Pago a Cuenta y Anticipos si faltan — es
  automático y no requiere ninguna acción manual; con abrir cualquiera de esas dos pestañas una
  vez, tus retenciones antiguas quedan reparadas.

- **🔴 Corregido (importante): la tabla usada para el "pago a cuenta estimado" estaba
  equivocada.** Había implementado la tabla progresiva de Impuesto a la Renta de Personas
  Naturales (0% a 35%, marginal por tramos) para estimar el pago a cuenta sobre utilidades no
  distribuidas — pero el Art. 39.2.1 LRTI tiene su **propia tabla de tarifa única**, mucho más
  baja y con una lógica distinta (se aplica sobre el 100% del saldo completo, no de forma
  marginal por tramos):
  | Saldo acumulado | Tarifa |
  |---|---|
  | Hasta $100,000 | 0% |
  | $100,000.01 – $1,000,000 | 0.75% |
  | $1,000,000.01 – $10,000,000 | 1.25% |
  | $10,000,000.01 – $100,000,000 | 1.75% |
  | $100,000,000.01 – $500,000,000 | 2.25% |
  | Más de $500,000,000 | 2.5% |

  Ya corregido en todos los lugares donde se usaba (Escenarios, Distribución Actual, y los
  prompts de la IA) — verificado contra 3 ejemplos numéricos de fuentes tributarias
  especializadas, todos coinciden exactamente. **Si ya usaste el "pago a cuenta estimado" en
  algún informe antes de esta actualización, ese número era demasiado alto — vuelve a generarlo
  con la app actualizada.**
- **Nuevo: "💳 Saldo de Crédito Tributario (Pago a Cuenta Art. 39.2.1) — por año y acumulado"**
  (Distribución Actual, debajo de la tabla de Pago a Cuenta) — muestra, por cada pago a cuenta
  real (no las filas auto-generadas desde retenciones, que no generan este tipo de crédito):
  monto pagado, cuánto ya se ha compensado/usado (nuevo campo editable "Compensado/usado" en la
  tabla de arriba), el saldo disponible, cuándo vence, y su estado (Vigente / Por vencer /
  Crédito perdido). Al final, un total con el **saldo de crédito tributario acumulado
  disponible** (excluyendo los años ya vencidos).
- Se corrigió también que las filas auto-generadas desde retenciones ya no muestran un
  "vencimiento de crédito" (eso solo aplica al pago a cuenta real; una retención ya es un
  impuesto final, no un anticipo compensable con vencimiento).

- **Nuevo: "Anticipos de dividendos pagados por año"** (Escenarios) — reemplaza el campo
  plano que solo pedía un monto para "este año". Ahora es un desglose completo por año, igual
  que Pago a Cuenta:
  - Se llena solo con el total pagado de cada retención guardada en la Calculadora de
    retención, agrupado por año (marcado "🔗 Auto (retención)").
  - También puedes agregar entradas manuales para anticipos que no pasaron por la calculadora
    (por ejemplo, si empezaste a llevar el control desde 2025 y ya hay un pago hecho en 2026).
  - Muestra un total general, y cada año queda a la vista para llevar el control histórico
    completo, no solo del año actual.
  - Al generar escenarios, el monto de "anticipos" que se le pasa a la IA es automáticamente
    el total del año puesto en "Año de análisis" (sumando lo auto-generado y lo manual de ese
    año).
  - Al editar o eliminar una retención en la Calculadora, su anticipo vinculado se actualiza o
    se quita solo, igual que ya pasaba con "Pago a cuenta".

- **Corregido: el resumen de IA en Distribución Actual no avisaba si la Utilidad Acumulada
  había cambiado** — al traer un nuevo valor (con "↺ Traer valor de ese año" o editándolo a
  mano), el resumen/detalle generado antes por la IA se quedaba mostrado en pantalla usando el
  monto viejo, sin ninguna señal de que ya no correspondía. Ahora, si el campo "Utilidad
  acumulada total a repartir" cambia después del último cálculo, aparece un aviso rojo claro
  ("⚠️ Este resultado se calculó con una Utilidad Acumulada de $X, pero el campo de arriba
  ahora tiene $Y") indicando que hay que volver a presionar "✨ Calcular con IA".
- **Nuevo: dato informativo del pago a cuenta estimado en "Pago a cuenta sobre utilidades no
  distribuidas"** (Distribución Actual) — una tarjeta que muestra, usando la Utilidad Acumulada
  actual del Comparativo SRI y la tabla progresiva oficial (mismo cálculo que en Escenarios),
  cuánto sería el pago a cuenta estimado si no se distribuye antes del 31 de julio. Es solo
  informativo — no se registra automáticamente como un pago real (para eso sigue estando
  "+ Registrar pago a cuenta"), evitando mezclar una proyección con un pago que sí ocurrió.

- **Nuevo: los informes de retención se pueden volver a ver** — antes, el informe generado
  (individual + conjunto ejecutivo) solo se veía justo después de calcular, y desaparecía al
  cambiar de pestaña o recargar. Ahora, aunque ya se guarda el informe completo junto con cada
  retención, agregué el botón **"👁️ Ver informe"** en la lista de "Retenciones realizadas" —
  lo vuelve a mostrar en pantalla (y habilita "🖨️ Imprimir / Descargar PDF" sobre ese mismo
  informe) sin tener que recalcular nada.

- **Corregido: las retenciones realizadas no pasaban automáticamente a "Pago a cuenta"** —
  construí ambos sistemas por separado y nunca los conecté. Ahora, cada vez que calculas/
  guardas una retención en Escenarios, se crea o actualiza automáticamente su entrada
  correspondiente en "Pago a cuenta sobre utilidades no distribuidas" (Distribución
  Accionistas Actuales), con el monto del **impuesto retenido** de esa retención. Estas
  entradas aparecen marcadas con "🔗 Auto (retención)" y no se pueden editar ni eliminar
  directamente ahí — hay que hacerlo desde la retención en Escenarios, para que todo (Pago a
  Cuenta, Utilidad Repartida del Comparativo SRI) se mantenga sincronizado desde una sola
  fuente. Al eliminar la retención, su entrada vinculada en Pago a Cuenta se quita sola.

- **Nuevo: las retenciones calculadas ahora se guardan (editables y eliminables)** — en
  Dividendos → Escenarios → Calculadora de retención, cada vez que presionas "✨ Calcular
  retención y generar informes" el resultado se **guarda automáticamente** en una lista
  "📋 Retenciones realizadas (guardadas)" debajo de la calculadora, con: año, periodo, fecha,
  N° de accionistas, total pagado, total retenido, total neto, y forma de pago.
  - **✏️ Editar**: carga esa retención de vuelta en el formulario (periodo, fecha, año,
    modalidad, tipo de beneficiario, accionistas con sus montos) — al volver a calcular,
    **actualiza el mismo registro** en vez de crear uno nuevo.
  - **Eliminar**: quita el registro (y su efecto en el Comparativo SRI, ver abajo).
- **Nuevo: columna "Utilidad Repartida" en el Comparativo SRI** — se llena sola con la suma de
  las retenciones guardadas para cada año (no es editable ahí, se gestiona desde la
  Calculadora). La fórmula de "Utilidad Acumulada" ahora es: acumulado anterior + Utilidad a
  Distribuir − Utilidad Repartida — así que procesar una retención resta automáticamente ese
  monto de la utilidad acumulada de la empresa, reflejando que ya se pagó y dejó de estar
  retenida. Al eliminar una retención, esa resta se revierte sola.
- **Nuevo: forma de pago en "Pago a cuenta sobre utilidades no distribuidas"** (Distribución
  Accionistas Actuales) y también en cada retención guardada — botón "💳 Pago" que despliega un
  panel con dos opciones:
  - **Pago bancario**: agrega uno o varios pagos (cheque o transferencia), cada uno con monto,
    referencia/N° y fecha — se pueden ir sumando hasta completar el total; se puede seguir
    agregando más en cualquier momento.
  - **Envío a cuentas por pagar**: un monto que se va **acumulando** cada vez que agregas una
    cuenta por pagar nueva (para cuando el pago se divide en varias partes o hay varias cuentas
    pendientes con el tiempo).

- **Nuevo: campo "Fecha de retención" en la Calculadora de retención** (Dividendos →
  Escenarios) — junto al campo de "Etiqueta del periodo", ahora hay un selector de fecha
  específica (la fecha del acta/pago). Es opcional; si la llenas, aparece en el informe en
  pantalla, en el resultado de la IA (se le pasa como dato del cálculo) y en el PDF impreso,
  junto a la fecha en que se generó el informe (que son cosas distintas: una es cuándo ocurre
  la retención, la otra cuándo se emitió el documento).

- **Corregido: el informe ejecutivo, PDF y Excel mostraban una diferencia que ya no existía en
  pantalla** — la causa: la conciliación del informe/PDF/Excel comparaba el campo "Utilidad a
  Distribuir" en crudo de cada año contra SUMAN, mientras que el recálculo (y la fila "TOTAL
  ACUMULADO EMPRESA" en pantalla) trabajan con el **acumulado corrido** de cada año — dos
  lógicas distintas que podían no coincidir cuando hubo un salto de acumulado sin "Utilidad a
  Distribuir" explícita. Ahora las tres vistas (pantalla, informe/PDF, Excel) usan exactamente
  la misma comparación por acumulado corrido, así que si en pantalla ya dice "✓ cuadra", el
  informe ejecutivo, el PDF y el Excel también lo van a decir.

- **Corregido de raíz: el recálculo no cuadraba cuando había un año sin "Utilidad a Distribuir"
  pero con salto en "Utilidad Acumulada"** — esto pasa, por ejemplo, cuando sobrescribiste
  manualmente el acumulado de un año sin llenar la "Utilidad a Distribuir" de ese mismo año. El
  botón "🔄 Recalcular desde Comparativo SRI + % de Capital" ahora usa el **aumento real del
  acumulado entre un año y el anterior** (no solo el campo "Utilidad a Distribuir") como el
  monto a repartir cada año — así cualquier salto, venga de donde venga, siempre se reparte y
  el total del Historial de Dividendos cuadra exactamente con la Utilidad Acumulada final del
  Comparativo SRI. Además, si un año no tiene su propio dato de capital social, automáticamente
  usa el capital del año siguiente más cercano que sí tenga datos (en vez de repartir con 0%
  para todos). Verificado con una simulación matemática antes de entregarlo.

- **Nuevo: informe de diferencias entre Comparativo SRI y Historial de Dividendos** — botón
  "🔍 Ver informe de diferencias con Comparativo SRI" en "Trabajar con Resúmenes". Muestra, año
  por año, la "Utilidad a Distribuir" del Comparativo SRI contra la fila SUMAN del Historial de
  Dividendos, resalta en rojo los años que no cuadran, y suma la diferencia total al final.
  Útil para detectar rápido dónde se desalinearon ambas tablas (normalmente porque se editó un
  valor a mano después de la última vez que se usó "🔄 Recalcular").
- **Nuevo: Imprimir, Descargar PDF y Descargar Excel en "Trabajar con Resúmenes"** — igual que
  en el Comparativo SRI, genera un informe ejecutivo profesional con: resumen ejecutivo (capital
  actual, utilidad acumulada, total distribuido histórico, diferencia total vs. Comparativo),
  el Historial de Capital Social completo, el Historial de Dividendos completo, y la
  Conciliación año por año con el Comparativo SRI (filas con diferencia resaltadas en rojo). El
  Excel exporta todo en 3 hojas separadas: Capital Social, Historial Dividendos, y Conciliación.

- **Corregido: faltaba el total en la columna "TOTAL ACUMULADO" de las filas SUMAN y TOTAL
  ACUMULADO EMPRESA** — esas celdas quedaban vacías; ahora muestran el gran total (suma de
  todos los años), que debe coincidir con la suma de la columna "TOTAL ACUMULADO" de todos los
  accionistas.

- **Simplificado: Historial de Dividendos por accionista** — se quitaron las columnas
  "IMP. RENTA" y "A PAGAR" (ya no necesarias en esta tabla). La columna "TOTAL" se renombró a
  **"TOTAL ACUMULADO"** por accionista (sigue siendo la suma de todos sus años, editable). La
  fila resumen de toda la empresa se renombró a "TOTAL ACUMULADO EMPRESA" para no confundirla
  con la columna por accionista — sigue comparándose visualmente contra la "Utilidad Acumulada"
  del Comparativo SRI... (✓/⚠ por año).

- **Nuevo: fila "TOTAL ACUMULADO" en Historial de Dividendos** — debajo de SUMAN, muestra la
  suma corrida año por año, y bajo cada celda se compara automáticamente contra la "Utilidad
  Acumulada" del Comparativo SRI... para ese mismo año: ✓ verde si cuadra, ⚠ rojo con el monto
  del Comparativo si no coincide — para verificar visualmente que ambas tablas están alineadas.
- **Reconectado: las 3 tarjetas de "Trabajar con Resúmenes" vuelven a venir del Comparativo
  SRI** (cuando ves la empresa completa, sin filtrar por accionista): "Utilidad Acumulada a la
  fecha", "Impuesto Causado histórico", y "Participación Repartida histórica" (reemplaza a
  "Neto histórico pagado"). Ahora que existe el botón "🔄 Recalcular desde Comparativo SRI + %
  de Capital", tiene sentido que ambas fuentes se mantengan visibles y comparables una junto a
  la otra — se agregó una nota junto a las tarjetas aclarando que para cambiarlas hay que
  editar el Comparativo SRI directamente (o usar el botón de recálculo), no el Historial de
  Dividendos. Cuando filtras por un accionista específico, las tarjetas vuelven a su cálculo
  anterior basado en el historial de ese accionista (el Comparativo SRI es a nivel de empresa,
  no por accionista).

- **Nuevo: recalcular el Historial de Dividendos desde Comparativo SRI + % de Capital** — en
  "Trabajar con Resúmenes", botón "🔄 Recalcular desde Comparativo SRI + % de Capital" sobre la
  tabla de "Historial de dividendos". Para cada año, toma la "Utilidad a Distribuir" del
  Comparativo SRI/Súper Cías/Contable y la reparte entre los accionistas según su % **real** de
  participación ese año específico (capital de cada accionista ese año ÷ capital total de la
  empresa ese año, del Historial de capital social) — reemplazando los valores por accionista y
  año, para que el historial de dividendos quede consistente con esas dos fuentes en vez de
  depender solo de lo que traía el Excel original. Pide confirmación antes de aplicar (porque
  sobrescribe los valores por año existentes); los montos de IMP. RENTA y A PAGAR no se tocan,
  se dejan para ajuste manual.

- **Nuevo: cálculos legales determinísticos (no solo estimados por IA)** en Dividendos:
  - **Valores oficiales agregados**: SBU por año (2021-2026, $400 a $482), franja exenta = 3 SBU
    del año de la distribución, tarifas de retención (12% residente, 10% no residente general,
    12% beneficiario efectivo residente, 14% paraíso fiscal), y la tabla progresiva oficial de
    Impuesto a la Renta de Personas Naturales 2026 (Resolución NAC-DGERCGC25-00000043, tramos
    de 0% a 35%), usada para estimar el pago a cuenta sobre utilidades no distribuidas (Art.
    39.2.1 LRTI).
  - **Escenarios**: la "Utilidad acumulada no distribuida" ahora se puede traer directamente del
    Comparativo SRI/Súper Cías/Contable para el "Año de análisis" elegido (botón "↺ Traer del
    Comparativo SRI"), y se agregó una tarjeta de referencia que muestra el **pago a cuenta
    estimado** aplicando la tabla progresiva oficial sobre esa utilidad acumulada — este valor
    también se envía a la IA como dato ya calculado.
  - **Calculadora de retención por accionista(s) y periodo**: ahora tiene un selector de "Tipo
    de beneficiario" (define la tarifa exacta), calcula en el propio navegador (no depende de
    que la IA "adivine" el número) la franja exenta disponible por accionista, la base
    imponible, la retención y el neto a pagar — todo visible en la tabla en pantalla, en tiempo
    real. Estos valores exactos se le pasan a la IA como "cálculo ya hecho" para que redacte el
    informe sobre ellos sin recalcularlos ni cambiarlos.

- **Movido: "🧠 Recomendación de distribución con IA"** — pasó de "Trabajar con Resúmenes" a
  **"Distribución Accionistas Actuales"**. Ya no tiene la opción de "solo para un accionista"
  (ese filtro no existe en la nueva ubicación); ahora siempre calcula para todos los
  accionistas actuales de la empresa seleccionada, según su % de participación.
- **Corregido: las tarjetas de resumen en "Trabajar con Resúmenes" no se actualizaban con
  los nuevos valores de utilidades por año** — esto fue una consecuencia de un cambio anterior
  que las hacía depender del Comparativo SRI (una tabla de datos completamente separada), así
  que editar el historial de dividendos en esta misma pestaña ya no se reflejaba ahí. Se
  revirtió: las tarjetas "Utilidad/dividendo histórico", "Impuesto de renta histórico" y "Neto
  histórico pagado" vuelven a calcularse a partir del historial de dividendos de esta misma
  pestaña, así que se actualizan de inmediato al editar cualquier valor o agregar un año nuevo.

- **Cambiado: las 3 tarjetas históricas de "Trabajar con Resúmenes" ahora vienen del
  Comparativo SRI/Súper Cías/Contable** (cuando estás viendo la empresa completa, sin filtrar
  por accionista):
  - **"Utilidad acumulada a la fecha"** — antes sumaba el historial de dividendos por
    accionista; ahora toma la "Utilidad Acumulada" del último año con datos en el Comparativo
    SRI... para esta empresa.
  - **"Impuesto Causado histórico"** — ahora es la suma de la columna "Impuesto Causado" del
    Comparativo SRI... de todos los años, en vez del impuesto de renta retenido por accionista.
  - **"Participación Trabajadores Repartida histórica"** (antes "Neto histórico pagado") —
    ahora es la suma de la columna "Participación Trabajadores Repartida" del Comparativo
    SRI... de todos los años.
  Cuando filtras por un accionista específico, estas 3 tarjetas vuelven a su cálculo anterior
  (basado en el historial de dividendos de ese accionista), ya que el Comparativo SRI es a
  nivel de empresa completa, no por accionista.

- **Movido: "Pago a cuenta sobre utilidades no distribuidas"** — pasó de "Trabajar con
  Resúmenes" a **"Distribución Accionistas Actuales"**, donde tiene más sentido (ya se usaba
  ahí para el plan multi-año y en Escenarios). Además, ahora es completamente **editable y
  eliminable**: cada pago registrado (año, monto, observación) tiene campos editables que se
  guardan solos al cambiar, y un botón "Eliminar" por fila — antes solo se podía registrar, no
  corregir ni borrar.

- **Nuevo: traer la Utilidad Acumulada del Comparativo SRI a "Distribución Accionistas
  Actuales"** — arriba del campo "Utilidad acumulada total a repartir" hay un selector de año
  y un botón "↺ Traer valor de ese año". Al presionarlo, trae la "Utilidad Acumulada" ya
  calculada en el Comparativo SRI/Súper Cías/Contable para **la misma empresa** que tienes
  seleccionada aquí, hasta el año elegido, y la usa como base a repartir — sin tener que
  volver a sumarla a mano. Reutiliza exactamente la misma lógica de cálculo que la pestaña
  Comparativo, así que el número siempre coincide con lo que ves ahí. Recuerda presionar
  "💾 Guardar" después para conservarlo.

- **Nuevo: alerta visual cuando "Participación Trabajadores" y "Participación Trabajadores
  Repartida" difieren** (diferencia mayor a 1 centavo), en el Comparativo SRI:
  - **En pantalla**: la celda de "Participación Trabajadores Repartida" de ese año se resalta
    en rojo, con un aviso "⚠️ difiere de Particip. Trabajadores" debajo.
  - **En el informe ejecutivo (Imprimir/PDF)**: la misma celda se resalta en rojo dentro de la
    tabla de detalle, y además aparece una tarjeta roja en el resumen ejecutivo con el conteo de
    años afectados, más un párrafo de alerta listando cuáles años tienen la diferencia.

- **Nuevo: editar los datos importados en Dividendos** — en "Trabajar con Resúmenes", tanto el
  "Historial de capital social" como el "Historial de dividendos" ahora son completamente
  editables: cada celda (por accionista y por año, incluyendo TOTAL, IMP. RENTA y A PAGAR) es
  un campo editable que se guarda solo al salir de él. Útil para corregir algo del Excel
  importado sin tener que volver a subir el archivo completo. La fila "SUMAN" se recalcula
  automáticamente cuando editas cualquier valor de ese año.

- **Corregido: el tab activo en Dividendos se quedaba marcado en "Importar"** — al cambiar de
  pestaña (Auditoría, Escenarios, etc.), el contenido sí cambiaba, pero el resaltado visual del
  botón activo se quedaba pegado en la última pestaña que se pintó desde cero (normalmente
  "Importar", al entrar al módulo), porque la barra de pestañas solo se dibujaba una vez y
  nunca se volvía a actualizar. Ahora, al cambiar de pestaña, se actualiza directamente cuál
  botón tiene la clase "activo", así que el resaltado siempre coincide con la pestaña que
  estás viendo. Se revisaron los demás módulos con pestañas similares (Elaboración, Revisión de
  Documentos, Documentos Legales, Equipos de Trabajo, Área Bancaria) y no tenían este problema.

- **Nuevo: pestaña "📊 Comparativo SRI/Súper Cías/Contable"** en Dividendos — una tabla año por
  año desde **1992** hasta el año actual, por empresa, con estas columnas:
  - **SRI**, **Súper Cías**, **Contable** — tres valores manuales de utilidad, uno por fuente.
  - **Valor Real** — un selector para elegir cuál de los 3 anteriores se considera el valor
    real de ese año; muestra el monto elegido en negrita debajo del selector.
  - **Participación Trabajadores** — se calcula sola como el **15% del Valor Real**, pero es
    editable: si escribes un valor manual queda guardado así ("valor manual"); si borras el
    campo, vuelve a calcularse el 15% automáticamente ("auto 15% del Valor Real").
  - **Impuesto Causado**, **Reserva Legal**, **Otras Reservas** — campos manuales.
  - **Utilidad a Distribuir** — ahora se **calcula sola**: Valor Real − Participación
    Trabajadores Repartida − Impuesto Causado − Reserva Legal − Otras Reservas. Editable: si
    escribes un valor manual, lo respeta ("valor manual"); si lo dejas vacío, vuelve a
    calcularse solo ("auto").
  - **Utilidad Acumulada** — encadenada año a año: arranca en **0 en 1991** (el año anterior
    al inicio de la tabla) y cada año suma su "Utilidad a Distribuir" al acumulado del año
    anterior. Es editable: si sobrescribes el acumulado de un año en particular, **todos los
    años posteriores recalculan automáticamente** tomando ese valor sobrescrito como su nueva
    base (en cascada) — y si vuelves a dejarlo vacío, retoma el cálculo automático desde ahí.
  - **Participación Trabajadores Repartida** — nueva columna, manual (o importable desde
    Excel), independiente de la "Participación Trabajadores" calculada automáticamente — para
    registrar el monto que realmente se repartió, si es distinto al 15% teórico.
  - **Nuevo: importar desde Excel** — dentro de la pestaña, con la empresa seleccionada, hay un
    botón para subir un Excel con una columna de año y columnas tituladas "Impuesto Causado",
    "Participación Trabajadores" y/o "Reserva Legal" (en cualquier posición) — la app detecta
    las columnas por su encabezado y el año automáticamente, y llena esos 3 campos para cada
    año encontrado, dejando lo demás intacto.
  - **Nuevo: Imprimir, Descargar PDF y Descargar Excel** — botones junto al título de la tabla:
    - **🖨️ Imprimir / Informe ejecutivo** y **⬇️ Descargar PDF** generan un informe con diseño
      profesional (no es solo la tabla en crudo): encabezado con línea de color, resumen
      ejecutivo con tarjetas (años con datos, rango de años, utilidad promedio anual, utilidad
      acumulada al año actual), un párrafo introductorio, y la tabla completa con formato de
      moneda y la fuente del "Valor Real" junto a cada monto. En A4 horizontal para que quepan
      todas las columnas.
    - **⬇️ Descargar Excel** exporta la tabla completa a `.xlsx`, incluyendo si cada valor
      calculado (Participación, Utilidad a Distribuir, Utilidad Acumulada) es automático o fue
      sobrescrito manualmente.
  - **Utilidad Acumulada** — se calcula sola, sumando la "Utilidad a Distribuir" de todos los
    años desde 1992 hasta ese punto (no es editable, es un total corrido).
  Cada celda se guarda automáticamente al salir de ella (no hace falta un botón de guardar
  aparte). La tabla tiene scroll horizontal por la cantidad de columnas, y la columna "Año"
  queda fija a la izquierda para ubicarte mejor al desplazarte.

- **Corregido: el "Avance" decía "Sin puntos" aunque sí hubiera puntos** — la causa: al abrir
  "Seguimiento" en un acta antigua (con "Asuntos tratados" en texto plano), la conversión a
  puntos estructurados se hacía **solo en memoria**, nunca se guardaba en Firebase. Por eso esa
  vista SÍ mostraba los puntos (los tenía en memoria), pero la tabla principal —que carga los
  datos frescos de Firebase— nunca los veía, y mostraba "Sin puntos". Ahora esa conversión se
  guarda de inmediato en Firebase apenas ocurre, así que queda reflejada en todos lados
  (tabla, % de Avance, impresión) de forma consistente.
  - **Recomendación**: abre "📌 Seguimiento" en cada acta antigua una vez, para que la
    conversión quede guardada — después ya no hace falta repetirlo.
- **Renombrado**: la sección de puntos tratados ahora se llama "📌 Puntos tratados — Para
  Avance" (y el campo para agregar uno dice "Nuevo punto (Para Avance)"), para dejar claro que
  esos puntos son los que determinan el % de Avance de la reunión.

- **Nuevo: % de avance en Actas de Reunión** — calculado automáticamente según el estado de
  los puntos tratados: **Cerrado = 100%**, **En proceso = 50%**, **Pendiente = 0%**, promediado
  entre todos los puntos de la reunión. Se ve en 3 lugares:
  - Columna "Avance" en la lista de actas (con color: verde 100%, amarillo ≥40%, rojo <40%).
  - Barra de progreso visual dentro de "📌 Seguimiento", con el desglose de cuántos puntos
    están cerrados/en proceso/pendientes — se actualiza sola cada vez que cambias el estado de
    un punto o agregas uno nuevo.
  - En el acta impresa, junto a la fecha.

- **Nuevo: seguimiento de puntos tratados en Actas de Reunión** — nuevo botón "📌 Seguimiento"
  en la lista de actas. Ahí puedes agregar cada punto tratado en la reunión, y a cada punto
  sumarle actualizaciones de seguimiento **las veces que haga falta** (en la misma sesión o en
  cualquier momento posterior, no solo al crear el acta) — queda un historial completo con
  fecha de cada novedad/avance, sin perder las anteriores. Cada punto también tiene un estado
  (Pendiente / En proceso / Cerrado) que puedes cambiar en cualquier momento.
  - **Compatibilidad**: las actas que ya tenías (con "Asuntos tratados" en texto libre) se
    convierten automáticamente a puntos individuales la primera vez que abres su seguimiento,
    sin perder el texto original.
  - El acta impresa ahora muestra "Puntos tratados y seguimiento" con el historial completo de
    cada punto en vez de solo la lista plana de asuntos.

- **Nuevo: selector de tema claro/oscuro** — en el Dashboard, arriba a la derecha, dos botones
  "🌙 Oscuro" / "☀️ Claro" para elegir cómo se ve la app. La preferencia se guarda en el
  navegador (localStorage) y se recuerda la próxima vez que entres, sin necesidad de volver a
  elegirlo. Toda la interfaz usa variables de color, así que el cambio aplica a todos los
  módulos (tablas, tarjetas, píldoras de estado, formularios, etc.), no solo al Dashboard.
  La pantalla de inicio de sesión mantiene su diseño oscuro de bienvenida en ambos casos.

- **Corregido: el número de memo/oficio aparecía dos veces** — el encabezado que agrega la app
  (con el número real, ej. "N° MEMO-2026-0001") es correcto, pero el texto que genera la IA a
  veces incluía su propia línea "MEMORANDO N° ___-2026" (en blanco, porque la IA no conoce el
  número real al momento de redactar). Dos correcciones:
  - El prompt de la IA ahora le indica explícitamente que NO incluya esa línea (el sistema ya
    la agrega aparte), tanto al generar como al revisar/corregir.
  - Para los memos/oficios que ya tenían esa línea en blanco guardada de antes, se limpia
    automáticamente y en silencio la primera vez que abres el documento — no hace falta
    regenerarlo ni hacer nada manual.

- **Corregido de raíz: documentos definitivos sin número, mostraban "DOCUMENTO DEFINITIVO"
  en vez del número** — el problema real: como el botón "Marcar como definitivo" desaparece
  una vez que el documento YA está confirmado, la salvaguarda anterior (que asignaba el número
  al presionar ese botón) nunca llegaba a ejecutarse para los documentos que ya estaban
  confirmados desde antes. Ahora la corrección es automática al **abrir** el documento: si
  detecta que está confirmado pero sin número, se lo asigna al instante y en silencio, sin que
  el usuario tenga que hacer nada — basta con abrir el memo/oficio una vez y ya queda con su
  número correcto para imprimir/descargar de ahí en adelante.

- **Nuevo en Memos y Oficios: número automático, autoguardado, y descarga en PDF**
  - **Numeración automática**: el número interno (ej. `OFICIO-2026-0001`) ahora se asigna
    apenas creas el memo/oficio (incluido al crearlo desde "Responder este trámite") — ya no
    hace falta presionar "Confirmar" para tener un número. El botón "Confirmar" pasó a llamarse
    **"✅ Marcar como definitivo"**, y solo bloquea la edición cuando ya terminaste (el número
    no cambia al hacerlo).
  - **Autoguardado**: el contenido ahora se guarda solo al salir del cuadro de texto (además
    de seguir teniendo el botón "💾 Guardar cambios manuales" por si prefieres guardarlo tú
    mismo). Se ve un aviso "Guardado automáticamente [hora]" para confirmarlo.
  - **Descargar PDF**: nuevo botón "⬇️ Descargar PDF" junto a "🖨️ Imprimir" — abre el diálogo
    de impresión del navegador con "Guardar como PDF" ya disponible (mismo mecanismo que usa el
    resto de la app para generar PDF, ya que no se carga una librería de PDF en el navegador).
  - **Descargar Word**: nuevo botón "⬇️ Descargar Word" junto a Imprimir y Descargar PDF —
    genera un archivo .doc descargable directamente (sin diálogo de impresión), reutilizando
    el mismo mecanismo que ya usan Documentos Legales, Actas de Junta y Cesión de Acciones.

- **Nuevo: Responder trámite con Memo/Oficio (vinculado)** — en la pestaña "Datos" de cada
  trámite (Público o Privado), nueva sección "📝 Responder este trámite" con dos botones:
  "Responder con Oficio" y "Responder con Memo". Al presionarlos:
  - Crea un nuevo documento en "Memos y Oficios", con la institución/asunto/N° de oficio ya
    pasados como contexto de la solicitud.
  - Si ya generaste un Diagnóstico IA con "borrador de oficio de respuesta", ese texto se usa
    directamente como contenido inicial del oficio (sin tener que copiarlo a mano).
  - Te lleva directo al nuevo documento en "Memos y Oficios" para seguir editándolo/revisándolo
    con IA como siempre.
  - El vínculo queda guardado en ambos sentidos: desde el trámite hay un botón "Abrir respuesta
    vinculada", y desde el memo/oficio aparece una nota "🔗 Vinculado al trámite..." con un
    botón "Ver trámite" para regresar.

- **Nuevo: filtros por estado y fecha en Trámites** (Públicos y Privados) — arriba de la
  tabla ahora hay 3 filtros: **Estado** (Pendiente / En proceso / Resuelto / Vencido — este
  último calculado automáticamente si la fecha de vencimiento ya pasó y no está Resuelto) y
  un rango de **fechas de recepción** (Desde/Hasta). Se combinan entre sí, y hay un botón
  "Limpiar filtros" para volver a ver todos los trámites.

- **Nuevo: link de OneDrive/Drive en "Editar trámite"** — en Trámites Públicos y Privados,
  al crear/editar un trámite (botón "Editar datos") ahora hay un campo para pegar el enlace de
  OneDrive/Google Drive directamente ahí, sin tener que ir a la pestaña Soportes. Se guarda en
  el mismo campo que usa la pestaña "Soportes" → "Link general de respaldo", así que aparece
  automáticamente ahí, listo para analizarlo con IA (o subir el ZIP como alternativa) sin tener
  que volver a pegarlo.

- **Nuevo: analizar un ZIP con IA (sin guardarlo)** — tanto en Equipo de Trabajo ("Link general
  de respaldo") como en Trámites (pestaña "Soportes"), ahora se puede subir un archivo **.zip**
  con varios documentos de respaldo (PDF, Excel, Word, TXT) en vez de depender de un enlace.
  El ZIP se procesa **completamente en el navegador** (con JSZip) — se extrae el texto de cada
  archivo interno reutilizando la misma lógica de lectura que ya existía, y solo el contenido
  extraído se envía a la IA para el análisis. **Ni el ZIP ni los archivos que trae adentro se
  guardan en Firebase ni en ningún lado** — solo se persiste el resultado del análisis de la
  IA (igual que con el link general), para no ocupar espacio de almacenamiento.
  Límites: hasta 3 PDF sin texto extraíble por ZIP se envían para lectura nativa de la IA (con
  el límite de 4 MB por PDF ya existente); el resto de archivos no legibles se listan al final
  del análisis para que sepas cuáles no se pudieron procesar.
  Se agregó la librería JSZip (cdnjs) para esto.

- **Actualizado/aclarado: lectura de enlaces de OneDrive/SharePoint** — se confirmó que la API
  `api.onedrive.com` (el método "oficial" documentado por Microsoft) también exige
  autenticación ahora, incluso para archivos compartidos públicamente (responde HTTP 401).
  Microsoft ha ido cerrando progresivamente el acceso programático sin OAuth a OneDrive. La
  función ahora intenta dos caminos (la API, y como respaldo forzar `download=1` en el enlace
  original, que a veces funciona en enlaces personales 1drv.ms) y, si ninguno funciona, lo dice
  claramente: **es una limitación real de Microsoft, no un problema de la app ni de tus
  permisos de enlace**. En ese caso, la única forma confiable es descargar el archivo y subirlo
  directamente con "Adjuntar archivo" (que sí funciona siempre, para cualquier proveedor).
  Google Drive sigue teniendo mejor tasa de éxito porque no requiere una API con OAuth para
  archivos realmente públicos.

- **Mejorado: lectura de enlaces de Google Drive** — Google Drive casi siempre interpone una
  página de "confirmación de virus" antes de entregar el archivo real, incluso para archivos
  pequeños (no es un problema de permisos). La función ahora detecta esa página automáticamente
  y sigue el flujo de confirmación (extrae el token/uuid y vuelve a pedir el archivo) para
  intentar llegar al contenido real, en vez de rendirse en el primer intento.
  Si aun así no se puede resolver (por ejemplo, si Google exige inicio de sesión o cambia el
  formato de esa página), el error ahora incluye un **detalle técnico** que puedes copiar y
  compartir para seguir ajustando la función si hace falta. Mientras tanto, la alternativa que
  **siempre funciona** es descargar el archivo y subirlo directamente con "Adjuntar archivo".

- **Corregido/aclarado: error HTTP 403 al leer un enlace** — no es un problema del permiso del
  enlace (aunque esté en "cualquiera con el enlace puede ver"). Google Drive/Docs y OneDrive
  bloquean con frecuencia, por política antibots, las solicitudes automáticas que llegan desde
  servidores en la nube (como la función de Netlify que lee el enlace) — es distinto a cuando
  tú abres el enlace desde tu navegador. Se agregó un encabezado de navegador a la solicitud
  para reducir (no elimina del todo) estos bloqueos, y ahora el error muestra un mensaje claro
  explicando esto en vez de sugerir revisar el permiso. Cuando ocurra, la única alternativa
  confiable es descargar el archivo y subirlo directamente con "Adjuntar archivo".

- **Nuevo: Link general de respaldo en Trámites (pestaña "Soportes")** — igual que en Equipo de
  Trabajo: un solo campo para pegar UN enlace de OneDrive/Google Drive y un solo checkbox
  ("Analizar este enlace con IA como respaldo de todos los documentos requeridos"). Aplica tanto
  a Trámites Públicos como Privados, ya que comparten la misma pestaña. Al marcarlo, la IA lee
  el enlace y evalúa si ese documento justifica los documentos requeridos listados arriba,
  usando el mismo motor de "Revisar soportes con IA" ya existente (documento por documento:
  completo/incompleto/faltante, con recomendaciones). Si además pegaste texto manualmente o
  subiste un archivo, se combina todo en el mismo análisis.

- **Nuevo: Link general de respaldo (Equipo de Trabajo)** — debajo de "Puntos requeridos del
  proyecto" hay un solo campo para pegar UN enlace de OneDrive/Google Drive y un solo checkbox
  ("Analizar este enlace con IA como respaldo de todos los puntos"). Al marcarlo, la IA lee ese
  enlace y evalúa, **punto por punto**, si ese único documento lo respalda o justifica —
  mostrando el resultado en una tabla (✅ sí / 🟡 parcial / 🔴 no, con comentario) más
  recomendaciones generales. Funciona mejor con enlaces públicos y con PDF, Google Docs o
  Google Sheets.

- **Nuevo: la IA ahora lee los enlaces de OneDrive/Drive en Equipo de Trabajo** — cuando
  adjuntas un link como soporte de un punto y presionas "🧠 IA: ¿los soportes justifican esto?",
  la app ya no se limita a decirle a la IA que "existe un enlace" — intenta leer su contenido
  real (usando la misma función serverless de Trámites) y se lo pasa junto con los demás
  soportes para el análisis. Mismas condiciones que en Trámites: funciona mejor con enlaces
  **públicos** y con PDF, Google Docs, Google Sheets o texto plano; si un enlace no se puede
  leer (privado, muy grande, formato no soportado), la IA lo trata solo como referencia sin su
  contenido, y el análisis continúa igual con lo que sí se pudo leer.

- **Nuevo: Observaciones y Enlaces en Trámites Públicos/Privados** — en la pestaña "Datos" de
  cada trámite ahora hay:
  - Un campo de **Observaciones** (texto libre, editable y guardable).
  - Una sección de **Enlaces** (OneDrive, Google Drive, Google Docs/Sheets, etc.) — pegas el
    enlace con una descripción opcional, y queda ahí para abrirlo con un clic.
  - Botón **"🧠 Leer con IA"** por cada enlace: intenta traer el contenido del documento
    (a través de una función serverless, para evitar problemas de CORS) y lo manda directo al
    mismo análisis de "Diagnóstico IA" que ya existía — el resultado aparece en esa pestaña.
  - **Funciona mejor con**: PDF, Google Docs, Google Sheets, y texto plano.
  - **Limitaciones honestas** (se avisan en la propia app si ocurren): el enlace debe ser
    público ("cualquiera con el enlace puede ver"); los PDF de más de 4 MB no se pueden enviar
    a la IA por esta vía; los archivos de Google Drive de más de ~25 MB muestran una página de
    confirmación de virus que esta función no puede resolver automáticamente; Word, Excel e
    imágenes no se leen por este medio — para esos casos, descarga el archivo y súbelo
    directamente en la pestaña "Soportes" (que sí puede leerlos).
- **Nueva función serverless**: `netlify/functions/leer_enlace.js`, expuesta en
  `/api/leer-enlace` (agregado el redirect correspondiente en `netlify.toml`).

- **Corregido: "No se pudo eliminar el adjunto: Cannot set properties of null"** — el borrado
  en Firebase SÍ funcionaba, pero si el modal del punto ya se había cerrado (o la vista cambió)
  antes de que la operación terminara, la app intentaba actualizar un elemento del DOM que ya no
  existía y eso disparaba el error. Ahora todas las actualizaciones de pantalla en Equipo de
  Trabajo (adjuntar, eliminar, analizar con IA) verifican primero que el elemento siga presente;
  si no, simplemente omiten la actualización visual (el dato ya quedó guardado correctamente) en
  vez de mostrar un error. Para ver el resultado actualizado en ese caso, basta con volver a abrir
  el proyecto.

- **Corregido: no dejaba eliminar adjuntos, y se ponía lento/se quedaba "leyendo archivo"** —
  la causa raíz era que los PDF pesados (en base64) se guardaban DENTRO del mismo array de
  "puntos" del proyecto, que se reescribe completo en Firebase con cada cambio. Es decir, borrar
  o editar un solo punto obligaba a resubir TODOS los PDF pesados de TODOS los puntos del
  proyecto cada vez — de ahí la lentitud y los fallos silenciosos al eliminar.
  - Ahora los PDF pesados se guardan en una ruta separada (`equipos_pdfs`), y el punto solo
    guarda una referencia liviana (`pdfRef`). Editar o eliminar un punto ya no toca los PDF de
    los demás.
  - Al eliminar un soporte con PDF adjunto, también se borra su PDF de esa ruta separada.
  - Al analizar un punto, el PDF se carga bajo demanda justo antes de llamar a la IA (no se
    mantiene cargado en memoria todo el tiempo).
  - Se agregó un **límite de 15 MB** para siquiera intentar leer el texto localmente (evita que
    el navegador se trabe intentando renderizar cada página de un escaneo pesado), y un
    **timeout de 20 segundos** de seguridad para esa lectura.
  - Se agregó un **límite de 4 MB** para el envío del PDF a la IA (Netlify tiene un límite de
    tamaño de solicitud); si el archivo lo supera, se avisa claramente en vez de fallar en
    silencio, sugiriendo comprimirlo o dividirlo.
  - Todas las operaciones ahora muestran un mensaje de error visible (con `alert`) si algo falla,
    en vez de fallar sin avisar.
  - **Ruta nueva en Realtime Database**: `equipos_pdfs`.

- **Corregido: la IA decía "se requiere documento legible" con PDF escaneados** — el bug real
  era que muchos PDF escaneados sí devuelven un poco de texto "basura" al extraerlo (metadatos,
  números de página sueltos, una capa de OCR parcial), y la app lo consideraba "con texto" —
  nunca activaba el envío directo del PDF a la IA, y le mandaba solo ese texto inútil. Ahora hay
  un umbral: si el texto extraído tiene menos de 40 caracteres útiles, se trata igual que "sin
  texto" y se adjunta el PDF para que la IA lo lea de forma nativa. También se reforzó el prompt
  para dejar explícito que los PDF adjuntos SÍ son legibles y deben analizarse directamente,
  sin importar lo que diga el aviso técnico de "no se pudo extraer texto".
  ⚠️ Los soportes que ya subiste ANTES de esta corrección (con solo texto basura guardado, sin
  el PDF en base64) no se pueden recuperar automáticamente — hay que eliminarlos (ya se puede,
  ver mejora anterior) y volver a subir el archivo.

- **Nuevo: eliminar adjuntos en Equipo de Trabajo** — cada soporte/adjunto de un punto (archivo
  o link) ahora tiene un botón "×" para eliminarlo individualmente.
- **Nuevo: lectura nativa de PDF escaneados sin texto** — cuando subes un PDF y no se puede
  extraer texto automáticamente (por ejemplo, es un escaneo o solo contiene imágenes), la app
  ya no se limita a avisar que no pudo leerlo: guarda el PDF y, al presionar "IA: ¿los soportes
  justifican esto?", lo envía directamente a Claude (que sí puede leer PDFs de forma nativa,
  incluyendo imágenes y tablas escaneadas dentro del archivo) para que lo analice visualmente.
  Se ve un ícono 🖼️ junto al adjunto para indicar que se leerá de esta forma.
  ⚠️ Como el PDF viaja completo (en base64) hacia la función serverless, evita adjuntar
  escaneos extremadamente pesados (varias decenas de MB), ya que Netlify tiene un límite de
  tamaño de solicitud.

- **Nuevo: Generar plan multi-año con IA** (en "Distribución Accionistas Actuales" → Plan de
  distribución por año) — en vez de agregar años uno por uno manualmente, puedes pedirle a la
  IA que genere una recomendación de plan completo (ella decide cuántos años, normalmente
  2-5), mostrando el monto de cada año Y el acumulado, con retención estimada y recomendación
  por año. El plan generado reemplaza la tabla de años, y sigue siendo editable a mano después.
- **Escenarios: utilidad acumulada auto-calculada** — al elegir la empresa, el campo "Utilidad
  acumulada no distribuida" ahora se llena automáticamente (suma de todos los años), editable.
- **Escenarios: nuevos campos manuales** — "Anticipos de dividendos ya pagados este año" y
  "Retenciones ya realizadas por distribución" (con nota sobre la ventana de 3 años para
  compensar el pago a cuenta), ambos considerados por la IA al generar los escenarios.
- **Nuevo: agregar año de capital social manualmente** — en "Trabajar con Resúmenes", junto a
  la opción de agregar año de dividendos, ahora también puedes agregar un año nuevo de capital
  social por accionista (útil para aumentos de capital o completar años faltantes).

- **Rediseñado: Calculadora de retención por accionista(s) y periodo** (en "🧭 Escenarios") —
  ahora calcula automáticamente "Le corresponde" por accionista según la modalidad elegida:
  - **Accionistas actuales**: los accionistas actuales (capital > 0 en el último año) son
    dueños de TODA la utilidad acumulada histórica, repartida según su % de participación hoy.
  - **Accionistas de ese año (histórico)**: cada accionista recibe lo que realmente le
    correspondió ese año específico según los datos importados.
  Se agregó un selector de año, y una columna separada "Valor a repartir" (editable, por
  defecto igual a "Le corresponde") — la retención se calcula sobre el valor a repartir, no
  sobre lo que le correspondería en teoría, permitiendo pagar solo una parte si se desea.

- **Nuevo: Calculadora de retención por accionista(s) y periodo** (dentro de la pestaña
  "🧭 Escenarios") — elige la empresa, marca uno o varios accionistas, ingresa el periodo y el
  valor que corresponde pagarle a cada uno; si ya se le entregó un anticipo, indícalo para que
  se reste. La IA calcula la retención de impuestos según la legislación vigente y emite: un
  **informe individual** por cada accionista (con base de cálculo, franja exenta, tarifa,
  retención y neto a pagar) y un **informe conjunto ejecutivo** con los totales agregados
  (suma a pagar, suma a retener, suma neta). Incluye botón de Imprimir/Descargar PDF.

- **Nuevo: pestaña "🧾 Resumen de Capital"** — por empresa, detalle de cada socio: capital
  (USD), acciones equivalentes (1 acción = USD $1), % de participación, y su clasificación
  (Actual/Anterior). Filtro para ver todos, solo actuales, o solo anteriores. Un socio se
  considera "Actual" si tiene capital > 0 en el último año registrado; si ya no tiene saldo
  pero lo tuvo antes, se marca "Anterior" mostrando su último capital con saldo y el año.
- **Mejorado: retención en el Plan por Año** — la IA ahora calcula la retención de cada año
  del plan considerando tanto el monto individual de ese año como el **acumulado del plan**
  hasta ese punto, ya que la franja exenta de 3 SBU se agota una sola vez por sociedad/período
  fiscal (si el acumulado ya la superó en años anteriores del plan, el año actual se calcula
  sobre el 100% sin franja disponible).
- **Nuevo: Imprimir / Descargar PDF** en "Distribución Accionistas Actuales" — genera un
  documento con la tabla de accionistas, el plan por año, y el análisis de la IA, listo para
  imprimir o guardar como PDF desde el diálogo de impresión del navegador.

- **Nuevo: historial de archivos importados en Dividendos** — ahora puedes subir varios
  archivos Excel; cada uno se valida por separado (auditoría propia al momento de subirlo) y
  queda registrado en un historial con fecha y empresas encontradas. Las empresas se van
  sumando; si una empresa se repite entre archivos, el más reciente actualiza su información
  completa. Ruta nueva: `dividendos_archivos`.
- **Nuevo: crear empresa manualmente en Dividendos** — cuando no tengas el Excel de una
  empresa, defínela a mano con sus accionistas y % de participación; luego se pueden agregar
  años de utilidad/dividendos manualmente desde "Trabajar con Resúmenes", igual que las
  empresas importadas.
- **Nuevo: checklist de accionistas actuales en "Distribución Accionistas Actuales"** — marca
  con un check cuáles accionistas son los actuales (sugerido automáticamente según quién tiene
  capital > 0 en el último año, pero editable). El % de participación se recalcula
  automáticamente entre los marcados (según su peso relativo de capital), editable a mano en
  cualquier momento, con un botón para volver a recalcularlo. Se muestra un resumen: cuántos
  accionistas están marcados, la suma de sus %, y la utilidad acumulada asignada entre ellos.

- **Nuevo: pestaña "🧮 Distribución Accionistas Actuales"** — para el caso en que los
  accionistas actuales adquirieron el derecho sobre TODA la utilidad acumulada histórica,
  repartida según su % de participación actual (no según quién era accionista cada año
  históricamente). Por cada accionista puedes registrar: si tuvo anticipos de dividendos (monto
  e impuesto ya pagado en ese anticipo), y cuánto la empresa está dispuesta a pagarle ahora por
  razones de liquidez. Además, puedes armar un plan de distribución en uno o varios años, cada
  uno con su monto y si ya se retuvo impuesto o no. Con el botón "Calcular con IA" se obtiene la
  retención correspondiente según la Ley Orgánica de Transparencia Social vigente y recomendaciones,
  tanto por accionista como por año del plan.

- **Nuevo: Pago a cuenta sobre utilidades no distribuidas** — dentro de "Trabajar con
  Resúmenes" (vista de toda la empresa, no filtrada por accionista), puedes registrar los
  pagos a cuenta que la empresa haya realizado (año y monto). La app calcula automáticamente
  el plazo de compensación (2 ejercicios fiscales posteriores al pago, según el Art. 39.2.1
  LRTI) y marca el estado: 🟢 Vigente / 🟡 Por vencer / 🔴 Crédito perdido.
- **Nuevo: pestaña "🧭 Escenarios"** — selecciona una empresa, ingresa la utilidad acumulada no
  distribuida (y el pago a cuenta ya realizado se autocompleta si lo registraste), y la IA
  genera una comparación de al menos 5 escenarios: (1) distribuir el 100% (incluyendo la
  opción de que los accionistas presten el dinero de vuelta a la empresa vía contrato de mutuo
  a tasa de interés legal), (2) no repartir y seguir pagando el pago a cuenta anual, y 3
  escenarios adicionales (distribución parcial dentro de la franja exenta, capitalización de
  utilidades, distribución escalonada), cada uno con su efecto para accionistas, efecto
  tributario para la empresa, monto estimado de impuesto, y cuándo conviene cada uno.

- **Nuevo: filtro por accionista en Dividendos** — dentro de cada empresa, puedes elegir
  "-- todos los accionistas --" o un accionista específico. Al filtrar por uno:
  - Las tablas de capital y dividendos muestran solo su historial.
  - El resumen general muestra su capital, % de participación en la empresa, y sus totales.
  - La recomendación de IA se ajusta: si filtras por accionista, calcula el impuesto/retención
    solo para esa persona sobre el monto que le corresponde; si no filtras, calcula para todos
    los accionistas según su % de participación.

- **Actualizado: Dividendos** — al escoger una empresa en "Trabajar con Resúmenes" ahora se ve:
  un resumen general (capital social actual, utilidad histórica, impuesto retenido histórico,
  neto pagado histórico), el **historial de capital social por accionista** (todos los años),
  y el **historial de dividendos por accionista** (todos los años + TOTAL/IMPUESTO/A PAGAR).
- **Marco legal de la recomendación de IA actualizado** con el texto oficial de la Ley Orgánica
  de Transparencia Social (Art. 39.2 y 39.2.1 LRTI): tarifa única 12% para residentes (sobre el
  excedente de la franja exenta de 3 SBU), 10% para no residentes en general, 12% si el
  beneficiario efectivo es residente en Ecuador, 14% si además hay un paraíso fiscal en la
  cadena de propiedad o si la sociedad incumple informar su composición societaria, exención
  entre sociedades residentes ecuatorianas, y las reglas de pago a cuenta sobre utilidades no
  distribuidas (Art. 39.2.1, Resolución NAC-DGERCGC26-00000026).

- **Nuevo: Dividendos** (💰). Sube el libro Excel con las hojas "Resumen Capital", "Resumen
  Dividendos" y una hoja por empresa — se procesa localmente en tu navegador (no se sube a la
  nube), y solo se guarda la información ya estructurada.
  - **Auditoría**: cruza automáticamente los totales de los 2 resúmenes contra el detalle de
    cada hoja de empresa, y valida que TOTAL = suma de años y DIVIDENDO A PAGAR = TOTAL −
    IMPUESTO RENTA por cada accionista. Muestra cualquier diferencia encontrada.
  - **Trabajar con Resúmenes**: por empresa, ves el detalle completo por accionista/año, y
    puedes agregar un año nuevo manualmente (monto por accionista, con cálculo automático del
    12% de impuesto, editable).
  - **Recomendación de distribución con IA**: dado un año y una utilidad a distribuir, la IA
    calcula una tabla sugerida de distribución aplicando la Ley Orgánica de Transparencia
    Social, los Arts. 39.2/39.2.1 LRTI (franja exenta de 3 SBU, tarifa única 12%, pago a
    cuenta sobre utilidades no distribuidas si no se reparte antes del 31 de julio) y la
    Resolución NAC-DGERCGC26-00000026 del SRI.
  - Probado directamente contra tu archivo real (Grupo Altaten: Altaten, Acreti, Furchetsa,
    Reprebussines, Imetplasec, Ecuailum) — el parser identifica correctamente las 6 empresas y
    cruza los datos sin inconsistencias.
  - **Ruta nueva en Realtime Database**: `dividendos_data`.

- **Nuevo: Actas de Junta General** (🏛️) — selecciona la empresa (de las creadas en Empresas y
  Cumplimiento), describe la junta (tipo ordinaria/extraordinaria/universal, orden del día,
  asistentes, resoluciones) y la IA redacta el acta con el contenido mínimo exigido por el
  Art. 33 del Reglamento de Juntas Generales y los Arts. 230-243 de la Ley de Compañías.
  Editable, revisable con IA las veces que necesites, y al confirmar se asigna un número
  interno (`ACTA-JGA-2026-0001`). Las actas quedan guardadas por empresa, en orden.
- **Nuevo: Cesión de Acciones / Participaciones** (📜) — mismo esquema: por empresa, elaborado
  con IA conforme los Arts. 113, 189, 192, 196 y 21 de la Ley de Compañías (consentimiento
  unánime, inscripción en libros, notificación a la Superintendencia en 8 días).
- **Nuevo: Historial de Cambios** (📋) — registra automáticamente quién (correo del usuario) y
  cuándo creó, editó, generó/revisó con IA, o confirmó cada Acta de Junta o Cesión de Acciones.
  ⚠️ Solo cubre estos 2 módulos por ahora; se puede extender a otros si lo necesitas.
- **Rutas nuevas en Realtime Database**: `actas_juntas`, `cesiones_acciones`, `log_cambios`.

- **Nuevo: puntos manuales en Equipo de Trabajo** — junto a los generados por IA, ahora puedes
  escribir y agregar puntos/requisitos manualmente.
- **Nuevo: campo "Responsable" en Empresas y Cumplimiento**.
- **Nuevo: Cumpleaños de Colaboradores** (🎂) — registra nombre, cargo y fecha de nacimiento;
  alerta automática de cumpleaños dentro de los próximos 30 días.
- **Nuevo: Auditoría** (🔎, área general, distinta de "Auditoría y Vencimientos" de Equipo de
  Trabajo) — hallazgos con área/proceso, nivel de riesgo, responsable, plazo de corrección,
  estado y recomendación.
- **Nuevo: Control de Activos Fijos** (🏷️) — por empresa (reutiliza las empresas creadas en
  "Empresas y Cumplimiento"): nombre, categoría, fecha de compra, costo, vida útil, valor
  residual, cálculo automático de depreciación y valor en libros, alerta cuando se cumple la
  vida útil, registro de mejoras, reporte imprimible para toma física (con casillas en blanco)
  y reporte completo por empresa.
- **Nuevo: Área Bancaria** (🏦) — por empresa: bancos con líneas de crédito (monto,
  vencimiento, tasa), hipotecas, requisitos documentales de renovación, alertas de líneas por
  vencer (30 días); y una pestaña de Flujo de Caja con proyección a 2 años aplicando un
  porcentaje de crecimiento anual de ingreso manual, imprimible para presentar al banco.
- **Nuevo: Planificación de Vacaciones** (🏖️) — colaborador, fecha de salida/regreso,
  responsable del vehículo mientras está fuera, alertas de quién está actualmente de
  vacaciones o sale en los próximos 7 días.
- **Nuevo: WhatsApp en Actas** — cada asistente ahora tiene campo de WhatsApp; botón "📲
  WhatsApp" genera un mensaje personalizado con las menciones de "Asuntos tratados" que
  correspondan a esa persona.
- **Renombrado**: la app ahora se llama "Control Documental".
- **Rutas nuevas en Realtime Database** (agrégalas a las reglas si tu proyecto no usa la
  regla comodín `$other` de administrador): `colaboradores`, `auditorias_generales`,
  `activos_fijos`, `bancos_empresa`, `flujos_caja`, `vacaciones`.

- **Renombrado**: la app ahora se llama "Control Documental" en vez de "Trámites EC".
- **Nuevo: Auditoría y Vencimientos en Equipo de Trabajo** — pestaña que muestra, de todos los
  proyectos, las tareas de integrantes (y fechas de término de proyecto) vencidas o próximas a
  vencer en los siguientes 7 días, que no estén marcadas como "Terminado".
- **Nuevo: Puntos requeridos con IA en Equipo de Trabajo** — sube el memo/oficio/documento que
  da origen al proyecto (PDF/Excel/Word); la IA genera un punto por cada requisito u obligación
  detectado. Por cada punto puedes: adjuntar soportes (archivo — se lee su texto localmente si
  es PDF/Excel/Word; las imágenes solo quedan registradas por nombre, sin lectura automática —
  o un link de OneDrive/Drive/etc.), escribir una observación, marcarlo como cumplido, y pedirle
  a la IA que analice si los soportes adjuntados justifican ese punto.
  ⚠️ Como la app no usa Firebase Storage, los archivos NO se suben a la nube: solo se guarda el
  texto extraído (para PDF/Excel/Word) o el nombre del archivo (para imágenes). Si necesitas
  guardar el archivo original, usa un link de Drive/OneDrive en vez de subir el archivo.
- **Nuevo: WhatsApp en Actas de Reunión** — cada asistente ahora tiene un campo de WhatsApp.
  Botón "📲 WhatsApp" en la lista de actas: genera un mensaje personalizado por asistente que
  incluye, automáticamente, las líneas de "Asuntos tratados" donde se le menciona por su nombre.
- **Rutas de Firebase**: no se agregaron rutas nuevas en este cambio (todo vive dentro de
  `equipos_trabajo` y `actas_reunion`, ya cubiertas).

- **Nuevo: Documentos Legales** (menú lateral 📜). Genera pagarés, letras de cambio, contrato
  de mutuo, contrato individual de trabajo, contrato de servicios profesionales y contrato de
  arrendamiento — plantillas con respaldo legal (Código de Comercio, Código Civil, Código del
  Trabajo, Ley de Arbitraje y Mediación), campos editables, firmas, y cláusula de mediación en
  los contratos. Pagarés y letras de cambio permiten registrar endosos sucesivos. Al confirmar,
  se asigna un número interno; se puede imprimir o descargar en Word en cualquier momento.
  ⚠️ Son plantillas base — para montos altos o casos particulares, revisión de abogado.
- **Nuevo: Revisión de Contratos con IA** — dentro de "Revisión de Documentos", pestaña
  "Contratos": sube o pega un contrato y la IA señala posibles errores, cláusulas faltantes,
  riesgos legales y recomendaciones (sin generar una versión "corregida" automática, ya que
  modificar cláusulas legales requiere criterio humano).
- **Nuevo: Actas de Reunión** (menú lateral 🗒️). Fecha, hora/lugar, asistentes, asuntos
  tratados, puntos cerrados/pendientes, próxima reunión y firmantes de responsabilidad —
  imprimible con espacios de firma.
- **Nuevo: Equipo de Trabajo** (menú lateral 👥). Proyectos con integrantes, tarea asignada a
  cada uno, fechas de inicio/término, estado (En proceso / Terminado / En problema) y
  observaciones — imprimible como tabla de seguimiento.
- **Rutas nuevas en Realtime Database**: `documentos_legales`, `actas_reunion`,
  `equipos_trabajo` (mismo patrón `$uid` que las demás, ver bloque de reglas más abajo).

- **Nuevo: Elaboración de Memos y Oficios** (menú lateral 📝). Flujo: describes qué necesitas
  → la IA genera el borrador → lo editas manualmente y/o le pides a la IA que lo revise o
  corrija las veces que quieras → al confirmar, se asigna un número interno correlativo
  (ej. `MEMO-2026-0001` / `OFICIO-2026-0001`) y queda bloqueado para edición. Se puede
  imprimir en cualquier momento (como borrador sin número, o ya confirmado con su número).
  **Requiere agregar 2 rutas nuevas a las reglas de Realtime Database**:
  `documentos_elaborados` y `contadores_documentos` (mismo patrón `$uid` que las demás, ver
  el bloque de reglas más abajo).

- **Nuevos anexos agregados**: RDEP (retenciones en relación de dependencia, empleadores),
  APS (Accionistas, Partícipes, Socios) y Anexo de Dividendos — los tres anuales, para
  personas jurídicas (RDEP también aplica a personas naturales con empleados).
- **Observaciones por obligación**: cada ítem del checklist ahora tiene un campo de texto
  opcional para anotar detalles (ej. "presentado el 5 de marzo por el contador X").
- **Editar trámites**: se agregó un botón "Editar" directo en la tabla de Trámites Públicos y
  Privados (antes solo se podía editar entrando a "Abrir" → pestaña Datos).

- **Modelos por área**: Diagnóstico de Oficios y Revisión de Soportes usan **Sonnet 5** (más
  completo). Revisión de Documentos (Órdenes de Compra, Roles de Pago, Avalúos) usa **Haiku**
  (mucho más rápido, evita el límite de 30s de Netlify) — la calidad del análisis sigue siendo
  buena para verificar cálculos e inconsistencias, solo es un modelo más ágil.

- **Corregido: timeout al generar el documento corregido.** Pedirle a la IA que analice Y
  genere el documento corregido en una sola llamada tardaba demasiado y Netlify cortaba la
  función. Ahora es un flujo en 2 pasos: primero "Analizar con IA" (rápido), y luego, solo si
  lo necesitas, el botón separado "📄 Generar documento corregido" (que hace su propia llamada,
  más liviana y rápida). Esto aplica a Órdenes de Compra, Roles de Pago y Avalúos.

- **Nuevo: descargar el documento corregido.** En Órdenes de Compra, Roles de Pago y Avalúos,
  la IA ahora también genera una versión corregida del documento (tabla de comparación
  original vs. corregido, y el texto completo corregido), descargable en **Word**, **PDF** o
  **Excel** con un clic. El borrador de respuesta a oficios también se puede descargar en Word
  o PDF (antes solo se podía copiar).

- **Nuevo: soporte de Excel y Word.** Además de PDF y TXT, ahora se puede subir y leer
  automáticamente Excel (.xlsx/.xls, vía SheetJS) y Word (.docx, vía Mammoth) en oficios,
  soportes, y los 3 tipos de Revisión de Documentos. Los .doc antiguos no se pueden leer
  automáticamente — usa .docx o pega el texto manualmente.
- **Nuevo: veredicto y explicación narrativa.** Los análisis de Órdenes de Compra, Roles de
  Pago y Avalúos ahora muestran un veredicto claro (Correcto / Incorrecto / Con observaciones)
  y un párrafo de explicación de por qué, además del cuadro de comprobación (hallazgos) y la
  tabla de puntos principales.
- **Historial en las 3 áreas de análisis.** Diagnóstico de oficios, Revisión de Soportes, y
  Revisión de Documentos ahora guardan un historial consultable de análisis anteriores, con
  fecha y opción de eliminar entradas individuales.

- **Corregido: obligaciones mensuales de UAFE.** Se agregaron las 2 obligaciones mensuales que
  faltaban (además del informe anual): el reporte RESU/NO-RESU (operaciones desde USD 10,000,
  vence día 15 del mes siguiente) y el registro NO-ROS (confirmación de no haber tenido
  operaciones sospechosas, vence día 10 de cada mes). Ambas solo aplican si marcaste "Reporta a
  la UAFE" en la empresa.
- **Nuevo: reporte mensual de ventas a crédito** ante la Superintendencia de Compañías — nuevo
  checkbox "Realiza ventas a crédito" en el formulario de empresa.

- **Mensual vs Anual**: en Empresas y Cumplimiento, la pestaña "Mensual" solo muestra
  obligaciones que vencen mes a mes (SRI, IESS). UAFE, Ministerio de Trabajo, Superintendencia
  de Compañías, DINARDAP, Bomberos, etc. son anuales — revísalas en la pestaña "Anual".
- **Nuevo: DINARDAP y Superintendencia de Bancos** agregados al catálogo. DINARDAP aplica a
  personas jurídicas (recordatorio de mantener actualizados nombramientos/representante legal).
  Superintendencia de Bancos solo aplica si marcas la empresa como "entidad del sistema
  financiero" en su formulario — sus obligaciones exactas varían mucho según el tipo de
  entidad, así que ese punto es un recordatorio genérico para verificar directamente con el
  regulador, no un calendario exacto.
- **Corregido: Revisión de Documentos** ya no cierra el modal automáticamente al terminar el
  análisis (antes se cerraba solo justo después de mostrar el resultado). También se agregó
  historial de análisis anteriores por documento, igual que en los oficios.

- **Nuevo: Revisión de Documentos** (menú lateral 🧾) — tres categorías: Órdenes de Compra,
  Roles de Pago, y Avalúos/Revalúos. Subes o pegas el texto del documento y la IA identifica
  hallazgos (correctos, inconsistencias, advertencias), una tabla de puntos principales, y
  recomendaciones.
- **Diagnóstico de oficios ampliado**: ahora incluye el "Alcance" del oficio (a quién obliga,
  qué efectos tiene, qué pasa si no se responde) y las "Implicaciones legales por área"
  (Societario, Civil, Penal, Laboral, Tributario, etc., cuando apliquen).
- **Historial de análisis**: cada vez que vuelves a analizar el mismo oficio, el análisis
  anterior queda guardado en un historial consultable (botón "Ver historial de análisis
  anteriores"), con opción de eliminar entradas individuales.

- **Clasificación SRI**: al crear una empresa puedes marcarla como Normal, Contribuyente
  Especial/Gran Contribuyente (día 9 mensual, día 11 en declaraciones anuales), Sector Público
  (día 20) o domicilio en Galápagos (día 28); esto ajusta automáticamente las fechas del checklist.
- **Checklist por periodo**: en cada empresa puedes alternar entre vista "Mensual" (eligiendo
  mes y año) y "Anual" (eligiendo el año), y descargar un CSV o imprimir el checklist del
  periodo mostrado, marcando qué obligaciones están cumplidas y cuáles pendientes.
- **Plazos de trámites**: al crear un trámite puedes elegir si el plazo es en días calendario o
  días hábiles/término (salta automáticamente sábados y domingos); no considera feriados
  nacionales específicos, así que conviene verificar manualmente si el plazo cae cerca de uno.
- El catálogo de obligaciones y sus fechas es una **guía de planificación general** construida
  con la normativa vigente para 2026 (SRI, IESS, Ley de Compañías). Las fechas exactas por
  cantón (permiso de bomberos, patente municipal) y casos particulares deben verificarse con
  tu contador/abogado y los portales oficiales — la app no reemplaza asesoría profesional.
- Puedes editar el arreglo `CATALOGO_OBLIGACIONES` dentro de `index.html` para ajustar,
  agregar o quitar obligaciones según cómo evolucione la normativa.
- Los documentos de oficios NO se suben a la nube: el texto se extrae automáticamente de PDFs
  con `pdf.js` directamente en el navegador (o se puede pegar manualmente), y solo ese texto
  se guarda en Realtime Database junto con el diagnóstico de la IA.
- **28va iteración (importador de planes):** las filas sin código (títulos de banda como «INGRESOS» y subtotales «Total ......») ya no se importan como cuentas; se quitan los puntos iniciales de los nombres («......VENTA DE BIENES»). En planes ya guardados, una cuenta sin código cuyo nombre empieza con «Total» se trata como excluida. Esto elimina el «TOTAL ACTIVO» suelto y los ceros duplicados en el Estado de Resultados.
- **29na iteración:** en los estados, toda cuenta SIN código (títulos de banda, subtotales «Total …», «TOTAL ACTIVO» importados desde un reporte de ERP) se excluye automáticamente, también en planes ya guardados; y se quitan los puntos iniciales de los nombres («......VENTAS»).
- **30ma iteración:** en el Estado de Resultados, si el plan no tiene cuentas de Gasto separadas (todo el grupo 5 está como Costo), ya no se muestra «UTILIDAD BRUTA»; el resultado tras costos sale solo como «UTILIDAD (PÉRDIDA) DEL EJERCICIO». «Utilidad bruta» solo aparece cuando hay costos y gastos.
- **31ra iteración (utilidad del ejercicio):** si los saldos de Pasivo, Patrimonio e Ingresos vienen en conjunto NEGATIVOS (convención del libro mayor: crédito −), los estados los presentan con signo natural. Así Utilidad = Ingresos − Costos − Gastos y Activo = Pasivo + Patrimonio. Una cuenta acreedora con signo contrario al normal queda en negativo. Se muestra una nota informativa en pantalla.
- **32da iteración:** la detección de signo del libro mayor es ahora por tipo: Ingresos y Pasivos en conjunto negativos se presentan en positivo (aunque otras cuentas vengan con signo natural). Así Utilidad bruta y Utilidad del ejercicio = Ingresos − Costos − Gastos siempre, también en el PDF y el Excel.
- **33ra iteración:** (1) Firmas del PDF/Excel: si no hay nombre del representante legal o del contador, queda un renglón «Nombre: ……» y «C.I./RUC: ……» para escribirlo a mano. (2) Verificación Activo − (Pasivo + Patrimonio): si el patrimonio ya trae el resultado del ejercicio (cuenta de ganancia/utilidad del periodo dentro del grupo 3) y así cuadra, no se suma otra vez la utilidad calculada; se oculta la fila «Utilidad (pérdida) del ejercicio» del balance y se muestra una nota.
- **34ta iteración (Excel «recuperar»):** se reemplazan los hipervínculos internos de la Carátula (que ExcelJS escribía con una referencia externa y un «#» inválido en `location`) por fórmulas HYPERLINK nativas; el encabezado de impresión se normaliza (sin caracteres de control, máx. 90 caracteres, espacio tras el código de fuente).
- **35ta iteración (Excel: «error de XML» en las hojas):** causa real: ExcelJS escribía `<pageSetUpPr>` antes de `<outlinePr>` en cada hoja (orden inválido para Excel). Se quita `outlineProperties` de las hojas; los niveles de agrupación (esquema) siguen funcionando. Comprobado en el XML generado.
- **36ta iteración (traspaso de lo nuevo de la app del trabajo a esta app personal):** se portaron, con la marca «Control Documental», tu Firebase/UID y el proveedor Anthropic (nada de la configuración ni de los datos del trabajo):
  - **Módulos nuevos en el menú (6):** 🏛️ Auditoría Supercias (conciliación F101 SRI vs ESF/ERI Supercias por año, informe con análisis IA), 📒 Estados Financieros Internos (plan de cuentas, estados, indicadores, informe y Excel), 🧑‍💼 Talento Humano (memos/llamados de atención, IESS, carga bancaria), 💵 Arqueos de Caja, 📦 Toma Física (inventarios / muebles) y 🧾 Liquidación Caja Chica / Fondos Rotativos. Entran en la matriz de permisos por área de «Administración de Usuarios».
  - **Equipo de trabajo por oficio** (pestaña 👥 dentro de cada trámite): puntos con responsable, respaldos sugeridos por IA, enlace directo `#tramite/...` (se abre tras iniciar sesión), envío por WhatsApp/correo y revisión IA de lo que sube cada responsable.
  - **IA por lotes y carpetas de Drive:** `enviarAIA` (reintento automático), `leerEnlaceComoContenido` (carpetas completas de Drive/OneDrive), `llamarIAEnLotes` y `combinarResultadosLotes` para Soportes, link general y puntos; el ZIP y los enlaces ya no se limitan a un solo archivo.
  - **Sorteo de festejos guardado por mes** (con historial), **empresas visibles por usuario** (cada responsable solo ve sus empresas), checklist solo editable por admin, **cambio de contraseña de usuarios** (admin), **filtros por usuario/módulo** en el Historial de Cambios (que ahora registra todos los módulos con `registrarCambio`), **importar informe de resumen de una empresa** en Dividendos, acta de reunión con membrete, `retención`: el neto se calcula sobre el valor a pagar.
  - **Netlify:** `analizar.js` ahora acepta 9 modos nuevos (`puntos_equipo_oficio`, `revisar_punto_oficio`, `auditoria_localizar`, `auditoria_extraer_estado`, `auditoria_opinion`, `informe_auditoria_externa`, `informe_auditoria_supercias`, `generar_memo_rrhh`, `revisar_memo_rrhh`), imágenes de páginas (`imagenes`), informes por partes (`parte`) y reintentos Sonnet↔Haiku; sigue usando **ANTHROPIC_API_KEY** (no hace falta Gemini ni Groq). `leer_enlace.js` lee carpetas de Drive; `crear_usuario.js` agrega «cambiarPassword», limpia comillas en las variables FIREBASE_* y reconoce al admin también por correo.
  - **Firebase:** 10 rutas nuevas en `reglas_firebase_completas.json` (**vuelve a pegar las reglas** en Realtime Database → Reglas): `tramites_respaldos`, `tramites_respaldos_pdfs`, `auditoria_supercias`, `ef_internos`, `sorteos_festejos`, `documentos_rrhh`, `cargas_bancarias_rrhh`, `arqueos_caja`, `tomas_fisicas`, `liquidaciones_caja_chica`.
  - **Conservado de tu app personal (no se pisó):** Conciliación SRI vs Mayores, Área Bancaria con Produbanco/Pacífico y Estados Financieros (ERI/ESF), corrección de cuentas por pagar en retenciones, `limpiarUndefined` en dividendos.
- **37ma iteración (impresión del Flujo de Caja Proyectado Produbanco fuera de márgenes):** causa: las tablas mensuales (14 columnas) se imprimían con `min-width:1200px` y dentro de un contenedor con scroll horizontal, así que en la hoja A4 horizontal se salían del margen. Ahora, en toda impresión horizontal (`bpAbrirVentanaImpresion`), las tablas se ajustan al ancho útil de la hoja (columnas de tamaño fijo, cifras sin partirse, encabezado repetido y filas sin cortarse entre páginas). Verificado renderizando a PDF A4 horizontal con cifras de 7 dígitos.
- **38va iteración (leyendas opcionales en la impresión del Flujo Produbanco):** nueva casilla «Incluir leyendas y notas aclaratorias en la impresión» (desmarcada por defecto) en «Impresión Completa». Desmarcada, ninguna impresión del flujo (todo, año individual, resumen, índices) muestra: «(sin detalle del año base …)» en el encabezado, la nota «No se calculan índices de apalancamiento…», demás notas de las tablas, ni los pies de documento. Marcada, todo sale como antes.
- **39na iteración (EE.FF. del año base opcionales en la impresión del Flujo Produbanco):** nueva casilla «Aunque no se imprima el detalle mensual del año base, incluir sus estados financieros proyectados» (desmarcada por defecto). Con «Incluir año base» desmarcado, al marcarla se omite la tabla mensual del año base pero se conserva su columna en el Resumen Anual Comparativo y en el Estado de Resultados Proyectado (y el rango del título la incluye). Con «Incluir año base» marcado todo sigue igual. Verificado con las 3 combinaciones.
- **40ma iteración (área nueva «🧮 Desglose Proveedores y Clientes»):** por empresa, dos pestañas (Proveedores → *por pagar*; Clientes → *por cobrar*). Se sube un Excel/CSV con **RUC o código, nombre y valor** (se detectan por el encabezado, en cualquier hoja y fila ≤20; sin encabezado se usan las columnas A-B-C); se omiten filas vacías y de «TOTAL»; acepta valores como `$ 2.300,25` o `(100.00)` y restituye el cero inicial de cédulas/RUC que Excel recorta. Vista previa antes de guardar, fecha de corte, modo «reemplazar» o «agregar (suma por RUC)», opción de sumar filas repetidas del mismo RUC. Luego: totales, % por tercero y concentración de los 10 mayores, búsqueda, orden, alta/edición/borrado manual, exportar a Excel, imprimir y plantilla descargable. Permisos como área propia («Desglose Proveedores y Clientes») en Administración de Usuarios y registro en el Historial de Cambios. **Firebase: ruta nueva `desglose_terceros`** — vuelve a pegar `reglas_firebase_completas.json`.
- **41ra iteración (antigüedad de cartera en el Desglose de Proveedores y Clientes):** el Excel puede traer (a) **columnas de tramos** de antigüedad (por vencer, 1-30, 31-60, 61-90, más de 90…; se usan con los nombres del encabezado, y si no hay columna de total se suman), o (b) una columna de **fecha de vencimiento** (tramos: por vencer, 1-30, 31-60, 61-90, 91-180, 181-360, más de 360) o **fecha de emisión** (0-30 … más de 360), calculada al **fecha de corte** indicada (la vista previa se recalcula al cambiarla). Al agrupar por RUC se suman también los tramos. Nueva tarjeta «⏳ Antigüedad de cartera» (valor, %, barra, total vencido vs. por vencer, «sin clasificar» para filas manuales), columnas de tramos en la tabla, exportación a Excel e impresión (con resumen de antigüedad). La plantilla descargable incluye las columnas de tramos. Sin cambios en las reglas de Firebase (misma ruta `desglose_terceros`).
- **42da iteración (reporte de antigüedad del sistema contable + carga conjunta en el Desglose de Proveedores y Clientes):** (a) nueva tarjeta «⏳ Cargar reporte de antigüedad»: se sube el «Análisis de antigüedad» tal como sale del ERP (.xls/.xlsx; bloques por cliente/proveedor con tramos 0 D, 30 D, 60 D, 90 D, +120 D). Detecta solo si es de clientes o proveedores, lee la fecha de corte («Al: 31/Aug/2026») y **cruza con el listado ya cargado** por código/RUC (o nombre); agrega los tramos a cada tercero sin tocar el saldo del listado, avisa de diferencias de saldo y permite agregar los que no estén en el listado. (b) Si el Excel del desglose trae las hojas **PROVEEDORES y CLIENTES**, se leen y guardan las dos en una sola carga. (c) Se omiten filas de sección («PROVEEDORES NACIONALES») y, por defecto, los terceros con saldo en cero (casilla). (d) La fecha de corte se autocompleta desde el encabezado del archivo. No hay rutas nuevas en Firebase (mismo `desglose_terceros`); no hay que cambiar las reglas.
- **43ra iteración (antigüedad de proveedores, tramos editables e informes de cartera en el Desglose):** (a) el cargador del «Análisis de antigüedad» del sistema contable ahora lee **también el de proveedores** (CXP): detecta las columnas por su encabezado (DIAS V, FEC VENC, CI/RUC, CÓDIGO), por lo que sirve para clientes y proveedores aunque las columnas estén corridas; guarda el **vencimiento y valor de cada documento**; si los tramos de un tercero no suman su saldo, se ajusta el tramo mayor y se avisa. (b) **Editar días de los tramos**: en «Antigüedad de cartera» se escriben los días límite (ej. `0,30,60,90,180,360`) y la fecha de corte, y se recalcula todo desde los documentos; hay botón «Restablecer». (c) **Informes para imprimir**: tarjeta «🖨️ Informes de cartera» con *Ejecutivo* (indicadores, lectura automática, antigüedad con barras y 10 mayores), *General* (detalle por tercero con tramos y % acumulado) o ambos, para *Clientes*, *Proveedores* o *ambas* carteras (con resumen consolidado cuando son ambas). (d) Al reemplazar un listado sin antigüedad se conserva la antigüedad de los terceros cuyo saldo no cambió. Sin rutas nuevas en Firebase (mismo `desglose_terceros`); no hay que cambiar reglas.
- **44ta iteración (antigüedad editable en todos los casos):** además de los días límite y la fecha de corte (cuando hay reporte del sistema), ahora siempre se pueden **renombrar los tramos** («Aplicar nombres») y **editar a mano la antigüedad de cada tercero** con el botón ⏳ de la fila (valores por tramo separados por «;»; si no suman el saldo se avisa y la diferencia queda «sin clasificar»). Las filas editadas a mano se respetan al recalcular mientras no cambie el número de tramos. Sin cambios en Firebase.
- **45ta iteración (Informe Básico Produbanco → descarga en el MISMO Excel oficial):** en Área Bancaria › Informe Básico Produbanco, el botón **«📗 Descargar en Excel oficial»** (y «📗 Excel oficial» en cada informe del historial) llena el libro original del banco *IBC_Corp_Emp* (hoja «Informe_Clientes») celda por celda: generalidades, accionistas, administradores, directores, compañías relacionadas, empleados, mix de ventas, clientes/proveedores, eventos, ambiental, instalaciones, líneas de crédito, estrategias y datos de elaboración. Solo se modifica el XML de la hoja, así que se conservan formato, celdas combinadas, listas desplegables, fórmulas, hojas ocultas y gráficos; las fórmulas se recalculan al abrir en Excel. La plantilla en blanco (sin datos de ninguna empresa) va incluida en el `index.html` (`#pb-ibc-tpl`); si el banco envía otra versión con el mismo diseño, se puede subir desde el formulario. Se agregaron bloques opcionales «📗 Detalle para el Excel oficial» (clientes/proveedores principales, eventos, instalaciones, líneas de crédito) para los cuadros del Excel que no existían como tabla; si se dejan vacíos, el texto libre va a la primera fila del cuadro. Sin rutas nuevas en Firebase.
- **46ta iteración (📑 Impuestos › Renta Personas Naturales):** nueva área **Impuestos** (permiso propio «impuestos»). Se crea el contribuyente, se elige el año y se suben los **formularios 104** de los 12 meses (PDF, Excel o CSV; varios archivos a la vez, con vista previa donde se confirma mes, año y **original/sustitutiva**; también ingreso/edición manual de casilleros). Por mes se usa la última sustitutiva, o la original. Pestañas: resumen mensual, anual y trimestral (ventas, compras, IVA generado y crédito, retenciones de IVA efectuadas y recibidas, IVA neto referencial, gráfico), **liquidación de renta** (tabla progresiva SRI 2025 y 2026, rebaja del 18% por gastos personales con tope por cargas, retenciones, anticipos, saldo a pagar o a favor; tabla personalizada para otros años) e **informes** (ejecutivo anual, general anual con todos los casilleros por mes, mensual con comparación contra la original, borrador de liquidación y Excel con todo). **Firebase: ruta nueva `impuestos_pn`** → pegar `reglas_firebase_completas.json` en las reglas de la base. Es un borrador referencial: verificar contra el SRI en línea.

- **47ma iteración (📑 Impuestos › 🏢 Renta Sociedades):** dentro de Impuestos se agrega la sección **Renta Sociedades** (empresas), con el mismo flujo de carga de los 104 (originales/sustitutivas, 12 meses) y resúmenes/informes. Liquidación con parámetros recomendados: tarifa 25% (opciones 22%, 28% y otra), 15% participación de trabajadores, conciliación (ingresos exentos, gastos no deducibles, deducciones adicionales), amortización de pérdidas hasta 25%, tarifa proporcional por % de accionistas en paraísos fiscales, reinversión de utilidades, anticipo mínimo, retenciones/crédito/anticipos, impuesto a pagar o saldo a favor, utilidad neta, reserva legal 10% y utilidad distribuible. Usa la misma ruta Firebase `impuestos_pn` (cada contribuyente lleva su tipo): no hay reglas nuevas. Borrador referencial: validar con el Formulario 101 y el contador.
- **48va iteración (corrección lector del Formulario 104):** el lector tomaba como valor de un casillero números sueltos de las fórmulas impresas en el PDF (p. ej. «… / 419 563 1.0000» daba 419 = 563). Ahora solo acepta como valor un monto con decimales (o 0) inmediatamente después del código. Se probó con una declaración real 2026 (152 casilleros leídos): período, año, tipo (original/sustitutiva), RUC y razón social se detectan del encabezado (y se avisa si el RUC no coincide con el contribuyente). Se actualizaron las métricas al formulario vigente: ventas netas = casillero 419; compras netas = 519 menos activos fijos (+ no objeto/exentas); IVA generado 429; crédito tributario 564; retenciones recibidas 609 y efectuadas 799; se agrega «IVA pagado al SRI (form.)» = 902. Se suman descripciones de los casilleros nuevos (tarifa 5%, variable, negocios populares, factor 563, etc.). Los meses cargados antes de esta versión deben volver a subirse (el original nuevo reemplaza al anterior).
- **49na iteración (rediseño profesional):** pantalla de ingreso nueva (panel de marca + formulario) y entorno renovado en tema oscuro y claro (paleta azul/índigo sobrio, tarjetas con sombra suave, tablas, botones y campos con foco). Menú lateral en **grupos plegables** (Cumplimiento, Societario, Auditoría, Finanzas e impuestos, Personas, Sistema) que se abren y cierran con animación, con contador de áreas, botones «Expandir / Contraer», el grupo de la vista activa se abre solo, el estado se recuerda en el navegador y los grupos sin áreas permitidas se ocultan según permisos. Íconos de trazo (SVG) en el menú y en el título de cada pantalla en lugar de emojis, y avatar con inicial del usuario. No cambia ninguna ruta de Firebase.
- **50ma iteración (Banco del Pacífico › Flujo de Caja Proyectado):** (1) botón **«💡 Premisas recomendadas»** con 3 escenarios (conservador, base, optimista): redacta las 4 premisas con las cifras ingresadas (ventas, estacionalidad, % costos y gastos, aportes, crédito, capex, préstamos) y propone los % de crecimiento Años 2–5; (2) el flujo ahora sale con ficha ejecutiva (KPIs), premisas, flujo por actividades, gráfico del flujo acumulado, **control de revisión y razonabilidad** con dictamen (cuadre aritmético de flujos, años y tablas de amortización; coherencia crédito vs. préstamo, premisas, tasas; razonabilidad de márgenes, estacionalidad, caja negativa, colchón de liquidez, cobertura del servicio de deuda, crecimientos) y cuadro de firmas Elaborado / Revisado / Aprobado; se imprime horizontal; (3) leyenda **«✔ Generado — fecha y hora»** junto al botón (pasa a «⚠ Hay cambios sin regenerar» si se edita después); (4) corregido el botón «✅ Terminar y Guardar» que salía sin texto visible (variable de color `--emerald` indefinida) en todos los formularios de documentos. Sin rutas nuevas en Firebase.
- **51ra iteración (Flujo de Caja Banco del Pacífico: impresión + Estado de Resultados proyectado):** (1) impresión corregida: el flujo se divide en «2.1 Flujo mensual Año 1» (USD sin decimales, ya no se sobreponen las cifras) y «2.2 Flujo anual Años 1–5»; cada sección empieza en página nueva y las tablas no se cortan; (2) nueva sección **«Estado de resultados proyectado por año»** (Años 1 a 5, con % sobre ingresos): ingresos, costos, utilidad bruta, gastos, EBITDA, depreciación de las inversiones, EBIT, intereses de las tablas de amortización, participación de trabajadores, impuesto a la renta y utilidad neta, más márgenes y cobertura de intereses; parámetros editables (vida útil, % participación, % impuesto a la renta) en el formulario; (3) el control de revisión suma validaciones del estado de resultados (pérdidas, cobertura de intereses y aviso de que participación/impuesto no están en el flujo de caja). Sin rutas nuevas en Firebase.
- **52da iteración (nombre y Dashboard):** el nombre de la plataforma pasa a **«Gestión Financiera y de Auditoría»** (pestaña del navegador, ingreso, menú, reportes e informes impresos). Dashboard rediseñado como «Panel de control»: **cumpleaños en la parte superior** (tarjetas con avatar y días restantes; resalta los de hoy), indicadores con íconos y detalle (trámites públicos/privados, vencidos y próximos por trámites y obligaciones), y **empresas plegables**: cada empresa es una fila que se abre/cierra con su semáforo (vencidas / por vencer / al día), orden por urgencia, botones «Expandir todas / Contraer todas» y acceso directo al checklist; los trámites próximos pasan a una tarjeta que también se pliega. Sin rutas nuevas en Firebase.
- **53ra iteración (borrado seguro de empresas):** al eliminar una empresa ahora aparece un diálogo con dos caminos: **Archivar** (recomendado: la empresa sale de la lista pero toda su información se conserva para consultas) o **Eliminar definitivamente** (borra empresa y toda su información; exige escribir el nombre de la empresa). Nueva sección **«Empresas archivadas»** en Empresas (Consultar información, descargar respaldo JSON, Restaurar, Eliminar) y herramienta **«Recuperar empresas eliminadas»** que lee el historial de cambios y reconecta la información que había quedado huérfana (pide el RUC). **Requiere pegar las reglas de Firebase actualizadas** (`reglas_firebase_completas.json`, nueva ruta `empresas_archivadas`); sin ellas el archivado se cancela sin tocar la empresa.
- **54ta iteración (mercado, tasas y borrado de trámites):** el Dashboard incluye el panel **«Mercado y tasas de interés»** con 3 pestañas: **Bolsa EE.UU.** (S&P 500, Dow Jones, Nasdaq, Russell 2000, VIX y bono 10 años; se refresca cada 60 s; usa la nueva función `netlify/functions/mercado.js` → `/api/mercado`, que consulta Yahoo Finance con respaldo Stooq, sin claves), **Tasas BCE** (la función intenta leer la página pública del BCE; si no puede, el administrador las ingresa a mano y quedan guardadas) y **Bancos privados** (quirografario/consumo, hipotecario/vivienda, productivo y pasiva por banco, con la más baja resaltada; las ingresa el administrador porque cada banco publica sus tasas por separado). Trámites públicos y privados: botón **Eliminar** en cada fila, casillas para **eliminar varios** a la vez y confirmación que lista los trámites y avisa que es irreversible. **Requiere desplegar de nuevo en Netlify (función nueva + redirect en netlify.toml) y pegar las reglas de Firebase actualizadas** (nueva ruta `mercado_tasas`: lectura para usuarios autenticados, escritura solo administrador).
- **55ta iteración (carrusel de indicadores):** en el Dashboard, Empresas registradas / Trámites totales / Vencidos sin cumplir / Próximos a vencer pasan a un **carrusel compacto (mitad de tamaño)** en la parte superior, con desplazamiento continuo; se detiene al pasar el mouse. Si el sistema tiene activada la reducción de movimiento, se muestra estático con desplazamiento manual.
- **56ta iteración (nuevas programaciones de la app «financierogea», sin tocar el entorno visual):** se incorporaron las áreas y mejoras que esa app tenía y esta no: **💹 Finanzas** (tablas de amortización, 42 índices financieros, pólizas, bolsa, vehículos, inmuebles, depreciación, valor futuro/presente, TIR y VAN, evaluación de proyectos, informes ejecutivos y simulaciones guardadas); **📑 Impuestos ampliado** (panel de tarifas, retenciones de renta e IVA, simulador de retenciones, resoluciones del SRI, devoluciones con expedientes y escritos, junto a Renta PN/Sociedades 104 ya existentes) con el botón «Actualizar información»; **Estados Financieros Internos › 📁 Guardados** (guardar, abrir, editar y rehacer informes y estados) y **Conciliación SRI › 📁 Guardadas**; y el **nuevo sistema de permisos**: tres niveles por área (Sin acceso / Solo lectura / Lectura y edición), un solo tipo «Usuario» más «Administrador», eliminar exclusivo del administrador, selector de tipo desde Miembros y panel de permisos agrupado como el menú. NO se copiaron su aspecto visual, nombre, credenciales de Firebase ni su proveedor de IA. **Cambios de comportamiento a tener en cuenta:** un área sin asignar = sin acceso (los usuarios antiguos de «solo lectura» quedan sin áreas hasta que el administrador se las asigne; «completo» y «crear» pasan a «Lectura y edición»). **Para desplegar:** subir el proyecto a Netlify (cambian `analizar.js` y `crear_usuario.js`) y **publicar las reglas de Firebase** de `reglas_firebase_completas.json` (nuevas ramas `ef_internos_guardados`, `ef_internos_docs`, `conciliacion_sri_guardadas`, `conciliacion_sri_docs`, `conciliacion_sri_indice`, `finanzas_simulaciones`, `impuestos_devoluciones`, `impuestos_config`; y las reglas existentes ahora reconocen el nivel `edicion`). «Actualizar información» de Impuestos usa Claude con búsqueda web: requiere que la búsqueda web esté habilitada en la cuenta de Anthropic.
- **57ma iteración (menú contraíble):** el menú lateral se puede **ocultar por completo** con el botón «‹» junto al nombre de la plataforma y **volver a desplegar** con el botón «☰» (arriba a la izquierda) o con **Ctrl+B**; recuerda la última elección en el navegador. Los grupos del menú siguen plegándose y desplegándose como antes. No requiere cambios en Netlify ni en Firebase.
- **58va – Conciliación SRI vs Mayores: notas de crédito.** Las notas de crédito (tipos 04, 47 y 23) ahora RESTAN en los totales de compras (ATS, reporte contable, comparaciones documento a documento, puente de sustento 05 y totales del SRI). Antes se sumaban. En el chequeo contra el talón del SRI se compara automáticamente contra el total neto o el bruto, el que coincida con el talón, y se deja una nota indicándolo.
- **59na – Actualización con las programaciones de la app adjunta (2026-11-25m).** Sin cambiar el entorno visual, credenciales ni proveedor de IA de esta app. Áreas nuevas en el menú: **Revisión del Resultado Integral**, **Rentabilidad por Transacción**, **Compras y Ventas** (con panel plegable «Compras, ventas e importaciones» en el Panel de control), **Reinversión de Utilidades**, **Taller de Simulaciones** (Talleres 1–4, talleres elaborados por el Contador, simulaciones guardadas con «Editar» y «Datos del informe») e **Impuestos Municipales**; y en control interno: **Conciliación Bancaria, Confirmación de Saldos, Matriz de Riesgos, Evaluación COSO, Hallazgos y Seguimiento, Segregación de Funciones, Entrega-Recepción**. Flujo de Caja (Banco del Pacífico): botón Exportar a Excel y control de revisión opcional en PDF/Excel. Mejor reconocimiento de notas de crédito («NC», «N/C») en la conciliación SRI. Cada área nueva tiene su permiso propio en Miembros/Usuarios. **Publicar `reglas_firebase_completas.json`** (13 ramas nuevas: resultado_integral, rentabilidad_tx, compras_ventas, reinversion_utilidades, taller_simulaciones, impuestos_municipales, conciliaciones_bancarias, confirmaciones_saldos, matriz_riesgos, evaluaciones_ci, hallazgos_ci, segregacion_funciones, actas_entrega). No se trajeron: el carrusel de trámites del dashboard de la otra app (se mantiene el actual) ni su implementación completa de notas de crédito (se mantiene la 58va).
- **60va – Actualización con las áreas nuevas de la app adjunta (2026-12-08e), conservando las cuentas de Firebase de cada app.** Se mantiene intacto el Firebase, el UID propietario, el proveedor de IA (Anthropic) y el aspecto de esta app. Áreas nuevas en el menú: **Finanzas:** Análisis de Estados Financieros (con anexos de soporte por cuenta y auditoría profesional), Herramientas Financieras, Herramientas NIIF PYMES. **Auditoría:** Taller de Auditoría. **Compras públicas (grupo nuevo):** Ínfimas Cuantías y Licitaciones IA (conector SERCOP, lectura de pliegos, ZIP/RAR/Word/imágenes). **Herramientas (grupo nuevo):** PDF Estudio, Excel Estudio, Word Estudio, Foto Estudio, Biblioteca Estudio, Crea Estudio e IA Estudio. También: más talleres y simulaciones, y Talento Humano ampliado. Archivos nuevos a subir a Netlify: `netlify/functions/sercop.js`, `pdf-estudio.html`, `auditoria-profesional.html`, carpeta `vendor/` y la redirección `/api/sercop` en `netlify.toml`; `analizar.js` incorpora los modos de IA nuevos usando Anthropic. **Publicar `reglas_firebase_completas.json`** (7 ramas nuevas: analisis_ef, analisis_ef_anexos, auditoria_pro, cp_infimas, cp_licitaciones, talleres_auditoria, th_datos). Nota: el conector SERCOP depende de que el portal público responda desde Netlify; si bloquea, la pantalla lo indica sin inventar datos.
- **61va – Talento Humano › Actas de finiquito: décimo tercero y fondos de reserva.** Si la salida es en diciembre (hasta el 24, fecha límite de pago) y el décimo tercero del período 1 de diciembre – 30 de noviembre aún no se pagó, el finiquito ahora lo liquida completo y, en otra línea, el proporcional de diciembre (antes solo calculaba el proporcional). Nuevo campo «¿Ya pagó el décimo tercero del período anterior?» (Automático / No / Sí). Fondos de reserva: cuando no están mensualizados, se muestra el valor del mes pendiente (8,33% de lo aportable, p. ej. 13 días) como nota, indicando que se deposita en el IESS y no se suma al valor a recibir; al marcar «Mensualiza fondos de reserva: Sí» entra como ingreso.
- **62va – Finiquito: fondos de reserva del mes pendiente visibles.** El campo ahora tiene tres opciones: «Pagar en el finiquito» (por defecto; aparece la línea de ingresos con el 8,33% de lo aportable pendiente, p. ej. 13 días), «Ya los mensualiza» y «Depositar en el IESS» (solo nota informativa, no se suma).
- **63va – Finiquito: se quita la leyenda de participación de utilidades** (nota del cálculo y cláusula CUARTA del acta), por tratarse de empleadores persona natural.
- **64va – Acta de finiquito:** se elimina de la cláusula CUARTA la frase sobre «otros derechos irrenunciables».
