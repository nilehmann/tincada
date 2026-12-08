import { useTheme } from "../core/hooks/useTheme";
import { ThemeToggle } from "../core/ui/ThemeToggle";
import { COPY } from "./copy";

/** Cada juego es una página aparte; esto solo lleva a ellas. Las rutas son relativas a la base
 *  del sitio, así que siguen sirviendo si el repo cambia de nombre. */
const GAMES = [
  { href: "toponimo/", ...COPY.games.toponimo },
  { href: "animales/", ...COPY.games.animales },
];

export function Picker() {
  const theme = useTheme();
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-6 px-5 py-10">
      <div className="absolute top-4 right-5">
        <ThemeToggle pref={theme.pref} onPick={theme.set} />
      </div>
      <h1 className="text-center text-3xl font-extrabold tracking-tight">{COPY.title}</h1>
      <p className="text-center text-muted">{COPY.pitch}</p>
      <ul className="flex flex-col gap-4">
        {GAMES.map((game) => (
          <li key={game.href}>
            <a
              href={`${import.meta.env.BASE_URL}${game.href}`}
              className="block rounded-lg border-2 border-line bg-btn px-5 py-4 hover:bg-btn-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warn"
            >
              <span className="block text-xl font-extrabold">{game.name}</span>
              <span className="mt-1 block text-muted">{game.pitch}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="text-center text-sm text-muted">{COPY.together}</p>
    </main>
  );
}
