# Tincada

Juegos de adivinar para jugar solo o en grupo, cada uno en su teléfono:
[nilehmann.github.io/tincada](https://nilehmann.github.io/tincada/).

- **Topónimo** (`/toponimo/`): ¿esta localidad chilena existe o es chamullo? La mitad de los
  letreros son pueblos del Censo 2017 y la otra mitad son nombres inventados. Al revelar uno real
  aparece en el mapa.
- **¿Qué animal es?** (`/animales/`): una foto de iNaturalist y cuatro alternativas, por región o
  por tipo de animal, en fácil, normal o difícil.

La raíz del sitio es un selector entre los dos. Cada partida dura entre 5 y 30 rondas.

## Desarrollo

Requiere Node.js 20.19 o superior. Para regenerar los datos de Topónimo hace falta además Python 3.

```sh
npm install
npm run dev      # servidor de desarrollo
npm test         # solo las pruebas
npm run build    # tsc, pruebas y Vite -> dist/
npm run preview  # sirve dist/ como en producción
```

Para probar el modo en grupo sin otro teléfono:

- `?transporte=local` cambia el broker MQTT por un `BroadcastChannel`, así que dos pestañas de la
  misma máquina juegan en la misma sala. Cada pestaña cuenta como un dispositivo distinto.
- `#banco` (por ejemplo `/tincada/animales/#banco`) monta el host y jugadores simulados en una sola
  pestaña, con casillas para perder mensajes y ver los reenvíos.

Cada push a `main` publica el sitio en GitHub Pages (`.github/workflows/pages.yml`). La ruta del
sitio está en `BASE`, en `vite.config.ts`: si el repo cambia de nombre, es lo único que hay que
cambiar.

## Cómo está armado

Es una sola aplicación de React (Vite y Tailwind) con tres páginas: `index.html` es el selector, y
`toponimo/index.html` y `animales/index.html` son los juegos.

- `src/core/`: lo que comparten los dos juegos. Incluye la sesión, el protocolo, los transportes,
  el almacenamiento y las pantallas de inicio, lobby, ajustes, jugadores y resumen. No importa nada
  de los juegos.
- `src/games/toponimo/` y `src/games/animales/`: cada juego entrega sus reglas (qué viaja tapado,
  qué respuesta acierta), su sorteo, sus textos (`copy.ts`) y cómo se ve una ronda.
- `src/picker/`: el selector.

No hay backend. El modo en grupo manda los mensajes por un broker MQTT público, y jugar solo es una
sala de un jugador que no se conecta a nada. Los juegos son independientes: no comparten salas ni
partidas guardadas. El diseño completo está en [`docs/multijugador.md`](docs/multijugador.md).

## Datos de Topónimo

Todo sale de la cartografía del Censo 2017 (INE), en la versión de
[pachadotdev/censo2017-cartografias](https://github.com/pachadotdev/censo2017-cartografias) v0.4.
Los scripts de `scripts/` lo procesan sin conexión y dejan el resultado en `data/processed/`, que se
versiona: así el deploy solo corre `npm run build`, sin Python. Al construir, un plugin de
`vite.config.ts` copia a `public/` el `game_data.json` y los contornos que el juego puede pedir.

### Regenerar

```sh
pip install -r requirements.txt
cd scripts
python3 download.py    # el censo, a data/raw/
python3 build_geo.py   # contornos: unos 45 s, solo hace falta si cambian
cd ..
npm run data           # nombres
npm run build
```

| Script          | Lee                                     | Escribe                         |
| --------------- | --------------------------------------- | ------------------------------- |
| `download.py`   | el zip del censo                        | `raw/`                          |
| `build_geo.py`  | `raw/` (tablas y geometría)             | `processed/geo/{id}.json`       |
| `build_real.py` | `raw/` (tablas)                         | `processed/real.json`           |
| `build_fake.py` | `processed/real.json`                   | `processed/fake.json`           |
| `export.py`     | `real.json`, `fake.json` y `geo/`       | `processed/game_data.json`      |

Las rutas son relativas a `data/`.


- `npm run data` corre `download.py` y los tres scripts de nombres, pero no `build_geo.py`.
- `download.py` saca del zip, que pesa 1,7 GB, solo lo que se usa, mediante HTTP Range: 85 MB de
  bajada, casi todo geometría. Salta lo que ya está en `data/raw/` con el tamaño correcto, y
  `--force` lo baja igual.
- `export.py` deja sin mapa a los topónimos cuyo contorno no existe, así que `build_geo.py` va
  antes que `npm run data`.
- `data/raw/` no se versiona. `data/processed/` se puede borrar entero y rehacer sin volver a
  descargar. Se editan los scripts, nunca `processed/` a mano.

### Nombres reales

Se juegan las localidades rurales de 40 a 3.000 habitantes, más los pueblos y las aldeas. Se
excluyen los nombres de comuna y los genéricos (Sector, Km, Indeterminada…).

Un mismo nombre puede aparecer en varias entidades del censo. Por ejemplo, hay 30 «El Manzano».
Cuando pasa eso se juega uno solo: el más poblado.

La población no viene hecha para todos:

- **Localidades rurales:** se suman sus entidades.
- **Pueblos:** se arma por zona censal. `zonas_16r` dice a qué área urbana pertenece cada zona y
  `manzanas_indeterminadas_16r` tiene los habitantes de cada una.
- **Aldeas:** no hay de dónde sacarla, así que van con 0 y solo se juegan si nadie más reclama el
  nombre.

Las dos cuentas viven en `common.py`, porque las usan tanto `build_real.py` como `build_geo.py`.

### Nombres inventados

`build_fake.py` los genera de cinco formas:

- Una cadena de Markov de caracteres de orden 3, con un modelo por zona (norte, centro y sur),
  entrenada con nombres de una palabra sin terminaciones castellanas: *Chaiguimán*.
- Un accidente geográfico más el nombre indígena de otra localidad: *Loma Colimahuida*.
- Un nombre real con otro modificador: *Budi Norte*.
- Un artículo más un sustantivo que aparece una sola vez en el censo: *La Curaquilla*.
- San o Santa más un nombre de pila que no está en el censo: *San Clodomiro*, *Santa Baldomera*.

Se descarta cualquiera que esté a distancia de Levenshtein menor que 2 de alguno de los nombres del
censo (localidades, aldeas, pueblos, ciudades y comunas). «Inventado» significa ausente del Censo
2017: un nombre genérico podría existir en otra fuente.

La semilla es fija, así que reordenar las secciones del script o cambiar un filtro cambia todos los
inventados. Una sección nueva al final no cambia las anteriores. Los filtros son heurísticos: al
tocarlos conviene revisar a mano una muestra, porque los fallos típicos son palabras comunes o casi
copias de nombres reales.

### Contornos y mapa

`build_geo.py` escribe un GeoJSON por entidad del censo. Cada uno trae el contorno, un punto dentro
para el pin y, en `properties`, lo que muestra la ficha: los habitantes, cuando el censo los trae,
y la distancia a la capital regional o provincial más cercana. Las aldeas vienen partidas en
manzanas y se unen con `shapely`; los contornos que pasan de 20 KB se simplifican más.

Cada fila de `game_data.json` lleva el id de su contorno y no su nombre. El 39% de los nombres
jugables coincide con más de una entidad del censo, así que buscar por nombre mostraría el pueblo
equivocado. Los ids los arman `loc_id`, `urb_id` y `ald_id` de `common.py`.

El mapa (`src/games/toponimo/Place.tsx`) usa Leaflet y los tiles estándar de OpenStreetMap, sin
clave. En un sitio estático cualquier clave quedaría pública en el bundle, así que solo sirven
proveedores que no la piden. Los nombres inventados no tienen mapa.

## Datos de ¿Qué animal es?

No hay paso de generación: los animales son código TypeScript en `src/games/animales/`, y las fotos
se buscan al jugar.

- `animals.ts`: los animales elegidos a mano, por categoría. Cada uno tiene su nombre en español,
  su nombre científico y, opcionalmente, otros nombres (`aliases`).
- `lookalikes.ts`: unas 580 especies agrupadas por parecido, cada una con las regiones donde vive.
  También se preguntan: entran a la categoría de su región y a la de su tipo de animal.
- `taxonomy.ts`: clase, orden, familia y grupo visual de cada género. El grupo visual junta
  animales que se confunden a simple vista aunque no sean parientes, como el coipo, el castor y las
  nutrias.
- `regions.ts` y `cues.ts`: las regiones de cada animal y las palabras de un nombre que delatan de
  dónde es («africano», «de Sumatra»).

Las categorías por tipo se arman solas según la clase de cada especie.

Para agregar un animal, lo más simple es sumarlo a un grupo de `lookalikes.ts`: así aparece como
pregunta y como alternativa de los animales parecidos. Si va en `animals.ts` y su género es nuevo,
hay que agregar el género a `taxonomy.ts`.

### Alternativas incorrectas

`quiz.ts` puntúa qué tan parecidos son dos animales (`similarity`): mismo grupo visual, familia,
orden, clase y género. Busca primero en el mismo grupo visual y en la región de la categoría, y
después se abre a regiones vecinas, al resto del mundo y a parientes más lejanos.

- **Fácil:** una alternativa parecida y las demás de la misma clase.
- **Normal:** al azar, favoreciendo a las más parecidas.
- **Difícil:** siempre las más parecidas.

En una categoría geográfica nunca aparece un nombre que delate otra región. Tampoco aparecen juntos
dos animales que harían ambigua la pregunta: cuando uno es alias del otro, o cuando uno es el otro
con un apellido (Cebra y Cebra de Grévy).

### Fotos

Las fotos salen de la [API de iNaturalist](https://api.inaturalist.org/v1/docs/), que es gratis y
no pide clave. Si una especie no tiene foto ahí, se usa el resumen de Wikipedia. Cada foto muestra
su autor y su licencia. El id de iNaturalist de cada especie se guarda en `localStorage` para no
buscarlo de nuevo.

En grupo, solo el host busca las fotos al sortear, y los demás reciben las direcciones: así todos
ven la misma foto. Si a alguna especie le falta foto, la partida queda más corta que lo pedido; con
menos de 5 rondas no se arma.
