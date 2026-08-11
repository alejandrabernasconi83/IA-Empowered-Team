import "server-only";
import type { FactorialEmployee } from "@/types/factorial";

/**
 * Cliente de la API de Factorial — spec §4.6 / §5.
 *
 * Trae la nómina completa (persona + manager_id) para poder resolver, en el
 * login, quién es la persona y si tiene equipo a cargo. El portal NO
 * mantiene su propia copia de la nómina: usa el caché de Next.js con
 * revalidación diaria (`FACTORIAL_SYNC_REVALIDATE_SECONDS`, default 24h) más
 * refresco manual (`refreshEmployeesCache`, para el botón "Sincronizar
 * ahora" del panel admin — fase 5).
 *
 * Variables de entorno requeridas (ver `.env.example`):
 *   - FACTORIAL_API_KEY
 *   - FACTORIAL_API_BASE_URL (default: https://api.factorialhr.com)
 *
 * Nota: el path exacto del recurso de empleados puede variar según la
 * versión de la API de Factorial habilitada para la cuenta de Tecnom.
 * `FACTORIAL_EMPLOYEES_PATH` permite ajustarlo sin tocar código — confirmar
 * el valor vigente contra la documentación de la cuenta antes de pasar a
 * producción.
 */

const EMPLOYEES_CACHE_TAG = "factorial-employees";
const DEFAULT_BASE_URL = "https://api.factorialhr.com";
const DEFAULT_EMPLOYEES_PATH = "/api/2025-01-01/resources/employees/employees";
const DEFAULT_REVALIDATE_SECONDS = 60 * 60 * 24; // 24hs — spec §4.6 "sincronización diaria"

function getConfig() {
  const apiKey = process.env.FACTORIAL_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Falta FACTORIAL_API_KEY en las variables de entorno. Ver .env.example.",
    );
  }
  const baseUrl = process.env.FACTORIAL_API_BASE_URL ?? DEFAULT_BASE_URL;
  const employeesPath = process.env.FACTORIAL_EMPLOYEES_PATH ?? DEFAULT_EMPLOYEES_PATH;
  const revalidateSeconds = Number(
    process.env.FACTORIAL_SYNC_REVALIDATE_SECONDS ?? DEFAULT_REVALIDATE_SECONDS,
  );
  return { apiKey, baseUrl, employeesPath, revalidateSeconds };
}

/** Trae la nómina completa desde Factorial, cacheada según config. */
export async function getEmployees(): Promise<FactorialEmployee[]> {
  const { apiKey, baseUrl, employeesPath, revalidateSeconds } = getConfig();

  const res = await fetch(`${baseUrl}${employeesPath}`, {
    headers: {
      "x-api-key": apiKey,
      Accept: "application/json",
    },
    next: {
      revalidate: revalidateSeconds,
      tags: [EMPLOYEES_CACHE_TAG],
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Factorial API respondió ${res.status} al pedir empleados. ${body}`.trim(),
    );
  }

  const payload = (await res.json()) as { data?: FactorialEmployee[] } | FactorialEmployee[];
  const employees = Array.isArray(payload) ? payload : payload.data ?? [];
  return employees;
}

/**
 * Fuerza un refresco del caché de nómina — usado por el botón "Sincronizar
 * ahora" del panel admin (fase 5) y disponible desde ya para no tener que
 * rediseñar el cliente cuando se construya esa pantalla.
 */
export async function refreshEmployeesCache(): Promise<void> {
  const { revalidateTag } = await import("next/cache");
  revalidateTag(EMPLOYEES_CACHE_TAG);
}
