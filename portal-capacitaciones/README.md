# Portal de Capacitaciones Internas — Tecnom

Fase 1 del build: **login + derivación de rol contra Factorial**. Es el
primer punto de `ROADMAP.md` porque todo lo demás (catálogo, mi progreso,
vista de líder, panel admin) depende de saber quién es la persona logueada
y qué rol tiene.

Ver también:
- `../design_handoff_portal_capacitaciones/README.md` — handoff de diseño
  original, con las 6 pantallas y el orden de construcción.
- `../design_handoff_portal_capacitaciones/spec-portal-capacitaciones-tecnom.md`
  — spec funcional completa.
- `ROADMAP.md` — este mismo orden, con el detalle de qué queda implementado
  y qué falta en cada paso.

## Qué hace esta fase

- Login con Google OAuth restringido al dominio `@tecnom.com.ar`.
- En cada login, cruza el mail contra la nómina de Factorial y deriva el rol
  — **no se configura a mano**:
  - **Colaborador**: activo en Factorial, cuenta del dominio.
  - **Líder de área**: tiene personas a cargo en el organigrama de
    Factorial (`manager_id`).
  - **RRHH / Admin**: lista corta y explícita en `ADMIN_EMAILS`.
  - Los roles se acumulan.
- Corta el acceso si el mail no es del dominio o si la persona no figura
  activa en Factorial (baja reciente, por ejemplo).
- El rol vive solo en la sesión (JWT) — nunca se persiste en una base
  propia del portal, así un cambio en Factorial se refleja en el siguiente
  login sin intervención manual.

## Correr en local

```bash
cd portal-capacitaciones
npm install
cp .env.example .env.local   # completar credenciales
npm run dev
```

Variables necesarias en `.env.local`: ver comentarios en `.env.example`
(Google OAuth, token de Factorial, y `ADMIN_EMAILS`).

## Scripts

- `npm run dev` — servidor de desarrollo.
- `npm run build` — build de producción.
- `npm run typecheck` — chequeo de tipos.
- `npm run test` — tests de la derivación de rol (`lib/roles.ts`), con
  fixtures basadas en la forma real de los datos de Factorial.

## Estructura

```
app/
  login/            Pantalla de login (README handoff, pantalla 1)
  page.tsx           Landing autenticada — placeholder de las fases 2-5
  api/auth/[...nextauth]/  Route handler de NextAuth
lib/
  auth.ts             Config de NextAuth (provider, callbacks de sesión)
  factorial.ts        Cliente de la API de Factorial (nómina + caché)
  roles.ts            Derivación de rol — función pura, testeada
types/
  factorial.ts        Tipos de dominio (empleado, rol, identidad derivada)
  next-auth.d.ts       Extensión de tipos de sesión de NextAuth
__tests__/
  roles.test.ts        Tests de deriveIdentity
```
