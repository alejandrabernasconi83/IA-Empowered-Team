# Orden de construcción — Portal de Capacitaciones Internas

Tomado de `design_handoff_portal_capacitaciones/README.md` ("Qué construir
primero"). El criterio es de dependencia, no de tamaño: cada paso necesita
que el anterior exista para tener sentido, porque todas las pantallas leen
la identidad y el rol de la persona logueada.

1. **Login + derivación de rol contra Factorial** — ✅ implementado en este
   repo (`portal-capacitaciones/`). Sin esto no hay nada personalizado: el
   catálogo, "Mi progreso", la vista de líder y el panel admin todos
   arrancan preguntando "¿quién es esta persona y qué rol tiene?".
   - Google OAuth restringido a `@tecnom.com.ar`.
   - Rol derivado en cada login contra la nómina + organigrama de
     Factorial (colaborador / líder de área / admin), sin persistirlo en
     una base propia.
   - Gate server-side: dominio incorrecto o baja en Factorial → no entra.
2. **Catálogo + Detalle de curso** — leyendo el catálogo propio del portal
   y el estado de cada persona desde el Google Sheet consolidado (por
   legajo). Depende de (1) para saber qué badges de estado mostrar y qué
   cursos son obligatorios para esa persona.
3. **Mi progreso** — mismo dato del Sheet consolidado que el paso 2, otra
   vista (historial personal). Depende de (1) para filtrar por legajo.
4. **Vista de líder + asignación acotada al equipo** — depende de (1) para
   saber si la persona logueada es líder y cuál es exactamente su equipo
   directo (`equipoDirectoIds`, ya resuelto en la fase 1).
5. **Panel admin (alta de cursos, asignaciones, vista consolidada) y la
   regla de vencimiento por mail** — depende de (1) para el gate de acceso
   admin, y de (2)-(4) para tener datos que consolidar.

## Qué queda listo de la fase 1 para las siguientes

- `session.user.roles`, `session.user.legajo` y
  `session.user.equipoDirectoIds` — disponibles en cualquier Server
  Component o Route Handler vía `getServerSession(authOptions)`.
- `lib/factorial.ts` — cliente de Factorial con caché diaria +
  `refreshEmployeesCache()` ya conectado a `revalidateTag`, para el botón
  "Sincronizar ahora" del panel admin (paso 5).
- `lib/roles.ts` — `deriveIdentity` es una función pura, reutilizable donde
  haga falta re-derivar (ej. al mostrar "Sincronizado con Factorial · hace
  3h" en la vista de líder).
- `GOOGLE_SHEETS_SPREADSHEET_ID` ya está en `.env.example` (mismo Sheet que
  referencia la spec) — pendiente de integrar recién en el paso 2.

## Qué falta antes de que la fase 1 pueda ir a producción

- Reemplazar los estilos inline / placeholders visuales (glyph de Google,
  wordmark) por los componentes reales de TDS (`@tecnom/angular-tds` o su
  equivalente React) — ver "About the Design Files" en el README del
  handoff. Esta fase prioriza que la lógica de login + rol sea correcta,
  no la fidelidad pixel-perfect (esa es responsabilidad de la integración
  con TDS, no de esta lógica).
- Confirmar `FACTORIAL_EMPLOYEES_PATH` contra la documentación vigente de
  la API de Factorial para la cuenta de Tecnom.
- Cargar credenciales reales (`GOOGLE_CLIENT_ID/SECRET`, `FACTORIAL_API_KEY`,
  `NEXTAUTH_SECRET`) como variables de entorno en Vercel — nunca en el
  repo.

## Deuda técnica conocida

- El scaffold quedó en **Next.js 14.2.35** (la última de la línea 14, con
  los parches de seguridad disponibles a esa fecha) + **NextAuth v4**, no en
  la última mayor (`next@latest` es la 16.x al momento de escribir esto).
  Next 15/16 cambia varias APIs a async (`cookies()`, `headers()`, `params`)
  y el camino recomendado ahí es NextAuth v5 (Auth.js) en vez de v4 — es una
  migración con cambios de código real, no un simple bump de versión.
  `npm audit` todavía marca algunos findings "high" en herramientas de
  build (`eslint-config-next`, `postcss` vía el toolchain de Next, no en
  código que corra con input de usuario en producción). Antes de llevar
  esto a producción, evaluar el salto a Next 15/16 + Auth.js v5 como tarea
  aparte.
