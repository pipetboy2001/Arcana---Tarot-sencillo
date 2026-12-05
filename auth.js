import NextAuth from "next-auth";
import Email from "next-auth/providers/email";
import PostgresAdapter from "@auth/pg-adapter";
import pool from "./lib/db";
import { authConfig } from "./auth.config";

async function isAllowed(email) {
  const { rows } = await pool.query(
    "SELECT 1 FROM allowed_emails WHERE email = $1",
    [email]
  );
  return rows.length > 0;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  adapter: PostgresAdapter(pool),
  providers: [
    Email({
      server: {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      },
      from: process.env.EMAIL_FROM,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user?.email) return false;
      return isAllowed(user.email);
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        const { rows } = await pool.query("SELECT is_admin FROM users WHERE id = $1", [user.id]);
        token.is_admin = rows[0]?.is_admin ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.is_admin = token.is_admin;
      return session;
    },
  },
});
