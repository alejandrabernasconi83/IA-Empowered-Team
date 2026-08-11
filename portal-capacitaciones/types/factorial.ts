/**
 * Forma de un empleado según la API de Factorial (recurso `employees`).
 *
 * Solo se tipan los campos que el portal necesita para derivar identidad y rol
 * (ver spec §4.6 y §3). El resto de los campos que devuelve Factorial se
 * ignoran a propósito: el portal no guarda una copia de la nómina completa,
 * solo lo mínimo para resolver "¿quién es esta persona y qué rol tiene?".
 */
export interface FactorialEmployee {
  id: number;
  full_name: string;
  first_name: string;
  last_name: string;
  /** Mail personal/alternativo. Para login usar `login_email`. */
  email: string;
  /** Mail con el que la persona inicia sesión (cuenta corporativa). */
  login_email: string;
  /** `null` si no tiene manager asignado (ej. dirección). */
  manager_id: number | null;
  active: boolean;
  company_id: number;
  legal_entity_id: number;
  location_id: number;
}

/**
 * Rol derivado para la sesión. Los roles se acumulan (spec §3): una persona
 * admin que además tiene equipo a cargo es, a la vez, líder.
 */
export type PortalRole = "colaborador" | "lider" | "admin";

export interface DerivedIdentity {
  employee: FactorialEmployee;
  roles: PortalRole[];
  /** Legajo/identificador Factorial — clave de cruce con el Sheet consolidado. */
  legajo: number;
  /** IDs de las personas que le reportan directamente, si es líder. */
  equipoDirectoIds: number[];
}
