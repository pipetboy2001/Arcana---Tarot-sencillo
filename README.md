# ✦ Tarot Backup

Un lugar para registrar las tiradas de tarot que ya hiciste — con quién, qué cartas salieron y qué se interpretó. Pensado para uso personal/entre amigos, no para público general.

![Historial de lecturas](docs/screenshots/historial.jpg)

## Qué hace

- **Historial de lecturas**: guardá persona, pregunta, cartas (derecho/invertidas) y la interpretación. Filtrá por persona.
- **Tarot.Free (IA)**: tiradas generadas por la API externa [tarot.free](https://tarot.free), con interpretación automática.
- **Links para compartir**: cada lectura tiene una página pública de solo lectura (`/r/[id]`), con buena preview al pegarla en WhatsApp/Discord (imagen, título y descripción generados por lectura).
- **Acceso por invitación**: login sin contraseña (magic link por correo), restringido a una lista de correos permitidos que gestiona el admin.

<table>
<tr>
<td><img src="docs/screenshots/lectura-compartida.jpg" alt="Link de lectura compartida" /></td>
<td><img src="docs/screenshots/login.jpg" alt="Pantalla de login" /></td>
</tr>
</table>

## Stack

Next.js (App Router) · React · Tailwind CSS · shadcn/ui (Base UI) · Postgres en [Neon](https://neon.tech) · Auth.js (next-auth v5, login por email) · [tarot.free](https://tarot.free) para interpretación con IA.

## Desarrollo local

```bash
npm install
cp .env.local.example .env.local   # completar con tus propios valores
node scripts/migrate.mjs           # crea las tablas y siembra el admin
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

### Variables de entorno

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | conexión a Postgres (pooled), usada en runtime |
| `DATABASE_URL_UNPOOLED` | conexión directa, solo para `scripts/migrate.mjs` |
| `AUTH_SECRET` | requerido por Auth.js |
| `SEED_ADMIN_EMAIL` | correo que `migrate.mjs` agrega como admin |
| `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | envío del magic link de login |
| `TAROT_FREE_TOKEN` | token para la pestaña Tarot.Free (IA) |

## Deploy

Desplegado en [Vercel](https://vercel.com). Las variables de entorno de producción se cargan a mano en el dashboard de Vercel (no se heredan de `.env.local`), y hay que forzar un redeploy después de cambiarlas.
