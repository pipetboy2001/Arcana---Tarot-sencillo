// Config edge-safe (sin adapter de Postgres ni nodemailer) para que el
// middleware pueda decodificar la sesión JWT sin tocar módulos Node-only.
export const authConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    verifyRequest: "/login?check=1",
  },
  providers: [],
};
