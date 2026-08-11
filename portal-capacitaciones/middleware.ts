import { withAuth } from "next-auth/middleware";

/**
 * Todo lo que no sea /login (y los assets/rutas de NextAuth) requiere
 * sesión. El menú/las rutas específicas de cada rol (Mi equipo, Panel
 * admin) se acotan en las fases siguientes cuando esas pantallas existan;
 * por ahora este middleware solo garantiza el gate de "hay sesión válida".
 */
export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: ["/((?!login|api/auth|_next/static|_next/image|favicon.ico|marca-tecnom.png).*)"],
};
