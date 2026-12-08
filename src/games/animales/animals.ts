import type { IconName } from "./icons";
import { cueRegions, type Region } from "./cues";
import { lookalikeRegionCodes, lookalikes } from "./lookalikes";
import { taxonOf } from "./taxonomy";

export interface Animal {
  /** Nombre que se muestra como respuesta correcta. */
  name: string;
  /** Nombre científico: se usa para buscar la foto en iNaturalist. */
  scientific: string;
  /** Otros nombres del animal: evitan alternativas ambiguas (Chungungo y Nutria marina). */
  aliases?: string[];
}

export interface Category {
  id: string;
  name: string;
  /** Sección de la pantalla de inicio: por región o por tipo de animal. */
  group: "region" | "tipo";
  /** Ícono de la tarjeta (ver src/icons.ts). */
  icon: IconName;
  description: string;
  animals: Animal[];
}

const chile: Animal[] = [
  { name: "Huemul", scientific: "Hippocamelus bisulcus" },
  { name: "Pudú", scientific: "Pudu puda" },
  { name: "Puma", scientific: "Puma concolor", aliases: ["león de montaña", "leon americano"] },
  { name: "Zorro culpeo", scientific: "Lycalopex culpaeus", aliases: ["culpeo", "zorro colorado"] },
  { name: "Zorro chilla", scientific: "Lycalopex griseus", aliases: ["chilla", "zorro gris"] },
  { name: "Zorro de Darwin", scientific: "Lycalopex fulvipes", aliases: ["zorro chilote"] },
  { name: "Guanaco", scientific: "Lama guanicoe" },
  { name: "Vicuña", scientific: "Vicugna vicugna" },
  { name: "Cóndor andino", scientific: "Vultur gryphus", aliases: ["condor"] },
  { name: "Monito del monte", scientific: "Dromiciops gliroides", aliases: ["colocolo"] },
  { name: "Chinchilla", scientific: "Chinchilla lanigera", aliases: ["chinchilla de cola larga"] },
  { name: "Degú", scientific: "Octodon degus" },
  { name: "Vizcacha", scientific: "Lagidium viscacia", aliases: ["viscacha", "vizcacha de montaña"] },
  { name: "Güiña", scientific: "Leopardus guigna", aliases: ["kodkod", "gato guiña"] },
  { name: "Gato colocolo", scientific: "Leopardus colocola", aliases: ["colocolo", "gato de las pampas"] },
  { name: "Coipo", scientific: "Myocastor coypus", aliases: ["nutria", "quiyá"] },
  { name: "Huillín", scientific: "Lontra provocax", aliases: ["nutria de río", "huillin"] },
  { name: "Chungungo", scientific: "Lontra felina", aliases: ["nutria marina", "gato marino"] },
  { name: "Chingue", scientific: "Conepatus chinga", aliases: ["zorrillo"] },
  { name: "Quique", scientific: "Galictis cuja", aliases: ["hurón menor"] },
  { name: "Pingüino de Humboldt", scientific: "Spheniscus humboldti", aliases: ["pinguino"] },
  { name: "Pingüino de Magallanes", scientific: "Spheniscus magellanicus", aliases: ["pinguino magallanico"] },
  { name: "Flamenco chileno", scientific: "Phoenicopterus chilensis", aliases: ["flamenco"] },
  { name: "Ñandú", scientific: "Rhea pennata", aliases: ["suri", "choique", "ñandú de darwin"] },
  { name: "Lobo marino común", scientific: "Otaria flavescens", aliases: ["lobo marino", "león marino"] },
  { name: "Loica", scientific: "Leistes loyca", aliases: ["loica común"] },
  { name: "Chucao", scientific: "Scelorchilus rubecula" },
  { name: "Carpintero negro", scientific: "Campephilus magellanicus", aliases: ["carpintero magallánico", "carpintero"] },
  { name: "Queltehue", scientific: "Vanellus chilensis", aliases: ["tero", "treile"] },
  { name: "Picaflor de Arica", scientific: "Eulidia yarrellii", aliases: ["picaflor", "colibrí"] },
  { name: "Choroy", scientific: "Enicognathus leptorhynchus" },
  { name: "Tricahue", scientific: "Cyanoliseus patagonus", aliases: ["loro tricahue", "loro barranquero"] },
  { name: "Cisne de cuello negro", scientific: "Cygnus melancoryphus", aliases: ["cisne"] },
  { name: "Tiuque", scientific: "Milvago chimango", aliases: ["chimango"] },
  { name: "Concón", scientific: "Strix rufipes", aliases: ["cárabo bataraz", "lechuza"] },
  { name: "Ranita de Darwin", scientific: "Rhinoderma darwinii", aliases: ["rana de darwin"] },
];

const southAmerica: Animal[] = [
  { name: "Jaguar", scientific: "Panthera onca", aliases: ["yaguar", "otorongo"] },
  { name: "Capibara", scientific: "Hydrochoerus hydrochaeris", aliases: ["carpincho", "chigüiro"] },
  { name: "Oso hormiguero gigante", scientific: "Myrmecophaga tridactyla", aliases: ["oso hormiguero", "oso bandera"] },
  { name: "Perezoso de tres dedos", scientific: "Bradypus variegatus", aliases: ["perezoso"] },
  { name: "Tapir amazónico", scientific: "Tapirus terrestris", aliases: ["tapir", "danta", "anta"] },
  { name: "Armadillo de nueve bandas", scientific: "Dasypus novemcinctus", aliases: ["armadillo", "mulita", "tatú"] },
  { name: "Llama", scientific: "Lama glama" },
  { name: "Alpaca", scientific: "Vicugna pacos" },
  { name: "Guacamayo azul y amarillo", scientific: "Ara ararauna", aliases: ["guacamayo", "guacamaya", "papagayo"] },
  { name: "Tucán toco", scientific: "Ramphastos toco", aliases: ["tucán", "tucan grande"] },
  { name: "Oso de anteojos", scientific: "Tremarctos ornatus", aliases: ["oso andino", "ucumari"] },
  { name: "Delfín rosado", scientific: "Inia geoffrensis", aliases: ["boto", "delfín del amazonas", "bufeo"] },
  { name: "Anaconda verde", scientific: "Eunectes murinus", aliases: ["anaconda", "sucuri"] },
  { name: "Caimán de anteojos", scientific: "Caiman crocodilus", aliases: ["caimán", "babilla", "yacaré"] },
  { name: "Rana dardo", scientific: "Dendrobates tinctorius", aliases: ["rana venenosa", "rana flecha", "rana punta de flecha"] },
  { name: "Mono aullador", scientific: "Alouatta caraya", aliases: ["carayá", "aullador"] },
  { name: "Mono capuchino", scientific: "Sapajus apella", aliases: ["capuchino", "mono maicero"] },
  { name: "Tití pigmeo", scientific: "Cebuella pygmaea", aliases: ["mono pigmeo", "titi"] },
  { name: "Lobo de crin", scientific: "Chrysocyon brachyurus", aliases: ["aguará guazú", "aguara guazu", "lobo de crines"] },
  { name: "Coatí", scientific: "Nasua nasua", aliases: ["cuatí", "coati de cola anillada"] },
  { name: "Ocelote", scientific: "Leopardus pardalis", aliases: ["tigrillo", "gato onza"] },
  { name: "Hoatzín", scientific: "Opisthocomus hoazin", aliases: ["shansho", "pava hedionda"] },
  { name: "Piraña", scientific: "Pygocentrus nattereri", aliases: ["piraña de vientre rojo", "palometa"] },
  { name: "Nutria gigante", scientific: "Pteronura brasiliensis", aliases: ["lobo de río", "ariraña"] },
  { name: "Gallito de las rocas", scientific: "Rupicola peruvianus", aliases: ["tunqui", "gallito de roca"] },
  { name: "Tortuga gigante de Galápagos", scientific: "Chelonoidis niger", aliases: ["tortuga de galápagos", "tortuga gigante", "galápago"] },
  { name: "Iguana marina", scientific: "Amblyrhynchus cristatus" },
  { name: "Mara", scientific: "Dolichotis patagonum", aliases: ["liebre patagónica", "liebre criolla"] },
];

const africa: Animal[] = [
  { name: "León", scientific: "Panthera leo" },
  { name: "Elefante africano", scientific: "Loxodonta africana", aliases: ["elefante", "elefante de sabana"] },
  { name: "Jirafa", scientific: "Giraffa camelopardalis" },
  { name: "Cebra", scientific: "Equus quagga", aliases: ["cebra común", "cebra de llanura"] },
  { name: "Hipopótamo", scientific: "Hippopotamus amphibius" },
  { name: "Rinoceronte blanco", scientific: "Ceratotherium simum", aliases: ["rinoceronte"] },
  { name: "Guepardo", scientific: "Acinonyx jubatus", aliases: ["chita", "chitá"] },
  { name: "Leopardo", scientific: "Panthera pardus", aliases: ["pantera"] },
  { name: "Gorila", scientific: "Gorilla gorilla", aliases: ["gorila occidental"] },
  { name: "Chimpancé", scientific: "Pan troglodytes", aliases: ["chimpance", "mono"] },
  { name: "Suricata", scientific: "Suricata suricatta", aliases: ["suricato"] },
  { name: "Ñu", scientific: "Connochaetes taurinus", aliases: ["ñu azul"] },
  { name: "Hiena manchada", scientific: "Crocuta crocuta", aliases: ["hiena"] },
  { name: "Avestruz", scientific: "Struthio camelus" },
  { name: "Facóquero", scientific: "Phacochoerus africanus", aliases: ["jabalí verrugoso", "warthog"] },
  { name: "Búfalo africano", scientific: "Syncerus caffer", aliases: ["búfalo", "búfalo cafre"] },
  { name: "Licaón", scientific: "Lycaon pictus", aliases: ["perro salvaje africano", "lobo pintado"] },
  { name: "Lémur de cola anillada", scientific: "Lemur catta", aliases: ["lémur", "lemur"] },
  { name: "Okapi", scientific: "Okapia johnstoni" },
  { name: "Cocodrilo del Nilo", scientific: "Crocodylus niloticus", aliases: ["cocodrilo"] },
];

const asiaOceania: Animal[] = [
  { name: "Panda gigante", scientific: "Ailuropoda melanoleuca", aliases: ["panda", "oso panda"] },
  { name: "Tigre", scientific: "Panthera tigris", aliases: ["tigre de bengala"] },
  { name: "Orangután", scientific: "Pongo pygmaeus", aliases: ["orangutan de borneo"] },
  { name: "Elefante asiático", scientific: "Elephas maximus", aliases: ["elefante", "elefante indio"] },
  { name: "Panda rojo", scientific: "Ailurus fulgens", aliases: ["panda menor"] },
  { name: "Koala", scientific: "Phascolarctos cinereus" },
  { name: "Canguro rojo", scientific: "Osphranter rufus", aliases: ["canguro"] },
  { name: "Ornitorrinco", scientific: "Ornithorhynchus anatinus" },
  { name: "Wombat", scientific: "Vombatus ursinus", aliases: ["uombat", "wómbat"] },
  { name: "Demonio de Tasmania", scientific: "Sarcophilus harrisii", aliases: ["diablo de tasmania"] },
  { name: "Equidna", scientific: "Tachyglossus aculeatus" },
  { name: "Leopardo de las nieves", scientific: "Panthera uncia", aliases: ["irbis", "pantera de las nieves"] },
  { name: "Macaco japonés", scientific: "Macaca fuscata", aliases: ["macaco", "mono de las nieves"] },
  { name: "Camello bactriano", scientific: "Camelus bactrianus", aliases: ["camello"] },
  { name: "Dromedario", scientific: "Camelus dromedarius", aliases: ["camello arábigo"] },
  { name: "Dragón de Komodo", scientific: "Varanus komodoensis", aliases: ["varano de komodo"] },
];

const north: Animal[] = [
  { name: "Oso pardo", scientific: "Ursus arctos", aliases: ["oso", "oso grizzly", "grizzly"] },
  { name: "Oso polar", scientific: "Ursus maritimus", aliases: ["oso blanco"] },
  { name: "Lobo gris", scientific: "Canis lupus", aliases: ["lobo"] },
  { name: "Alce", scientific: "Alces alces" },
  { name: "Bisonte americano", scientific: "Bison bison", aliases: ["bisonte", "búfalo americano"] },
  { name: "Mapache", scientific: "Procyon lotor" },
  { name: "Zorro rojo", scientific: "Vulpes vulpes", aliases: ["zorro", "zorro común"] },
  { name: "Zorro ártico", scientific: "Vulpes lagopus", aliases: ["zorro polar", "zorro blanco"] },
  { name: "Castor", scientific: "Castor canadensis", aliases: ["castor americano"] },
  { name: "Reno", scientific: "Rangifer tarandus", aliases: ["caribú"] },
  { name: "Ciervo rojo", scientific: "Cervus elaphus", aliases: ["ciervo", "venado"] },
  { name: "Erizo europeo", scientific: "Erinaceus europaeus", aliases: ["erizo"] },
  { name: "Ardilla roja", scientific: "Sciurus vulgaris", aliases: ["ardilla"] },
  { name: "Lince ibérico", scientific: "Lynx pardinus", aliases: ["lince"] },
  { name: "Zorrillo rayado", scientific: "Mephitis mephitis", aliases: ["zorrillo", "mofeta", "mapurite"] },
  { name: "Tejón europeo", scientific: "Meles meles", aliases: ["tejón"] },
];

const ocean: Animal[] = [
  { name: "Ballena jorobada", scientific: "Megaptera novaeangliae", aliases: ["yubarta", "ballena"] },
  { name: "Ballena azul", scientific: "Balaenoptera musculus", aliases: ["ballena"] },
  { name: "Orca", scientific: "Orcinus orca", aliases: ["ballena asesina"] },
  { name: "Delfín nariz de botella", scientific: "Tursiops truncatus", aliases: ["delfín", "delfín mular", "tonina"] },
  { name: "Tiburón blanco", scientific: "Carcharodon carcharias", aliases: ["gran tiburón blanco", "tiburón"] },
  { name: "Tiburón ballena", scientific: "Rhincodon typus" },
  { name: "Pulpo común", scientific: "Octopus vulgaris", aliases: ["pulpo"] },
  { name: "Tortuga verde", scientific: "Chelonia mydas", aliases: ["tortuga marina", "tortuga"] },
  { name: "Pez payaso", scientific: "Amphiprion ocellaris", aliases: ["pez payaso ocelado", "nemo"] },
  { name: "Caballito de mar", scientific: "Hippocampus kuda", aliases: ["hipocampo"] },
  { name: "Manta gigante", scientific: "Mobula birostris", aliases: ["manta raya", "manta", "mantarraya"] },
  { name: "Estrella de mar", scientific: "Asterias rubens", aliases: ["estrella de mar común"] },
  { name: "Medusa luna", scientific: "Aurelia aurita", aliases: ["medusa", "aguaviva", "agua mala"] },
  { name: "Morsa", scientific: "Odobenus rosmarus" },
  { name: "Foca común", scientific: "Phoca vitulina", aliases: ["foca"] },
  { name: "Nutria marina", scientific: "Enhydra lutris", aliases: ["nutria", "nutria de mar"] },
  { name: "Manatí", scientific: "Trichechus manatus", aliases: ["manatí del caribe", "vaca marina"] },
  { name: "Pez espada", scientific: "Xiphias gladius", aliases: ["albacora"] },
  { name: "Narval", scientific: "Monodon monoceros" },
  { name: "Pez globo", scientific: "Arothron hispidus", aliases: ["botete", "tamboril"] },
];

const birds: Animal[] = [
  { name: "Águila calva", scientific: "Haliaeetus leucocephalus", aliases: ["águila", "pigargo americano", "aguila de cabeza blanca"] },
  { name: "Búho real", scientific: "Bubo bubo", aliases: ["búho"] },
  { name: "Lechuza común", scientific: "Tyto alba", aliases: ["lechuza", "lechuza blanca"] },
  { name: "Pingüino emperador", scientific: "Aptenodytes forsteri", aliases: ["pingüino"] },
  { name: "Flamenco común", scientific: "Phoenicopterus roseus", aliases: ["flamenco"] },
  { name: "Pavo real", scientific: "Pavo cristatus", aliases: ["pavorreal"] },
  { name: "Pelícano pardo", scientific: "Pelecanus occidentalis", aliases: ["pelícano", "alcatraz"] },
  { name: "Colibrí", scientific: "Archilochus colubris", aliases: ["picaflor", "colibrí garganta rubí"] },
  { name: "Kiwi", scientific: "Apteryx mantelli" },
  { name: "Cacatúa", scientific: "Cacatua galerita", aliases: ["cacatúa galerita", "cacatúa blanca"] },
  { name: "Petirrojo", scientific: "Erithacus rubecula", aliases: ["petirrojo europeo"] },
  { name: "Martín pescador", scientific: "Alcedo atthis", aliases: ["martín pescador común"] },
  { name: "Cigüeña blanca", scientific: "Ciconia ciconia", aliases: ["cigüeña"] },
  { name: "Grulla coronada", scientific: "Balearica regulorum", aliases: ["grulla"] },
  { name: "Frailecillo", scientific: "Fratercula arctica", aliases: ["frailecillo atlántico", "puffin"] },
  { name: "Halcón peregrino", scientific: "Falco peregrinus", aliases: ["halcón"] },
  { name: "Cisne blanco", scientific: "Cygnus olor", aliases: ["cisne", "cisne vulgar", "cisne mudo"] },
  { name: "Garza real", scientific: "Ardea cinerea", aliases: ["garza", "garza gris"] },
  { name: "Emú", scientific: "Dromaius novaehollandiae", aliases: ["emu"] },
  { name: "Cardenal norteño", scientific: "Cardinalis cardinalis", aliases: ["cardenal", "cardenal rojo"] },
];

const reptiles: Animal[] = [
  { name: "Camaleón velado", scientific: "Chamaeleo calyptratus", aliases: ["camaleón", "camaleón de yemen"] },
  { name: "Iguana verde", scientific: "Iguana iguana", aliases: ["iguana"] },
  { name: "Cobra real", scientific: "Ophiophagus hannah", aliases: ["cobra"] },
  { name: "Pitón reticulada", scientific: "Malayopython reticulatus", aliases: ["pitón"] },
  { name: "Gecko leopardo", scientific: "Eublepharis macularius", aliases: ["gecko", "geco"] },
  { name: "Ajolote", scientific: "Ambystoma mexicanum", aliases: ["axolotl", "axolote"] },
  { name: "Rana de ojos rojos", scientific: "Agalychnis callidryas", aliases: ["rana arborícola", "rana verde de ojos rojos"] },
  { name: "Sapo común", scientific: "Bufo bufo", aliases: ["sapo"] },
  { name: "Salamandra común", scientific: "Salamandra salamandra", aliases: ["salamandra"] },
  { name: "Cocodrilo marino", scientific: "Crocodylus porosus", aliases: ["cocodrilo", "cocodrilo de agua salada"] },
  { name: "Aligátor americano", scientific: "Alligator mississippiensis", aliases: ["aligátor", "caimán americano", "lagarto"] },
  { name: "Serpiente de cascabel", scientific: "Crotalus atrox", aliases: ["cascabel", "víbora de cascabel"] },
  { name: "Monstruo de Gila", scientific: "Heloderma suspectum", aliases: ["gila"] },
  { name: "Tuátara", scientific: "Sphenodon punctatus", aliases: ["tuatara"] },
  { name: "Tortuga mora", scientific: "Testudo graeca", aliases: ["tortuga", "tortuga de tierra"] },
  { name: "Dragón barbudo", scientific: "Pogona vitticeps", aliases: ["pogona"] },
];

const farm: Animal[] = [
  { name: "Vaca", scientific: "Bos taurus", aliases: ["toro", "buey", "ganado"] },
  { name: "Caballo", scientific: "Equus caballus", aliases: ["yegua", "potro"] },
  { name: "Oveja", scientific: "Ovis aries", aliases: ["carnero", "cordero"] },
  { name: "Cabra", scientific: "Capra hircus", aliases: ["chivo", "cabrito"] },
  { name: "Cerdo", scientific: "Sus scrofa domesticus", aliases: ["chancho", "puerco", "cochino", "marrano"] },
  { name: "Gallina", scientific: "Gallus gallus domesticus", aliases: ["gallo", "pollo"] },
  { name: "Pato", scientific: "Anas platyrhynchos domesticus", aliases: ["pato doméstico"] },
  { name: "Burro", scientific: "Equus asinus", aliases: ["asno", "borrico", "jumento"] },
  { name: "Conejo", scientific: "Oryctolagus cuniculus" },
  { name: "Perro", scientific: "Canis familiaris", aliases: ["perrito", "can"] },
  { name: "Gato", scientific: "Felis catus", aliases: ["gatito", "gato doméstico"] },
  { name: "Pavo", scientific: "Meleagris gallopavo", aliases: ["guajolote", "chompipe"] },
  { name: "Ganso", scientific: "Anser anser", aliases: ["oca", "ánsar"] },
  { name: "Cuy", scientific: "Cavia porcellus", aliases: ["cobaya", "cobayo", "conejillo de indias", "cuyo"] },
  { name: "Hámster", scientific: "Mesocricetus auratus", aliases: ["hamster", "hámster dorado"] },
];

/** Los animales de cada grupo visual del mar: van a la categoría Océanos aunque vengan de las especies parecidas. */
const MARINE_LOOKS = new Set([
  "cetaceo",
  "delfin",
  "pinnipedo",
  "tiburon",
  "raya",
  "cefalopodo",
  "medusa",
  "equinodermo",
  "pez-arrecife",
  "pez-globo",
  "caballito",
  "picudo",
  "tortuga-marina",
  "crustaceo",
]);

/**
 * Especies parecidas que no se preguntan: subespecies o variantes que en foto no se distinguen
 * de un animal del juego (Leopardo de Amur y Leopardo).
 */
const NOT_ASKED = new Set(
  [
    "Panthera pardus orientalis",
    "Panthera tigris sumatrae",
  ].map((s) => s.toLowerCase()),
);

function uniqueByScientific(animals: Animal[]): Animal[] {
  const seen = new Set<string>();
  return animals.filter((a) => {
    const key = a.scientific.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const handPicked = uniqueByScientific([...chile, ...southAmerica, ...africa, ...asiaOceania, ...north, ...ocean, ...birds, ...reptiles, ...farm]);
const handPickedSci = new Set(handPicked.map((a) => a.scientific.toLowerCase()));
const handPickedNames = new Set(handPicked.map((a) => a.name.toLowerCase()));

/** Especies parecidas que también se preguntan (todas menos las repetidas o indistinguibles). */
const extra = lookalikes.filter((a) => {
  const sci = a.scientific.toLowerCase();
  return !handPickedSci.has(sci) && !handPickedNames.has(a.name.toLowerCase()) && !NOT_ASKED.has(sci) && sci.split(" ").length === 2;
});

/** Especies parecidas de una región, sin las que tienen un nombre de otra región («Lince boreal» en Asia). */
function extraIn(code: string, region: Region): Animal[] {
  return extra.filter((a) => {
    const cue = cueRegions(a.name);
    return (lookalikeRegionCodes[a.scientific] ?? "").split(/\s+/).includes(code) && (!cue || cue.has(region));
  });
}

const everyAnimal = uniqueByScientific([...handPicked, ...extra]);

const classOf = (a: Animal): string => taxonOf(a.scientific)?.[0] ?? "";
const byClass = (...classes: string[]) => everyAnimal.filter((a) => classes.includes(classOf(a)));
const VERTEBRATES = ["Mammalia", "Aves", "Reptilia", "Amphibia", "Actinopterygii", "Chondrichthyes", "Sarcopterygii"];

export const categories: Category[] = [
  { id: "chile", group: "region", name: "Chile autóctono", icon: "map-pin", description: "Fauna nativa de Chile, de Arica a Magallanes", animals: uniqueByScientific([...chile, ...extraIn("cl", "chile")]) },
  { id: "sudamerica", group: "region", name: "Sudamérica", icon: "earth", description: "Amazonía, Andes, Pampa y Galápagos", animals: uniqueByScientific([...southAmerica, ...extraIn("sa", "sudamerica")]) },
  { id: "africa", group: "region", name: "África", icon: "sun", description: "Sabana, selva y Madagascar", animals: uniqueByScientific([...africa, ...extraIn("af", "africa")]) },
  { id: "asia-oceania", group: "region", name: "Asia y Oceanía", icon: "panda", description: "De los Himalayas a Australia", animals: uniqueByScientific([...asiaOceania, ...extraIn("as", "asia-oceania")]) },
  { id: "norte", group: "region", name: "Bosques y hielos del norte", icon: "tree", description: "Norteamérica, Europa y el Ártico", animals: uniqueByScientific([...north, ...extraIn("no", "norte")]) },
  {
    id: "oceano",
    group: "region",
    name: "Océanos",
    icon: "waves",
    description: "Ballenas, tiburones, peces de arrecife y más",
    animals: uniqueByScientific([...ocean, ...extra.filter((a) => MARINE_LOOKS.has(taxonOf(a.scientific)?.[3] ?? ""))]),
  },
  { id: "mamiferos", group: "tipo", name: "Mamíferos", icon: "paw", description: "Felinos, osos, monos, ciervos y más", animals: byClass("Mammalia") },
  { id: "aves", group: "tipo", name: "Aves", icon: "bird", description: "Rapaces, loros, pingüinos y pájaros", animals: byClass("Aves") },
  { id: "reptiles", group: "tipo", name: "Reptiles", icon: "turtle", description: "Lagartos, serpientes, tortugas y cocodrilos", animals: byClass("Reptilia") },
  { id: "anfibios", group: "tipo", name: "Anfibios", icon: "droplets", description: "Ranas, sapos y salamandras", animals: byClass("Amphibia") },
  { id: "peces", group: "tipo", name: "Peces", icon: "fish", description: "De arrecife, de río, tiburones y rayas", animals: byClass("Actinopterygii", "Chondrichthyes", "Sarcopterygii") },
  {
    id: "invertebrados",
    group: "tipo",
    name: "Insectos e invertebrados",
    icon: "bug",
    description: "Mariposas, escarabajos, arañas, pulpos y medusas",
    animals: everyAnimal.filter((a) => classOf(a) !== "" && !VERTEBRATES.includes(classOf(a))),
  },
  { id: "granja", group: "tipo", name: "Granja y mascotas", icon: "tractor", description: "Animales domésticos", animals: farm },
  { id: "todas", group: "tipo", name: "Todas las categorías", icon: "grid", description: "Una mezcla de todo", animals: everyAnimal },
];
