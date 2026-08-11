# Spec — Portal de Capacitaciones Internas Tecnom

## 1. Objetivo

Un sitio único donde cualquier colaborador de Tecnom pueda:
- Ver el **catálogo completo** de capacitaciones disponibles.
- Tomar **libremente** cualquier curso opcional.
- Ver claramente cuáles cursos tiene **asignados de forma obligatoria**, con su estado de avance.
- Que todo el registro de finalización se conecte al **mismo Google Sheet consolidado** que ya usa el motor de cursos individuales (sin duplicar datos ni crear una segunda fuente de verdad).

Este portal **no reemplaza** el motor de cursos (los HTML autocontenidos con preguntas de validación) — es la "vidriera" que los organiza, los distribuye y muestra el estado de cada persona.

## 2. Usuarios y acceso — recomendación

**Recomendado: login con cuenta Google corporativa de Tecnom** (si la empresa tiene Google Workspace con dominio propio, ej. `@tecnom.com`).

Por qué:
- Identifica a la persona automáticamente (no hay que pedirle legajo ni crear usuarios/contraseñas nuevas).
- Permite restringir el acceso solo a gente de Tecnom.
- Se integra nativamente con Google Sheets, que es donde ya vive el registro consolidado — mismo ecosistema, cero infraestructura nueva.

Alternativa (si no hay Google Workspace corporativo): login simple por legajo + apellido (sin contraseña real, como ya hace el motor de cursos actual), validando contra la nómina.

*(Esta decisión hay que confirmarla antes de que Claude Design maquete la pantalla de login — cambia la pantalla.)*

## 3. Roles y cómo se resuelve el acceso

El login es **Google OAuth restringido al dominio @tecnom.com.ar**: la persona entra con su cuenta corporativa, sin usuario ni contraseña nuevos. No hay pantalla de alta de usuarios.

El rol **no se configura a mano**, se deriva de Factorial al momento de entrar:

| Rol | Cómo se determina |
|---|---|
| **Colaborador** | Todo el que se loguea con cuenta del dominio y está activo en Factorial |
| **Líder de área** | Tiene personas a cargo en el organigrama de Factorial (relación de manager). El alcance de su vista y de sus asignaciones es exactamente su equipo directo |
| **RRHH / Admin** | Lista corta y explícita de People Success: **Natalia Rodríguez Aguiar** y **Alejandra Bernasconi**. Es la única cosa que se mantiene a mano (una variable de configuración), porque no se puede inferir del organigrama |

Notas:
- Los roles son acumulativos: Alejandra Bernasconi es admin y además líder (tiene a Natalia a cargo), así que ve el panel de administración y su equipo.
- Si a alguien le asignan personas a cargo en Factorial, pasa a ver la vista de líder en la siguiente sincronización, sin pedirle nada a nadie.
- Una baja en Factorial pierde el acceso, además del corte por dominio del login.



| Rol | Qué ve / hace |
|---|---|
| **Colaborador** | Catálogo completo, sus cursos obligatorios con estado, puede tomar cualquier curso opcional |
| **RRHH / Admin** | Todo lo anterior + panel para asignar cursos (manual o por sugerencia) y ver el estado consolidado de todos |
| **Líder de área** | Vista de todo su equipo a cargo (ver 4.5) + puede asignar cursos a las personas que le reportan, con fecha límite (alcance limitado a su equipo según el organigrama de Factorial) |

## 4. Funcionalidades core

### 4.1 Catálogo
- Grilla/lista de todas las capacitaciones activas.
- Cada tarjeta muestra: nombre, tema/área, duración estimada, y un badge de estado según la persona logueada:
  - 🔴 **Obligatorio — pendiente** (con fecha límite si tiene)
  - 🟡 **Obligatorio — en curso**
  - 🟢 **Obligatorio — aprobado**
  - ⚪ **Opcional / disponible**

### 4.2 Asignación de obligatoriedad (mixta, como pediste)
- **Manual (RRHH)**: RRHH selecciona personas, áreas o puestos puntuales para un curso.
- **Manual (líder de área)**: el líder asigna cursos únicamente a las personas que le reportan según el organigrama de Factorial, con fecha límite y marcándolo como obligatorio o sugerido. Las asignaciones del líder quedan visibles para People Success en el panel consolidado.
- **Sugerida automáticamente**: el sistema propone destinatarios cruzando la temática del curso con el área/puesto de la nómina (ej. un curso de "Manejo de objeciones" se sugiere para todo el área Ventas). El área y el puesto salen de Factorial (ver 4.6). RRHH revisa y confirma la sugerencia antes de que quede asignada — no se asigna solo, automáticamente, sin revisión humana.

### 4.3 Progreso y conexión con el registro consolidado
- El portal **no lleva su propio registro paralelo**: lee y escribe contra el mismo Google Sheet consolidado donde ya caen los resultados del motor de cursos (identificado por legajo + columna "Curso").
- Estados posibles por persona/curso: No iniciado / En curso / Aprobado / Desaprobado / Vencido (si tenía fecha límite y no lo hizo).
- El seguimiento a 30 días con líderes de área que ya existe **no cambia** — sigue disparándose igual, sin importar si la persona entró por el portal o por el mail directo del curso.

### 4.4 Vencimiento de un curso obligatorio — DEFINIDO
Cuando se cumple la fecha límite de un curso obligatorio y la persona no lo completó:
- Se dispara un mail al **líder de área** de esa persona, avisando que su colaborador no tomó el curso obligatorio.
- Se dispara un mail a **people@tecnom.com.ar** con la lista completa de todas las personas que no completaron ese curso vencido, para que People Success pueda marcar manualmente el estado como "No completado" en el registro.
- Esto reutiliza la misma lógica de disparo por mail que ya existe para el seguimiento a 30 días (Apps Script sobre el Sheet consolidado) — no es un sistema nuevo, es una regla adicional sobre la misma automatización.

### 4.5 Vista del líder de área — DEFINIDO
El líder ve una tabla con **todos sus colaboradores a cargo**, y por cada uno el detalle de todos sus cursos:

| Dato | Fuente |
|---|---|
| Colaboradores a cargo del líder logueado | Factorial — relación de manager del organigrama (ver 4.6) |
| Cursos tomados | Registro consolidado |
| Cursos asignados (obligatorios/opcionales pendientes) | Registro consolidado + asignaciones del panel admin |
| Estado de cada curso | No iniciado / En curso / Aprobado / Desaprobado / Vencido |
| Nota de autoevaluación previa (lo que la persona creía saber antes de empezar) | Registro consolidado |
| Nivel alcanzado (columna "Nivel", equivale a la nota final del curso) | Registro consolidado |
| Fecha en que lo tomó | Registro consolidado |
| Nota de transferencia a la tarea (seguimiento a 30 días) | Registro consolidado — la misma escala 1-5 que ya completa el líder a los 30 días |

Esta vista reutiliza exactamente los mismos datos que ya se cargan en el Sheet consolidado hoy (autoevaluación, nota final, seguimiento a 30 días) — el portal no agrega ningún dato nuevo, solo lo organiza y lo filtra por equipo a cargo del líder que está logueado.

### 4.6 Organigrama y nómina — integración con Factorial (DEFINIDO)

El portal **no mantiene su propia lista de personas ni de equipos**: los toma de Factorial, que ya es la fuente de verdad de la nómina.

| Dato | Fuente | Para qué lo usa el portal |
|---|---|---|
| Alta / baja de personas, legajo, nombre, mail corporativo | Factorial | Identificar a quien se loguea y cruzarlo con el registro consolidado |
| Área, equipo y puesto | Factorial | Sugerencias automáticas de obligatoriedad y avance por área |
| Manager / relación de reporte (organigrama) | Factorial | Armar la vista del líder y limitar a quién puede asignarle cursos |
| País / sede | Factorial | Filtros y reportes |

Cómo funciona:
- El portal consulta la API de Factorial (empleados + relación de manager) y resuelve, para el usuario logueado, si es colaborador, líder (tiene personas a cargo) o RRHH/Admin. **El rol no se configura a mano**: se deriva del organigrama, salvo el rol Admin, que es una lista corta de People Success.
- Cuando alguien cambia de área, de puesto o de líder en Factorial, el portal lo refleja sin intervención manual — nadie mantiene un listado paralelo.
- Las bajas dejan de ver el portal automáticamente (además del corte del login por dominio).
- El cruce con el Google Sheet consolidado sigue siendo por **legajo**, que es el identificador común entre Factorial y el registro de cursos.
- **Frecuencia de sincronización (DEFINIDO)**: una sincronización automática diaria de nómina + organigrama, con caché, más un **botón de refresco manual en el panel admin** ("Sincronizar ahora") para cuando haya un cambio urgente. Un cambio en Factorial se refleja en el portal como máximo al día siguiente, o al instante si People Success fuerza el refresco.
- La pantalla del líder muestra el estado de la sincronización ("Equipo sincronizado con Factorial · hace 3 h") con acción de refrescar, para que se entienda de dónde sale la lista de su equipo.

División de fuentes, para que no queden dos verdades:
- **Factorial** → personas, áreas, puestos, organigrama.
- **Google Sheet consolidado** → cursos tomados, autoevaluación previa, nivel/nota final, fecha, transferencia a 30 días.
- **Portal** → catálogo de cursos y asignaciones de obligatoriedad. No duplica nada de lo anterior.

### 4.4 Panel admin (RRHH)
- Alta de un curso nuevo en el catálogo (se linkea al HTML generado con el motor existente).
- Asignación de obligatoriedad (manual + revisión de sugerencias automáticas).
- Vista consolidada: % de avance por curso, por área, por persona.

## 5. Arquitectura recomendada — DEFINIDA

**Next.js desplegado en Vercel**, con estos componentes:

- **Login**: Google OAuth restringido al dominio corporativo de Tecnom (vía NextAuth.js con `hd` param, o Google Identity Services). La persona entra con su cuenta de Google de Tecnom, sin usuario/contraseña nuevo.
- **Datos**: el portal **no duplica el registro** — lee y escribe contra el mismo Google Sheet consolidado ([link](https://docs.google.com/spreadsheets/d/18b-QplHhrWs10L55oh2pAenfhPfgaytoAyXcL5SOnlo/edit?gid=1742845285#gid=1742845285)) usando la API de Google Sheets, autenticada con una **cuenta de servicio** de Google Cloud (a la que se le da permiso de editor sobre la planilla). El motor de cursos actual sigue escribiendo ahí exactamente igual.
- **Nómina y organigrama**: integración con la **API de Factorial** (empleados + relación de manager) para resolver identidad, área, puesto y equipo a cargo. Se guarda un token de API de Factorial como variable de entorno en Vercel; el portal sincroniza la nómina una vez por día y la deja en caché. Nada de esto se carga a mano.
- **Cursos individuales**: los HTML autocontenidos generados por el motor existente se linkean desde el catálogo (embebidos en un iframe o abiertos en pestaña nueva).

Configuración única que hay que hacer una sola vez (no se repite por curso):
1. Crear un proyecto en Google Cloud y habilitar la API de Google Sheets.
2. Generar una cuenta de servicio y compartirle el Sheet consolidado como editor.
3. Registrar la app OAuth para el login restringido al dominio de Tecnom.
4. Generar el token de API de Factorial y configurarlo en Vercel (permiso de lectura de empleados y organigrama).

## 6. Pantallas a maquetar en Claude Design

1. **Login** (según se defina: Google corporativo o legajo)
2. **Catálogo** — grilla de cursos con badges de estado
3. **Detalle de curso** — antes de tomarlo (descripción, duración, si es obligatorio y por qué)
4. **Mi progreso** — dashboard personal con todos sus cursos y estados
5. **Vista de líder de área** — tabla de su equipo a cargo, con detalle completo por colaborador/curso (autoevaluación, nota final, fecha, estado, nota de transferencia a 30 días)
6. **Panel admin RRHH** — alta de curso, asignación (manual + sugerencias), vista consolidada por área

## 7. Lo que ya existe y se reutiliza (no se rehace)

- Motor de generación de cursos HTML individuales (con autoevaluación + validación).
- Google Sheet consolidado con el historial de todos los cursos.
- Escala de desempeño 1-5 y umbral de aprobación (80%).
- Automatización de seguimiento a 30 días con líderes de área.
- Factorial como sistema de nómina y organigrama — el portal lo consume, no lo reemplaza.

## 8. Decisiones pendientes antes de maquetar

- [x] ~~Confirmar si Tecnom tiene Google Workspace con dominio corporativo propio~~ → Sí, confirmado. Login con OAuth de dominio.
- [x] ~~Dónde alojar el portal~~ → Vercel (Next.js), confirmado.
- [x] ~~Definir si existe rol "líder de área"~~ → Sí, con vista completa de su equipo (ver 4.5).
- [x] ~~Qué pasa cuando vence un obligatorio~~ → Mail al líder de área + mail a people@tecnom.com.ar con la lista de quienes no lo completaron (ver punto 4.4).

## 9. Próximo paso

La spec ya está completa — sin decisiones pendientes. Llevarla a Claude Design para maquetar las 6 pantallas del punto 6, empezando por Catálogo y Mi progreso (las de mayor uso diario).
