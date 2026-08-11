import { describe, expect, it } from "vitest";
import { deriveIdentity, isCorporateEmail, parseAdminEmails } from "@/lib/roles";
import type { FactorialEmployee } from "@/types/factorial";

/**
 * Fixtures modeladas sobre la forma real que devuelve Factorial (confirmada
 * contra el directorio de la cuenta de Tecnom): Natalia Rodríguez Aguiar
 * reporta a Alejandra Bernasconi (`manager_id` de Natalia == `id` de
 * Alejandra) — el mismo caso que describe la spec: "Alejandra es admin y
 * además líder porque tiene a Natalia a cargo".
 */
function employee(overrides: Partial<FactorialEmployee>): FactorialEmployee {
  return {
    id: 1,
    full_name: "PERSONA EJEMPLO",
    first_name: "PERSONA",
    last_name: "EJEMPLO",
    email: "persona.ejemplo@tecnom.com.ar",
    login_email: "persona.ejemplo@tecnom.com.ar",
    manager_id: null,
    active: true,
    company_id: 123030,
    legal_entity_id: 123615,
    location_id: 138978,
    ...overrides,
  };
}

const alejandra = employee({
  id: 979370,
  full_name: "ALEJANDRA BERNASCONI",
  login_email: "alejandra.bernasconi@tecnom.com.ar",
  manager_id: 1997885,
});

const natalia = employee({
  id: 1266226,
  full_name: "NATALIA RODRIGUEZ AGUIAR",
  login_email: "natalia.rodriguezaguiar@tecnom.com.ar",
  manager_id: alejandra.id,
});

const colaboradorSinEquipo = employee({
  id: 42,
  full_name: "OTRO COLABORADOR",
  login_email: "otro.colaborador@tecnom.com.ar",
  manager_id: 1997885,
});

const bajaReciente = employee({
  id: 43,
  full_name: "EX EMPLEADO",
  login_email: "ex.empleado@tecnom.com.ar",
  active: false,
});

const nomina = [alejandra, natalia, colaboradorSinEquipo, bajaReciente];
const adminEmails = parseAdminEmails(
  "natalia.rodriguezaguiar@tecnom.com.ar, alejandra.bernasconi@tecnom.com.ar",
);

describe("isCorporateEmail", () => {
  it("acepta el dominio corporativo, sin importar mayúsculas", () => {
    expect(isCorporateEmail("Alejandra.Bernasconi@Tecnom.com.ar")).toBe(true);
  });

  it("rechaza cualquier otro dominio", () => {
    expect(isCorporateEmail("alejandra.bernasconi@gmail.com")).toBe(false);
  });
});

describe("parseAdminEmails", () => {
  it("normaliza espacios y mayúsculas, e ignora vacíos", () => {
    const parsed = parseAdminEmails(" Ada@Tecnom.com.ar ,, ");
    expect(parsed.has("ada@tecnom.com.ar")).toBe(true);
    expect(parsed.size).toBe(1);
  });

  it("devuelve un set vacío si no hay variable configurada", () => {
    expect(parseAdminEmails(undefined).size).toBe(0);
  });
});

describe("deriveIdentity", () => {
  it("rechaza un mail que no es del dominio corporativo, antes de tocar Factorial", () => {
    const result = deriveIdentity({
      loginEmail: "alejandra.bernasconi@gmail.com",
      employees: nomina,
      adminEmails,
    });
    expect(result).toEqual({ ok: false, reason: "wrong-domain" });
  });

  it("rechaza a alguien del dominio que no figura en la nómina de Factorial", () => {
    const result = deriveIdentity({
      loginEmail: "nadie.conocido@tecnom.com.ar",
      employees: nomina,
      adminEmails,
    });
    expect(result).toEqual({ ok: false, reason: "not-found-in-factorial" });
  });

  it("rechaza a alguien dado de baja en Factorial aunque el mail siga siendo válido", () => {
    const result = deriveIdentity({
      loginEmail: bajaReciente.login_email,
      employees: nomina,
      adminEmails,
    });
    expect(result).toEqual({ ok: false, reason: "inactive" });
  });

  it("da rol colaborador simple a quien no tiene equipo ni es admin", () => {
    const result = deriveIdentity({
      loginEmail: colaboradorSinEquipo.login_email,
      employees: nomina,
      adminEmails,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.identity.roles).toEqual(["colaborador"]);
      expect(result.identity.legajo).toBe(colaboradorSinEquipo.id);
      expect(result.identity.equipoDirectoIds).toEqual([]);
    }
  });

  it("acumula colaborador + admin para quien está en la lista pero no tiene equipo", () => {
    const result = deriveIdentity({
      loginEmail: natalia.login_email,
      employees: nomina,
      adminEmails,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.identity.roles).toEqual(["colaborador", "admin"]);
    }
  });

  it("acumula colaborador + líder + admin para Alejandra (tiene a Natalia a cargo y es admin)", () => {
    const result = deriveIdentity({
      loginEmail: alejandra.login_email,
      employees: nomina,
      adminEmails,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.identity.roles).toEqual(["colaborador", "lider", "admin"]);
      expect(result.identity.equipoDirectoIds).toEqual([natalia.id]);
    }
  });

  it("no cuenta reportes inactivos como equipo a cargo", () => {
    const employeesConBajaAReportar = [
      ...nomina,
      employee({
        id: 99,
        login_email: "reporta.baja@tecnom.com.ar",
        manager_id: colaboradorSinEquipo.id,
        active: false,
      }),
    ];
    const result = deriveIdentity({
      loginEmail: colaboradorSinEquipo.login_email,
      employees: employeesConBajaAReportar,
      adminEmails,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.identity.roles).toEqual(["colaborador"]);
    }
  });
});
