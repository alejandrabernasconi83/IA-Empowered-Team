"use client";

import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";

/**
 * Botón "Continuar con Google" + mensaje de error cuando NextAuth vuelve a
 * /login con `?error=` (dominio ajeno, o mail sin match activo en
 * Factorial — ver `authOptions.callbacks.signIn`).
 */
export function LoginActions() {
  const params = useSearchParams();
  const hasError = params.get("error") !== null;

  return (
    <>
      {hasError && (
        <div
          role="alert"
          style={{
            background: "#fff5f5",
            boxShadow: "inset 0 0 0 1px #ffd9de",
            borderRadius: 6,
            padding: 12,
            fontSize: 13,
            color: "var(--tds-error-600)",
            marginTop: 16,
          }}
        >
          No pudimos iniciar sesión con esa cuenta. Verificá que sea tu cuenta corporativa
          @tecnom.com.ar y que estés activo en Factorial. Si el problema sigue, escribile a
          people@tecnom.com.ar.
        </div>
      )}

      <button
        type="button"
        onClick={() => signIn("google", { callbackUrl: "/" })}
        style={{
          marginTop: 24,
          width: "100%",
          height: 52,
          borderRadius: 100,
          border: "none",
          background: "var(--tds-primary-600)",
          color: "#fff",
          fontSize: 14,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "var(--tds-primary-700)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "var(--tds-primary-600)";
        }}
      >
        <GoogleGlyph />
        Continuar con Google
      </button>
    </>
  );
}

/**
 * Glyph "G" de Google, inline. El handoff pide el glyph de Font Awesome
 * Brands (parte del webfont FA Pro de TDS, no disponible en este repo) —
 * este SVG es un placeholder visualmente equivalente hasta integrar TDS.
 */
function GoogleGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#fff"
        d="M43.6 20.5H42V20.4H24v7.2h11.3C33.7 32.4 29.3 35.6 24 35.6c-6.4 0-11.6-5.2-11.6-11.6S17.6 12.4 24 12.4c3 0 5.7 1.1 7.8 3l5.1-5.1C33.6 7.1 29 5.2 24 5.2 13.6 5.2 5.2 13.6 5.2 24S13.6 42.8 24 42.8c9.5 0 18.2-6.9 18.2-18.8 0-1.1-.1-2-.3-2.9z"
        opacity="0.001"
      />
      <path
        fill="currentColor"
        d="M24 9.6c3.6 0 6.4 1.4 8.3 2.9l6-5.9C34.6 3.2 29.7 1.2 24 1.2 14.8 1.2 6.9 6.6 3.2 14.3l7 5.4C12.1 14 17.6 9.6 24 9.6z"
      />
      <path
        fill="currentColor"
        opacity="0.85"
        d="M46.5 24.5c0-1.6-.1-2.8-.4-4.1H24v7.8h12.7c-.3 2-1.5 5-4.4 7.1l6.8 5.3c4-3.7 6.4-9.1 6.4-16.1z"
      />
      <path
        fill="currentColor"
        opacity="0.7"
        d="M10.2 28.6c-.5-1.5-.8-3-.8-4.6s.3-3.1.8-4.6l-7-5.4C1.9 17 1 20.4 1 24s.9 7 2.2 10l7-5.4z"
      />
      <path
        fill="currentColor"
        opacity="0.55"
        d="M24 46.8c5.9 0 10.9-1.9 14.5-5.3l-6.8-5.3c-1.9 1.3-4.5 2.2-7.7 2.2-6.4 0-11.9-4.3-13.8-10.2l-7 5.4C6.9 41.2 14.8 46.8 24 46.8z"
      />
    </svg>
  );
}
