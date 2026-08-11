# Handoff: Portal de Capacitaciones Internas — Tecnom

## Overview

Portal interno donde cualquier tecnomer ve el catálogo completo de capacitaciones, toma libremente
los cursos opcionales, y ve sus cursos obligatorios con estado y fecha límite. Los líderes ven el
detalle de su equipo a cargo y le asignan cursos; People Success administra catálogo, asignaciones
y métricas.

El portal **no es** el motor de cursos: los cursos individuales ya existen como HTML autocontenidos
con autoevaluación previa y validación de conocimiento, y ya escriben sus resultados en un Google
Sheet consolidado. El portal es la vidriera que los organiza, los distribuye y muestra el estado
de cada persona. **No crea una segunda fuente de verdad.**

Spec funcional completa: `spec-portal-capacitaciones-tecnom.md` (en esta misma carpeta).

## About the Design Files

Los archivos de `prototipo/` son **referencias de diseño hechas en HTML** — prototipos que muestran
el look y el comportamiento buscado, no código de producción para copiar. La tarea es **recrear
estas pantallas en el stack objetivo** (Next.js sobre Vercel, ver Arquitectura) usando la librería
de componentes de Tecnom, no portar el HTML.

Tecnom ya tiene design system propio: **TDS** — en Figma como `TDS 2025` y en código como
`@tecnom/angular-tds`. Para una app Next.js hay que usar el equivalente React del sistema (o
portar los tokens): **no inventar componentes ni colores nuevos**. Todos los valores de esta guía
salen de TDS.

## Fidelity

**Alta fidelidad.** Colores, tipografía, espaciado, radios, estados y copy son definitivos. La UI
debe recrearse fielmente con los componentes de TDS. Lo que **no** es definitivo son los datos:
todo lo que se ve en el prototipo es de ejemplo, salvo el organigrama, que se trajo real de
Factorial (57 personas activas al 11/08/2026).

---

## Arquitectura objetivo

| Pieza | Decisión |
|---|---|
| Framework / hosting | **Next.js en Vercel** |
| Login | **Google OAuth restringido al dominio @tecnom.com.ar** (NextAuth.js con `hd`, o Google Identity Services) |
| Personas, áreas, puestos, organigrama | **API de Factorial** — sincronización diaria + caché, con refresco manual desde el panel admin |
| Cursos, autoevaluación, puntaje final, fecha, transferencia 30 días | **Google Sheet consolidado**, vía API de Google Sheets con **cuenta de servicio** (editor sobre la planilla) |
| Cursos individuales | HTML autocontenidos ya existentes: se linkean desde el catálogo (pestaña nueva o iframe) |
| Catálogo, categorías y asignaciones | Datos propios del portal (única cosa que el portal sí posee) |

Configuración única (no se repite por curso):
1. Proyecto en Google Cloud con la API de Google Sheets habilitada.
2. Cuenta de servicio con el Sheet consolidado compartido como editor.
3. App OAuth registrada con el dominio de Tecnom.
4. Token de API de Factorial en variables de entorno de Vercel (lectura de empleados y organigrama).

### División de fuentes (crítico, no duplicar)

- **Factorial** → personas, áreas, puestos, organigrama (relación de manager).
- **Google Sheet consolidado** → cursos tomados, autoevaluación previa, puntaje final (columna "Nivel"), fecha de finalización, transferencia a 30 días.
- **Portal** → catálogo de cursos, áreas de conocimiento, asignaciones de obligatoriedad, pedidos de capacitación.

Identificador de cruce entre Factorial y el Sheet: **legajo**.

## Roles y acceso

El rol **no se configura**: se deriva al entrar.

| Rol | Cómo se determina | Qué ve |
|---|---|---|
| Colaborador | Cualquier persona activa en Factorial con cuenta del dominio | Catálogo, Detalle de curso, Mi progreso |
| Líder de área | Tiene personas a cargo en el organigrama de Factorial | Lo anterior + Mi equipo (tabla, insights y asignación acotada a su equipo directo) |
| RRHH / Admin | Lista corta y explícita de People Success: **Natalia Rodríguez Aguiar** y **Alejandra Bernasconi** | Todo + Panel admin |

Los roles se acumulan (Alejandra Bernasconi es admin y además líder de Natalia). Alta/baja o cambio
de manager en Factorial se refleja en la siguiente sincronización, sin intervención manual.

---

## Screens / Views

Frame de diseño: **1280 × 832**, desktop-first. Shell: sidebar fijo de 240px + top bar de 64px;
la columna de contenido scrollea con padding 24 y gap 24 entre bloques.

### 1. Login

- **Propósito**: entrar con cuenta corporativa. No hay alta de usuarios ni contraseñas.
- **Layout**: dos columnas. Izquierda 44% (mínimo 420px), fondo `#6135f2`, padding 48, con
  `space-between` vertical: wordmark tecnom arriba (132px, `filter: brightness(0) invert(1)`),
  título + bajada al medio, firma abajo. Derecha: columna centrada de 380px.
- **Copy izquierda**: título "Portal de capacitaciones internas" (Inter 500, 40/48, blanco);
  bajada "Toda la información que necesitás conocer, en un solo lugar." (18/28, `#eae8ff`);
  pie "People Success · Tecnom S.A." (13/20, `#c9c0ff`).
- **Columna derecha**: "Iniciá sesión" (Inter 500, 24/32) + "Accedé con tu cuenta corporativa de
  Google. No hace falta crear usuario ni contraseña nueva." (14/21, `#64748b`); botón primario
  full-width de 52px, radio 100, `#6135f2` (hover `#5227d9`) con el glyph de Google (Font Awesome
  Brands) y label "Continuar con Google"; dos avisos en cajas `#f7f7f8` radio 6 — restricción de
  dominio @tecnom.com.ar, y "Tu rol no se configura: sale del organigrama de Factorial…"; divisor
  "o"; acción secundaria de texto "Entrar con legajo y apellido" (alternativa si algún día se
  necesita, hoy no prioritaria).
- **Nota**: el selector "Solo para la demo — elegí con qué cuenta entrar" **no va a producción**.

### 2. Catálogo

- **Propósito**: ver toda la oferta y arrancar cualquier curso.
- **Encabezado**: título "Catálogo de capacitaciones" (24/32) + bajada; a la derecha, fila de
  filtros: buscador (InputText small con `magnifying-glass`, 220px), select "Área de conocimiento"
  (210px), select "Estado" (150px).
- **Bloque destacado "Tus obligatorios pendientes"** (arriba del catálogo, sección blanca radio 12
  con borde `inset 0 0 0 1px #ffd9de`): ícono `circle-exclamation` solid `#ed113b`, título 18/24,
  Badge con la cantidad, y a la derecha la advertencia "Si vence la fecha límite, se avisa a tu
  líder y a People Success." Grilla `repeat(auto-fill, minmax(280px, 1fr))`, gap 16. Cada tarjeta
  (Card outlined, interactiva): nombre del curso, chevron, chip de área de conocimiento + duración,
  chip de estado, barra de avance (6px, track `#ebe9f0`, fill `#6135f2`), fecha límite en
  `#ed113b` 600 y botón primario small ("Empezar" / "Continuar").
- **"Todo el catálogo"**: misma grilla; Card elevated con nombre, glyph FA decorativo, resumen de
  2 líneas, chip de categoría + duración, chip de estado y acción de texto ("Tomar curso" / "Ver
  certificado" / "Repasar"). El contador junto al título es dinámico.
- **Bloque "¿Falta una capacitación que necesitás?"** (sección con borde `#e0e0e5`): botón
  "Solicitar una capacitación" que despliega el formulario — textarea "Qué necesidad de formación
  tenés" (obligatorio), textarea "Qué objetivo querés lograr" (obligatorio), select "Quién tiene
  ese conocimiento" con dos ramas: *Proveedor interno (un tecnomer)* → select de personas;
  *Proveedor externo* → "Nombre del proveedor" + "Link al curso". Pie: "Tu líder queda copiado en
  el pedido." Acciones: Cancelar (text) / Enviar pedido (filled, ícono `envelope`).
- **Estados de curso (chips soft)**: Obligatorio — pendiente (`error`), Obligatorio — en curso
  (`warning`), Obligatorio — aprobado (`success`), Opcional — disponible (`default`).
- **Áreas de conocimiento**: Comercial, Negocio, Producto, Producto / Ingeniería, Soft Skills.
  RRHH puede crear otras desde el panel admin; el filtro las toma al instante.

### 3. Detalle de curso

- **Propósito**: entender de qué va el curso y por qué le toca antes de empezarlo.
- **Layout**: volver al catálogo (botón texto con `arrow-left`), luego dos columnas: principal
  `flex: 1 1 620px`, lateral `flex: 0 0 320px`, gap 24.
- **Principal**: card blanca radio 12, padding 24 — chips de estado y categoría, título 28/36,
  descripción (14/22, máx 72ch), y cuatro SummaryItem bordered: Duración estimada, Módulos,
  Umbral de aprobación (80%), Fecha límite. Debajo, Alert `warning` outline "Por qué es obligatorio
  para vos": *"Porque es conocimiento requerido para el desarrollo de tus competencias. Si no lo
  completás antes del <fecha>, se le avisa por mail a tu líder de área y a people@tecnom.com.ar."*
  Después, "Contenido del curso": lista de módulos con numerador circular `#f3f3ff`/`#6135f2`,
  título, detalle y duración, separados por `1px #f1f5f9`.
- **Lateral**: card radio 16 con "Tu estado", estado en 20/28, barra de avance, "Faltan N días para
  la fecha límite", botón primario large full-width "Comenzar el curso" (abre el HTML del curso), y
  nota sobre la autoevaluación previa. Debajo, card `#f7f7f8` "Después de terminar" con tres ítems
  con check verde: registro del puntaje final con umbral 80%, evaluación de transferencia del líder
  a los 30 días, y cambio de estado a Aprobado.

### 4. Mi progreso

- **Propósito**: historial personal completo.
- **KPIs** (AmountSimpleCard 220×112): Cursos asignados (purple), Aprobados (green), Obligatorios
  pendientes (red), **Puntaje final promedio (1-5)** (blue) — valor absoluto, no porcentaje.
- **Tabla** (grid de 7 columnas `2.4fr 1.1fr 1.3fr 0.9fr 1.1fr 1.4fr 1.2fr`, header 12/16 500
  `#64748b` sobre `1px #cbd5e1`, filas 12px con `1px #f1f5f9`, hover `rgba(30,41,59,0.05)`):
  Curso · Tipo · Estado (chip) · Autoeval. · **Puntaje final** (numérico 1-5) · **Fecha de
  finalización** · Transf. 30 días.
- **Leyenda de escala** al pie, como chips: 1 · Inicial / 2 · Básico / 3 · Intermedio /
  4 · Avanzado / 5 · Experto. Más la nota de que la transferencia la completa el líder a los 30
  días en la misma escala 1-5.
- Todo se lee del Sheet consolidado por legajo. Acción "Exportar" en el encabezado.

### 5. Mi equipo (líder)

- **Propósito**: ver el detalle de cada colaborador y asignarle cursos.
- **Alerta de vencidos**: Alert `error` soft, solo si hay vencidos en el equipo; el texto se arma
  con las personas y cursos vencidos y aclara que ya se avisó al líder y a people@tecnom.com.ar.
- **KPIs**: Colaboradores a cargo (dinámico según organigrama), Avance de obligatorios,
  Pendientes de tomar, Transferencias a evaluar.
- **Tabla del equipo**: filtros de Colaborador / Curso / Estado; indicador "Sincronizado con
  Factorial · hace 3 h" con acción Refrescar. Columnas: Colaborador (avatar + nombre + puesto,
  se muestra solo en la primera fila de cada persona) · Curso · Estado · Autoeval. · Puntaje final ·
  Fecha · Transf. 30 días. Grid `minmax(210px,1.6fr) minmax(200px,2fr) 1.3fr 0.9fr 1.3fr 1fr 1.2fr`
  con `min-width: 1000px` dentro de un contenedor `overflow-x: auto` (header y filas en el mismo
  contenedor para que no se desalineen).
- **Insights por persona**: grilla `repeat(auto-fill, minmax(300px,1fr))` de tarjetas `#f7f7f8`
  radio 12: avatar + nombre + puesto, chips verdes de **Fortalezas** (temas de los cursos
  aprobados), chips violeta de **Interés declarado por lo que elige** (cursos en curso o
  pendientes que tomó por decisión propia) y una lectura corta según la transferencia promedio.
  Mapeo curso → tema: CAPI Meta = Performance marketing, Roadmap Postventa = Producto, Tablero de
  Ventas = Datos y reporting, Del clic a la venta = Ciclo comercial, Manejo de objeciones =
  Negociación, Comprobantes y remitos = Administración, Inducción = Cultura Tecnom, Seguridad de la
  información = Seguridad. **El texto debe ser neutro en género.**
- **Asignar un curso a tu equipo** (en la misma pantalla, no en otra): Alert `info` aclarando el
  alcance; select de Curso + fecha límite; lista de su equipo con checkbox, avatar, puesto y
  resumen de avance, con "Seleccionar todos"; switch Obligatorio / Sugerido; contador de
  seleccionados; acciones Limpiar / Asignar curso. Panel lateral "Asignaciones que hiciste".
  **El alcance del líder es exactamente su equipo directo según Factorial.**

### 6. Panel admin (RRHH)

Barra superior de integración: "Nómina y organigrama · Factorial", última sincronización, cantidad
de personas activas y de líderes, chip verde "Al día" y botón **"Sincronizar ahora"**.

Tres pestañas (TabGroup):

**a) Catálogo y alta de cursos.** Formulario: Nombre (req.), **Área de conocimiento** (req., con
acción "Crear otra área de conocimiento" que agrega categorías nuevas), Duración estimada, Fecha
límite (opcional, solo si es obligatorio), Link al HTML del curso (req.), Descripción, switch
"Marcar como obligatorio". Debajo, bloque `#f3f3ff` **"Asignación sugerida por la temática"**:
lista de áreas y personas propuestas por el cruce de la categoría del curso con área/puesto de
Factorial, cada una con checkbox para excluirla, chip de origen (Sugerido / Agregada a mano),
contador de destinatarios y buscador "Agregar otra persona o área". Acciones: Cancelar / Publicar
en el catálogo. Panel lateral: cursos publicados con acción editar.

**b) Asignaciones.** "Sugerencias automáticas para revisar" (nada se asigna sin confirmación
humana): por cada sugerencia, curso, motivo, chip con cantidad de personas y acciones Descartar /
Confirmar; botón "Recalcular". Debajo, asignación manual: Curso + Alcance (área / puesto / personas
puntuales) + Fecha límite + Asignar, con chips de destinatarios seleccionados.

**c) Vista consolidada.** Filtro **por curso** (incluye "Todos los cursos"); al cambiarlo se
recalculan cinco AmountDetailCard: Alcanzados, Aprobados, Vencidos, **Puntaje final** promedio,
Transferencia 30 días. Panel "Detalle por área" con barras de avance del curso filtrado, y panel
"Avance por curso" cuyas filas son clickeables para filtrar. Al pie, **"Avance por área de
conocimiento"**. El área de conocimiento debe viajar como columna en la exportación del reporte
consolidado.

---

## Interactions & Behavior

- **Navegación**: sidebar cambia de pantalla; las tarjetas del catálogo abren el detalle; "Volver
  al catálogo" en el detalle; el menú se arma según el rol derivado.
- **Motion** (curvas de TDS, Material standard): estados de controles 100ms
  `cubic-bezier(0.4,0,0.2,1)`; lift de card y thumb del switch 200ms; expand del sidebar 300ms.
  Sin bounces ni springs, sin transformaciones de escala.
- **Hover**: los controles rellenos oscurecen un paso de rampa (600 → 700); los transparentes toman
  el tinte tonal o el lavado `rgba(30,41,59,0.05)` (filas de tabla, ítems de menú); las cards pasan
  de `--tds-shadow` a `--tds-shadow-md`. Nunca fades de opacidad.
- **Focus**: el borde de 1px pasa a `--tds-primary-500`. Sin halo externo.
- **Disabled**: borde y texto a `#bab8c1`, superficie a `#f7f7f8`, cursor `not-allowed`.
- **Bordes**: se dibujan como `box-shadow: inset 0 0 0 1px`, no como `border` (evita saltos de
  layout entre estados).
- **Vencimiento de un obligatorio** (regla de negocio, Apps Script sobre el Sheet, ya existe la
  automatización de 30 días): al pasar la fecha límite sin completar → mail al líder de área de esa
  persona + mail a **people@tecnom.com.ar** con la lista completa de quienes no lo completaron.
- **Seguimiento a 30 días**: no cambia. Se dispara igual, entre la persona haya entrado por el
  portal o por el mail directo del curso.
- **Estados por persona/curso**: No iniciado / En curso / Aprobado / Desaprobado / Vencido.
- **Umbral de aprobación**: 80%. Escala de desempeño y de transferencia: 1 a 5.

## State Management

Por sesión: usuario logueado (mail + legajo), rol derivado, pantalla activa, curso abierto,
pestaña admin activa, filtros (categoría del catálogo, colaborador / curso / estado en la vista de
líder, curso en la consolidada), selección de personas para asignar, apertura del pedido de
capacitación y rama interno/externo, categorías creadas por el admin.

Datos a traer: nómina + organigrama de Factorial (cacheados, refresco diario u on-demand);
catálogo y asignaciones (base propia); registro de cursos del Sheet consolidado (por legajo).

## Design Tokens (TDS)

- **Primario (Purple Heart)**: 600 `#6135f2` (acción), 500 `#7257fb` (focus), 100 `#eae8ff`
  (tonal), 50 `#f3f3ff` (seleccionado). Hover de filled: 700.
- **Semánticos**: success `#359d36`, warning `#e7ac0b`, error `#ff314f` (600 `#ed113b`),
  info `#0a89ed`. Patrón de alerta: fondo 50, borde 400, glyph 600, título 900, cuerpo 700.
- **Grises (chrome, reglas de tabla, texto atenuado)**: 50 `#f9fafb` (fondo de página),
  100 `#f1f5f9`, 300 `#cbd5e1`, 500 `#64748b`, 800 `#1e293b`.
- **Neutros (deshabilitado, divisores, bandas)**: `#f7f7f8`, `#ebe9f0`, `#e0e0e5`, `#bab8c1`,
  `#8c8c94`, `#595961`, `#1b1b1b`. **No son intercambiables con los grises: se eligen por rol.**
- **Tipografía**: **Inter, única familia**. Escala 10/12/13/14/16/18/20/24/32/36/40/48; el default
  es 14/21. El peso separa jerarquías: títulos de pantalla 500 24/32, títulos de sección 500 18/24,
  labels y headers de tabla 500 14/21 o 12/16, cuerpo 400 14/21, botones y títulos de alerta 700
  14/21, cifras KPI 700 32/40.
- **Espaciado**: 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Contenido con padding 24 y gap 24.
- **Radios**: 6 campos/alertas, 4 filas de menú, 12 cards y paneles, 16 KPI y diálogos, 100 botones
  y chips, 50% avatares.
- **Sombras**: `sm 0 1px 2px rgba(0,0,0,0.05)`; card `0 1px 3px rgba(0,0,0,0.1), 0 1px 2px -1px
  rgba(0,0,0,0.1)`; hover un paso más. Siempre negro neutro 5–25%, nunca coloreadas.
- **Fondos**: color plano. Página `#f9fafb`, superficies blancas, zonas hundidas `#f1f5f9` o
  `#f7f7f8`. **Sin gradientes, texturas ni fotografía a sangre.**
- **Breakpoints**: xs 475, sm 640, md 768, lg 1024, xl 1280, 2xl 1536.

## Iconografía

**Font Awesome 6/7 Pro como webfont**, no SVG; el estilo FA es el peso (Thin 100 / Light 300 /
Regular 400 / Solid 900). Regular por defecto; Solid reservado para glyphs de estado y alerta.
Tamaños: 16 metadata y chips, 20 acciones de tabla, 24 navegación y acciones principales, 32
encabezados, 48 estados vacíos. Glyphs usados: `grid-2`, `chart-line`, `users`, `sliders`,
`right-from-bracket`, `bell`, `magnifying-glass`, `circle-exclamation`, `circle-check`,
`circle-info`, `clock`, `calendar`, `bullseye`, `list`, `tag`, `plus`, `check`, `xmark`,
`arrows-rotate`, `arrow-left`, `chevron-right`, `paperclip`, `envelope`, `pen`, `download`,
`play`, `lock`, más el glyph de Google de FA Brands en el login. **Sin emoji, sin dingbats, sin
íconos dibujados a mano.**

## Copy — reglas

Español rioplatense, profesional-informal. Instrucciones en `vos` ("Accedé con tu cuenta
corporativa", "Pedila acá"); enunciados de sistema impersonales ("Se envió el aviso a…"). Sentence
case en todo: labels, botones, títulos, headers de tabla. Nunca title case ni mayúsculas. Fechas
`dd/mm/aaaa`. **Sin emoji.** Los textos generados (insights del líder) deben ser neutros en género.

## Assets

- Wordmark `marca-tecnom.png` (en fondo primario: `filter: brightness(0) invert(1)`).
- Avatares: iniciales sobre círculo (componente Avatar de TDS). No hay fotos de personas.
- Fuentes: Inter (todos los pesos) + familias de Font Awesome. Vienen con TDS, sin CDN.

## Datos de ejemplo vs. datos reales

- **Real (de Factorial, 11/08/2026)**: 57 personas activas, sus áreas, puestos y relación de
  manager. El prototipo usa el equipo de **Sofía Depascual** (Customer Manager: Luciana Diosque,
  Denise Paruzzo, Jesica Miranda, Laura Estefanía Izurieta, Rodrigo Gastón Blaya) y el de
  **Nicolás Barrena** (Sales, 10 personas).
- **De ejemplo**: cursos, estados, autoevaluaciones, puntajes, fechas, transferencias, métricas y
  sugerencias. Los tres cursos con nombre real: "Curso Interno: CAPI Meta", "Product News: Roadmap
  Postventa Jul26", "Curso Interno: Tablero de Ventas".

## Files

- `spec-portal-capacitaciones-tecnom.md` — spec funcional completa y decisiones tomadas.
- `prototipo/Portal Capacitaciones.dc.html` — prototipo navegable de las 6 pantallas
  (referencia de diseño; se abre dentro del proyecto de diseño, donde vive el design system).

## Qué construir primero

1. Login + derivación de rol contra Factorial (sin esto no hay nada personalizado).
2. Catálogo + Detalle de curso leyendo el catálogo propio y el estado del Sheet.
3. Mi progreso (mismo dato, otra vista).
4. Vista de líder + asignación acotada al equipo.
5. Panel admin (alta, asignaciones, consolidada) y la regla de vencimiento por mail.
