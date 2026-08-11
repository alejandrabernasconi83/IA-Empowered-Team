import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { LoginActions } from "@/app/login/login-actions";

/**
 * Pantalla 1 — Login. README "Screens / Views" → "1. Login".
 *
 * Layout de dos columnas: izquierda 44% (mín. 420px) fondo `--tds-primary-600`
 * con wordmark + copy; derecha columna centrada de 380px con el botón de
 * Google. El selector "solo para la demo" que menciona el handoff
 * explícitamente NO va a producción, así que no está acá.
 */
export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/");

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside
        style={{
          flex: "0 0 44%",
          minWidth: 420,
          background: "var(--tds-primary-600)",
          padding: 48,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          color: "#fff",
        }}
      >
        <div
          aria-label="tecnom"
          style={{
            width: 132,
            height: 32,
            display: "flex",
            alignItems: "center",
          }}
        >
          {/* Wordmark real: marca-tecnom.png con filter: brightness(0) invert(1) — pendiente de asset. */}
          <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>tecnom</span>
        </div>

        <div>
          <h1 style={{ fontWeight: 500, fontSize: 40, lineHeight: "48px", margin: 0 }}>
            Portal de capacitaciones internas
          </h1>
          <p
            style={{
              fontSize: 18,
              lineHeight: "28px",
              color: "var(--tds-on-primary-subtitle)",
              marginTop: 16,
            }}
          >
            Toda la información que necesitás conocer, en un solo lugar.
          </p>
        </div>

        <p
          style={{
            fontSize: 13,
            lineHeight: "20px",
            color: "var(--tds-on-primary-footer)",
            margin: 0,
          }}
        >
          People Success · Tecnom S.A.
        </p>
      </aside>

      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff",
          padding: 24,
        }}
      >
        <div style={{ width: 380 }}>
          <h2 style={{ fontWeight: 500, fontSize: 24, lineHeight: "32px", margin: 0 }}>
            Iniciá sesión
          </h2>
          <p style={{ fontSize: 14, lineHeight: "21px", color: "var(--tds-gray-500)", marginTop: 8 }}>
            Accedé con tu cuenta corporativa de Google. No hace falta crear usuario ni contraseña
            nueva.
          </p>

          <LoginActions />

          <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 8 }}>
            <div
              style={{
                background: "var(--tds-neutral-50)",
                borderRadius: 6,
                padding: 12,
                fontSize: 13,
                color: "var(--tds-gray-500)",
              }}
            >
              Solo cuentas del dominio <strong>@tecnom.com.ar</strong>.
            </div>
            <div
              style={{
                background: "var(--tds-neutral-50)",
                borderRadius: 6,
                padding: 12,
                fontSize: 13,
                color: "var(--tds-gray-500)",
              }}
            >
              Tu rol no se configura: sale del organigrama de Factorial. Si tenés personas a cargo,
              vas a ver también la vista de tu equipo.
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0" }}>
            <span style={{ flex: 1, height: 1, background: "var(--tds-neutral-200)" }} />
            <span style={{ fontSize: 13, color: "var(--tds-gray-500)" }}>o</span>
            <span style={{ flex: 1, height: 1, background: "var(--tds-neutral-200)" }} />
          </div>

          <button
            type="button"
            disabled
            title="Alternativa no prioritaria hoy — no implementada en esta fase"
            style={{
              background: "none",
              border: "none",
              color: "var(--tds-gray-500)",
              fontSize: 14,
              textDecoration: "underline",
              padding: 0,
              cursor: "not-allowed",
            }}
          >
            Entrar con legajo y apellido
          </button>
        </div>
      </main>
    </div>
  );
}

// Referencia para cuando se integre el asset real del wordmark (TDS):
// <img src="/marca-tecnom.png" alt="tecnom" width={132} height={32}
//   style={{ filter: "brightness(0) invert(1)" }} />
