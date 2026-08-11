"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      style={{
        background: "none",
        border: "none",
        color: "var(--tds-gray-500)",
        fontSize: 13,
        textDecoration: "underline",
      }}
    >
      Cerrar sesión
    </button>
  );
}
