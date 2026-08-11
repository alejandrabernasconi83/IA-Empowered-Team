import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { SignOutButton } from "@/app/sign-out-button";

const ROLE_LABEL: Record<string, string> = {
  colaborador: "Colaborador",
  lider: "Líder de área",
  admin: "RRHH / Admin",
};

const NEXT_SCREENS = [
  "Catálogo + Detalle de curso",
  "Mi progreso",
  "Mi equipo (líder)",
  "Panel admin (RRHH)",
];

/**
 * Landing autenticada — fase 1 todavía no tiene Catálogo/Mi progreso/etc.
 * (esas son los pasos 2-5 de "Qué construir primero" en el README). Esta
 * pantalla existe para probar que el login + la derivación de rol contra
 * Factorial funcionan de punta a punta antes de construir nada más arriba.
 */
export default async function Home() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const { user } = session;

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: 48 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h1 style={{ fontWeight: 500, fontSize: 24, lineHeight: "32px" }}>
          Hola, {user.fullName ?? user.name}
        </h1>
        <SignOutButton />
      </div>

      <section
        style={{
          marginTop: 24,
          background: "#fff",
          borderRadius: 12,
          boxShadow: "inset 0 0 0 1px var(--tds-neutral-200)",
          padding: 24,
        }}
      >
        <h2 style={{ fontWeight: 500, fontSize: 18, lineHeight: "24px", margin: 0 }}>
          Identidad derivada de Factorial
        </h2>
        <dl style={{ marginTop: 16, display: "grid", gridTemplateColumns: "160px 1fr", rowGap: 8 }}>
          <dt style={{ color: "var(--tds-gray-500)" }}>Legajo</dt>
          <dd>{user.legajo}</dd>
          <dt style={{ color: "var(--tds-gray-500)" }}>Mail</dt>
          <dd>{user.email}</dd>
          <dt style={{ color: "var(--tds-gray-500)" }}>Roles</dt>
          <dd style={{ display: "flex", gap: 8 }}>
            {user.roles.map((role) => (
              <span
                key={role}
                style={{
                  background: "var(--tds-primary-50)",
                  color: "var(--tds-primary-600)",
                  borderRadius: 100,
                  padding: "2px 10px",
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {ROLE_LABEL[role] ?? role}
              </span>
            ))}
          </dd>
          {user.roles.includes("lider") && (
            <>
              <dt style={{ color: "var(--tds-gray-500)" }}>Equipo directo</dt>
              <dd>{user.equipoDirectoIds.length} persona(s)</dd>
            </>
          )}
        </dl>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2 style={{ fontWeight: 500, fontSize: 18, lineHeight: "24px" }}>
          Próximo en el orden de construcción
        </h2>
        <ol style={{ color: "var(--tds-gray-500)", paddingLeft: 20 }}>
          {NEXT_SCREENS.map((screen) => (
            <li key={screen}>{screen}</li>
          ))}
        </ol>
      </section>
    </main>
  );
}
