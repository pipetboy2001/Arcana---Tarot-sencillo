// Marca de Tarot Backup: luna creciente + estrella, dibujada a mano (currentColor)
// para reemplazar los glifos ✦/✨ usados antes como "logo" improvisado.
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path
        fillRule="evenodd"
        d="M2 12A8 8 0 1 0 18 12A8 8 0 1 0 2 12Z M7.5 9A7 7 0 1 0 21.5 9A7 7 0 1 0 7.5 9Z M19 2.5L19.9 4.6L22 5.5L19.9 6.4L19 8.5L18.1 6.4L16 5.5L18.1 4.6Z"
      />
    </svg>
  );
}
