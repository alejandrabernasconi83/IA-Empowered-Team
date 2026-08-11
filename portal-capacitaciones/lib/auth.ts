import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { getEmployees } from "@/lib/factorial";
import { CORPORATE_DOMAIN, deriveIdentity, parseAdminEmails } from "@/lib/roles";
import type { PortalRole } from "@/types/factorial";

/**
 * Configuración de NextAuth — README "Arquitectura objetivo" / spec §5.
 *
 * Login: Google OAuth restringido al dominio @tecnom.com.ar (`hd` param).
 * No hay alta de usuario ni contraseña — el `signIn` callback es donde se
 * cruza contra Factorial y se decide si la persona entra o no, y el `jwt`
 * callback es donde se deriva y persiste el rol en el token de sesión.
 */

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name}.`);
  return value;
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: requiredEnv("GOOGLE_CLIENT_ID"),
      clientSecret: requiredEnv("GOOGLE_CLIENT_SECRET"),
      authorization: {
        params: {
          // Restringe el selector de cuentas de Google al dominio corporativo.
          // Es una señal de UX, no la validación real — esa pasa en
          // `signIn` de abajo, contra el mail que Google efectivamente
          // devuelve (no contra `hd`, que es un valor autoreportado por el
          // cliente y no una garantía criptográfica de dominio).
          hd: CORPORATE_DOMAIN,
          prompt: "select_account",
        },
      },
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    /**
     * Gate de acceso: solo entra quien tiene mail del dominio Y figura
     * activo en Factorial. Ninguna de las dos cosas se relaja nunca acá,
     * aunque el rol específico (colaborador/líder/admin) se calcule después.
     */
    async signIn({ user }) {
      if (!user.email) return false;

      const employees = await getEmployees();
      const adminEmails = parseAdminEmails(process.env.ADMIN_EMAILS);
      const result = deriveIdentity({ loginEmail: user.email, employees, adminEmails });

      if (!result.ok) {
        // Log server-side para poder auditar intentos de acceso rechazados
        // (ej. alguien dado de baja en Factorial que todavía tiene la
        // cuenta de Google activa).
        console.warn(`[auth] login rechazado para ${user.email}: ${result.reason}`);
        return false;
      }
      return true;
    },

    /**
     * El rol vive únicamente en el JWT de la sesión — nunca en una base
     * propia del portal. Se recalcula contra Factorial en cada login para
     * que un alta/baja o cambio de manager se refleje sin intervención
     * manual (README "Roles y acceso").
     */
    async jwt({ token, user }) {
      if (user?.email) {
        const employees = await getEmployees();
        const adminEmails = parseAdminEmails(process.env.ADMIN_EMAILS);
        const result = deriveIdentity({ loginEmail: user.email, employees, adminEmails });

        if (result.ok) {
          token.roles = result.identity.roles;
          token.legajo = result.identity.legajo;
          token.equipoDirectoIds = result.identity.equipoDirectoIds;
          token.fullName = result.identity.employee.full_name;
        } else {
          // Ya no pasa por `signIn`, pero si el estado cambió entre el
          // login y un refresh del JWT (ej. baja el mismo día), se limpia
          // el rol para que el middleware corte el acceso.
          token.roles = [];
        }
      }
      return token;
    },

    async session({ session, token }) {
      session.user.roles = (token.roles as PortalRole[] | undefined) ?? [];
      session.user.legajo = token.legajo as number | undefined;
      session.user.equipoDirectoIds = (token.equipoDirectoIds as number[] | undefined) ?? [];
      session.user.fullName = token.fullName as string | undefined;
      return session;
    },
  },
};
