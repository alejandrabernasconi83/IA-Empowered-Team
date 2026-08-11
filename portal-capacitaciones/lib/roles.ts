import type { DerivedIdentity, FactorialEmployee, PortalRole } from "@/types/factorial";

/**
 * Derivación de rol — spec §3 / README "Roles y acceso".
 *
 * El rol NO se configura a mano: se calcula en cada login a partir de
 * Factorial. La única excepción es la lista de admins de People Success,
 * que la spec marca explícitamente como la única cosa que se mantiene a
 * mano (no se puede inferir del organigrama).
 *
 *   - Colaborador: cualquier persona activa en Factorial con cuenta del dominio.
 *   - Líder de área: tiene personas a cargo en el organigrama (manager_id de
 *     otra persona apunta a su id).
 *   - RRHH / Admin: pertenece a la lista explícita de People Success.
 *
 * Los roles se acumulan (ej. Alejandra Bernasconi es admin y además líder).
 */

/** Normaliza un mail para comparar (case-insensitive, sin espacios). */
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Dominio corporativo al que restringe el login. Coincide con el `hd` que se
 * le pasa a Google OAuth — se vuelve a validar acá server-side porque el
 * `hd` de Google es una señal, no una garantía criptográfica de dominio.
 */
export const CORPORATE_DOMAIN = "tecnom.com.ar";

export function isCorporateEmail(email: string): boolean {
  return normalizeEmail(email).endsWith(`@${CORPORATE_DOMAIN}`);
}

/**
 * Lista de People Success con rol admin. Es la única pieza de rol que se
 * configura a mano (spec §3) — vía variable de entorno `ADMIN_EMAILS`,
 * separada por comas. No se hardcodean nombres en el código para que un
 * cambio de composición de People Success no requiera un deploy con código
 * nuevo, solo una variable de entorno distinta.
 */
export function parseAdminEmails(raw: string | undefined): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((email) => normalizeEmail(email))
      .filter((email) => email.length > 0),
  );
}

export function findEmployeeByLoginEmail(
  employees: FactorialEmployee[],
  email: string,
): FactorialEmployee | undefined {
  const target = normalizeEmail(email);
  return employees.find((employee) => normalizeEmail(employee.login_email) === target);
}

/** IDs de las personas cuyo manager directo es `managerId`, entre las activas. */
export function directReports(employees: FactorialEmployee[], managerId: number): number[] {
  return employees
    .filter((employee) => employee.active && employee.manager_id === managerId)
    .map((employee) => employee.id);
}

export interface DeriveIdentityParams {
  /** Mail con el que la persona acaba de loguearse en Google. */
  loginEmail: string;
  /** Nómina completa (activos e inactivos) tal como la trae Factorial. */
  employees: FactorialEmployee[];
  /** Lista de admins de People Success — ver `parseAdminEmails`. */
  adminEmails: Set<string>;
}

export type DeriveIdentityResult =
  | { ok: true; identity: DerivedIdentity }
  | { ok: false; reason: "wrong-domain" | "not-found-in-factorial" | "inactive" };

/**
 * Punto de entrada único de la derivación de rol. Se llama en el callback de
 * NextAuth en cada login (y en cada refresh de sesión), nunca se persiste un
 * rol "guardado" en una base propia — por diseño, para que un cambio de
 * manager o un alta/baja en Factorial se refleje sin intervención manual.
 */
export function deriveIdentity({
  loginEmail,
  employees,
  adminEmails,
}: DeriveIdentityParams): DeriveIdentityResult {
  if (!isCorporateEmail(loginEmail)) {
    return { ok: false, reason: "wrong-domain" };
  }

  const employee = findEmployeeByLoginEmail(employees, loginEmail);
  if (!employee) {
    return { ok: false, reason: "not-found-in-factorial" };
  }
  if (!employee.active) {
    return { ok: false, reason: "inactive" };
  }

  const equipoDirectoIds = directReports(employees, employee.id);
  const isAdmin = adminEmails.has(normalizeEmail(employee.login_email));
  const isLider = equipoDirectoIds.length > 0;

  const roles: PortalRole[] = ["colaborador"];
  if (isLider) roles.push("lider");
  if (isAdmin) roles.push("admin");

  return {
    ok: true,
    identity: {
      employee,
      roles,
      legajo: employee.id,
      equipoDirectoIds,
    },
  };
}
