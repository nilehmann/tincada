/**
 * Datos para medir qué tan parecidos son dos animales, por género.
 * [clase, orden, familia, grupo visual]
 * El grupo visual junta animales que se confunden a simple vista aunque no sean parientes
 * (p. ej. coipo, castor, capibara y nutrias; o pingüinos y frailecillos).
 */
import { lookalikeTaxa } from "./lookalikes";

export type Taxon = readonly [cls: string, order: string, family: string, look: string];

const M = "Mammalia";
const A = "Aves";
const R = "Reptilia";
const AM = "Amphibia";
const F = "Actinopterygii";

export const taxonomy: Record<string, Taxon> = {
  // Felinos (grandes y pequeños)
  Acinonyx: [M, "Carnivora", "Felidae", "felino-grande"],
  Felis: [M, "Carnivora", "Felidae", "felino-pequeño"],
  Leopardus: [M, "Carnivora", "Felidae", "felino-pequeño"],
  Lynx: [M, "Carnivora", "Felidae", "felino-pequeño"],
  Panthera: [M, "Carnivora", "Felidae", "felino-grande"],
  Puma: [M, "Carnivora", "Felidae", "felino-grande"],
  // Cánidos y parecidos
  Canis: [M, "Carnivora", "Canidae", "canido"],
  Chrysocyon: [M, "Carnivora", "Canidae", "canido"],
  Lycalopex: [M, "Carnivora", "Canidae", "canido"],
  Lycaon: [M, "Carnivora", "Canidae", "canido"],
  Vulpes: [M, "Carnivora", "Canidae", "canido"],
  Crocuta: [M, "Carnivora", "Hyaenidae", "canido"],
  // Osos
  Ailuropoda: [M, "Carnivora", "Ursidae", "oso"],
  Tremarctos: [M, "Carnivora", "Ursidae", "oso"],
  Ursus: [M, "Carnivora", "Ursidae", "oso"],
  // Mapaches y parecidos
  Ailurus: [M, "Carnivora", "Ailuridae", "mapache"],
  Nasua: [M, "Carnivora", "Procyonidae", "mapache"],
  Procyon: [M, "Carnivora", "Procyonidae", "mapache"],
  // Carnívoros pequeños
  Conepatus: [M, "Carnivora", "Mephitidae", "carnivoro-pequeño"],
  Mephitis: [M, "Carnivora", "Mephitidae", "carnivoro-pequeño"],
  Galictis: [M, "Carnivora", "Mustelidae", "carnivoro-pequeño"],
  Meles: [M, "Carnivora", "Mustelidae", "carnivoro-pequeño"],
  Suricata: [M, "Carnivora", "Herpestidae", "carnivoro-pequeño"],
  // Semiacuáticos (nutrias, coipo, castor, capibara, ornitorrinco)
  Enhydra: [M, "Carnivora", "Mustelidae", "semiacuatico"],
  Lontra: [M, "Carnivora", "Mustelidae", "semiacuatico"],
  Pteronura: [M, "Carnivora", "Mustelidae", "semiacuatico"],
  Castor: [M, "Rodentia", "Castoridae", "semiacuatico"],
  Hydrochoerus: [M, "Rodentia", "Caviidae", "semiacuatico"],
  Myocastor: [M, "Rodentia", "Echimyidae", "semiacuatico"],
  Ornithorhynchus: [M, "Monotremata", "Ornithorhynchidae", "semiacuatico"],
  // Pinnípedos y manatí
  Odobenus: [M, "Carnivora", "Odobenidae", "pinnipedo"],
  Otaria: [M, "Carnivora", "Otariidae", "pinnipedo"],
  Phoca: [M, "Carnivora", "Phocidae", "pinnipedo"],
  Trichechus: [M, "Sirenia", "Trichechidae", "pinnipedo"],
  // Cetáceos
  Balaenoptera: [M, "Cetacea", "Balaenopteridae", "cetaceo"],
  Megaptera: [M, "Cetacea", "Balaenopteridae", "cetaceo"],
  Inia: [M, "Cetacea", "Iniidae", "cetaceo"],
  Monodon: [M, "Cetacea", "Monodontidae", "cetaceo"],
  Orcinus: [M, "Cetacea", "Delphinidae", "cetaceo"],
  Tursiops: [M, "Cetacea", "Delphinidae", "cetaceo"],
  // Ciervos
  Alces: [M, "Artiodactyla", "Cervidae", "ciervo"],
  Cervus: [M, "Artiodactyla", "Cervidae", "ciervo"],
  Hippocamelus: [M, "Artiodactyla", "Cervidae", "ciervo"],
  Pudu: [M, "Artiodactyla", "Cervidae", "ciervo"],
  Rangifer: [M, "Artiodactyla", "Cervidae", "ciervo"],
  // Camélidos
  Camelus: [M, "Artiodactyla", "Camelidae", "camelido"],
  Lama: [M, "Artiodactyla", "Camelidae", "camelido"],
  Vicugna: [M, "Artiodactyla", "Camelidae", "camelido"],
  // Bóvidos
  Bison: [M, "Artiodactyla", "Bovidae", "bovido"],
  Bos: [M, "Artiodactyla", "Bovidae", "bovido"],
  Capra: [M, "Artiodactyla", "Bovidae", "bovido"],
  Connochaetes: [M, "Artiodactyla", "Bovidae", "bovido"],
  Ovis: [M, "Artiodactyla", "Bovidae", "bovido"],
  Syncerus: [M, "Artiodactyla", "Bovidae", "bovido"],
  // Jirafas
  Giraffa: [M, "Artiodactyla", "Giraffidae", "jirafido"],
  Okapia: [M, "Artiodactyla", "Giraffidae", "jirafido"],
  // Cerdos y tapires
  Phacochoerus: [M, "Artiodactyla", "Suidae", "cerdo"],
  Sus: [M, "Artiodactyla", "Suidae", "cerdo"],
  Tapirus: [M, "Perissodactyla", "Tapiridae", "cerdo"],
  // Grandes herbívoros
  Ceratotherium: [M, "Perissodactyla", "Rhinocerotidae", "paquidermo"],
  Elephas: [M, "Proboscidea", "Elephantidae", "paquidermo"],
  Loxodonta: [M, "Proboscidea", "Elephantidae", "paquidermo"],
  Hippopotamus: [M, "Artiodactyla", "Hippopotamidae", "paquidermo"],
  Equus: [M, "Perissodactyla", "Equidae", "equido"],
  // Roedores y conejos
  Cavia: [M, "Rodentia", "Caviidae", "roedor"],
  Chinchilla: [M, "Rodentia", "Chinchillidae", "roedor"],
  Dolichotis: [M, "Rodentia", "Caviidae", "roedor"],
  Lagidium: [M, "Rodentia", "Chinchillidae", "roedor"],
  Mesocricetus: [M, "Rodentia", "Cricetidae", "roedor"],
  Octodon: [M, "Rodentia", "Octodontidae", "roedor"],
  Sciurus: [M, "Rodentia", "Sciuridae", "roedor"],
  Oryctolagus: [M, "Lagomorpha", "Leporidae", "roedor"],
  // Primates (simios y monos)
  Alouatta: [M, "Primates", "Atelidae", "primate"],
  Cebuella: [M, "Primates", "Callitrichidae", "primate"],
  Gorilla: [M, "Primates", "Hominidae", "simio"],
  Lemur: [M, "Primates", "Lemuridae", "primate"],
  Macaca: [M, "Primates", "Cercopithecidae", "primate"],
  Pan: [M, "Primates", "Hominidae", "simio"],
  Pongo: [M, "Primates", "Hominidae", "simio"],
  Sapajus: [M, "Primates", "Cebidae", "primate"],
  // Marsupiales
  Dromiciops: [M, "Microbiotheria", "Microbiotheriidae", "marsupial"],
  Osphranter: [M, "Diprotodontia", "Macropodidae", "marsupial"],
  Phascolarctos: [M, "Diprotodontia", "Phascolarctidae", "marsupial"],
  Sarcophilus: [M, "Dasyuromorphia", "Dasyuridae", "marsupial"],
  Vombatus: [M, "Diprotodontia", "Vombatidae", "marsupial"],
  // Xenartros y espinosos
  Bradypus: [M, "Pilosa", "Bradypodidae", "xenartro"],
  Dasypus: [M, "Cingulata", "Dasypodidae", "xenartro"],
  Myrmecophaga: [M, "Pilosa", "Myrmecophagidae", "xenartro"],
  Erinaceus: [M, "Eulipotyphla", "Erinaceidae", "espinoso"],
  Tachyglossus: [M, "Monotremata", "Tachyglossidae", "espinoso"],

  // Rapaces
  Falco: [A, "Falconiformes", "Falconidae", "rapaz"],
  Milvago: [A, "Falconiformes", "Falconidae", "rapaz"],
  Haliaeetus: [A, "Accipitriformes", "Accipitridae", "rapaz"],
  Vultur: [A, "Accipitriformes", "Cathartidae", "rapaz"],
  // Búhos y lechuzas
  Bubo: [A, "Strigiformes", "Strigidae", "buho"],
  Strix: [A, "Strigiformes", "Strigidae", "buho"],
  Tyto: [A, "Strigiformes", "Tytonidae", "buho"],
  // Pingüinos y frailecillo
  Aptenodytes: [A, "Sphenisciformes", "Spheniscidae", "pinguino"],
  Spheniscus: [A, "Sphenisciformes", "Spheniscidae", "pinguino"],
  Fratercula: [A, "Charadriiformes", "Alcidae", "pinguino"],
  // Corredoras
  Apteryx: [A, "Apterygiformes", "Apterygidae", "corredora"],
  Dromaius: [A, "Casuariiformes", "Casuariidae", "corredora"],
  Rhea: [A, "Rheiformes", "Rheidae", "corredora"],
  Struthio: [A, "Struthioniformes", "Struthionidae", "corredora"],
  // Loros
  Ara: [A, "Psittaciformes", "Psittacidae", "loro"],
  Cacatua: [A, "Psittaciformes", "Cacatuidae", "loro"],
  Cyanoliseus: [A, "Psittaciformes", "Psittacidae", "loro"],
  Enicognathus: [A, "Psittaciformes", "Psittacidae", "loro"],
  // Patos, gansos y cisnes
  Anas: [A, "Anseriformes", "Anatidae", "anatido"],
  Anser: [A, "Anseriformes", "Anatidae", "anatido"],
  Cygnus: [A, "Anseriformes", "Anatidae", "anatido"],
  // Aves acuáticas y zancudas
  Ardea: [A, "Pelecaniformes", "Ardeidae", "zancuda"],
  Pelecanus: [A, "Pelecaniformes", "Pelecanidae", "zancuda"],
  Balearica: [A, "Gruiformes", "Gruidae", "zancuda"],
  Ciconia: [A, "Ciconiiformes", "Ciconiidae", "zancuda"],
  Phoenicopterus: [A, "Phoenicopteriformes", "Phoenicopteridae", "zancuda"],
  Vanellus: [A, "Charadriiformes", "Charadriidae", "zancuda"],
  // Gallináceas
  Gallus: [A, "Galliformes", "Phasianidae", "gallinacea"],
  Meleagris: [A, "Galliformes", "Phasianidae", "gallinacea"],
  Pavo: [A, "Galliformes", "Phasianidae", "gallinacea"],
  Opisthocomus: [A, "Opisthocomiformes", "Opisthocomidae", "gallinacea"],
  // Colibríes
  Archilochus: [A, "Apodiformes", "Trochilidae", "colibri"],
  Eulidia: [A, "Apodiformes", "Trochilidae", "colibri"],
  // Pájaros
  Campephilus: [A, "Piciformes", "Picidae", "pajaro"],
  Cardinalis: [A, "Passeriformes", "Cardinalidae", "pajaro"],
  Erithacus: [A, "Passeriformes", "Muscicapidae", "pajaro"],
  Leistes: [A, "Passeriformes", "Icteridae", "pajaro"],
  Scelorchilus: [A, "Passeriformes", "Rhinocryptidae", "pajaro"],
  Rupicola: [A, "Passeriformes", "Cotingidae", "pajaro"],
  Alcedo: [A, "Coraciiformes", "Alcedinidae", "pajaro"],
  Ramphastos: [A, "Piciformes", "Ramphastidae", "pajaro"],

  // Lagartos
  Amblyrhynchus: [R, "Squamata", "Iguanidae", "lagarto"],
  Iguana: [R, "Squamata", "Iguanidae", "lagarto"],
  Chamaeleo: [R, "Squamata", "Chamaeleonidae", "lagarto"],
  Eublepharis: [R, "Squamata", "Eublepharidae", "lagarto"],
  Heloderma: [R, "Squamata", "Helodermatidae", "lagarto"],
  Pogona: [R, "Squamata", "Agamidae", "lagarto"],
  Varanus: [R, "Squamata", "Varanidae", "lagarto"],
  Sphenodon: [R, "Rhynchocephalia", "Sphenodontidae", "lagarto"],
  // Serpientes
  Crotalus: [R, "Squamata", "Viperidae", "serpiente"],
  Eunectes: [R, "Squamata", "Boidae", "serpiente"],
  Malayopython: [R, "Squamata", "Pythonidae", "serpiente"],
  Ophiophagus: [R, "Squamata", "Elapidae", "serpiente"],
  // Tortugas
  Chelonia: [R, "Testudines", "Cheloniidae", "tortuga"],
  Chelonoidis: [R, "Testudines", "Testudinidae", "tortuga"],
  Testudo: [R, "Testudines", "Testudinidae", "tortuga"],
  // Cocodrilos
  Alligator: [R, "Crocodylia", "Alligatoridae", "cocodrilo"],
  Caiman: [R, "Crocodylia", "Alligatoridae", "cocodrilo"],
  Crocodylus: [R, "Crocodylia", "Crocodylidae", "cocodrilo"],
  // Ranas y sapos
  Agalychnis: [AM, "Anura", "Phyllomedusidae", "rana"],
  Bufo: [AM, "Anura", "Bufonidae", "rana"],
  Dendrobates: [AM, "Anura", "Dendrobatidae", "rana"],
  Rhinoderma: [AM, "Anura", "Rhinodermatidae", "rana"],
  // Salamandras
  Ambystoma: [AM, "Caudata", "Ambystomatidae", "salamandra"],
  Salamandra: [AM, "Caudata", "Salamandridae", "salamandra"],

  // Peces
  Amphiprion: [F, "Perciformes", "Pomacentridae", "pez-arrecife"],
  Arothron: [F, "Tetraodontiformes", "Tetraodontidae", "pez-globo"],
  Hippocampus: [F, "Syngnathiformes", "Syngnathidae", "caballito"],
  Pygocentrus: [F, "Characiformes", "Serrasalmidae", "pez-rio"],
  Xiphias: [F, "Istiophoriformes", "Xiphiidae", "picudo"],
  // Tiburones y rayas
  Carcharodon: ["Chondrichthyes", "Lamniformes", "Lamnidae", "tiburon"],
  Mobula: ["Chondrichthyes", "Myliobatiformes", "Mobulidae", "raya"],
  Rhincodon: ["Chondrichthyes", "Orectolobiformes", "Rhincodontidae", "tiburon"],
  // Invertebrados marinos
  Asterias: ["Asteroidea", "Forcipulatida", "Asteriidae", "equinodermo"],
  Aurelia: ["Scyphozoa", "Semaeostomeae", "Ulmaridae", "medusa"],
  Octopus: ["Cephalopoda", "Octopoda", "Octopodidae", "cefalopodo"],
};

/**
 * Grupos visuales más finos, por género o por nombre científico completo.
 * Separan animales que comparten orden o familia pero se distinguen a simple vista
 * (un tucán no se confunde con un chincol, ni un koala con un canguro).
 */
const LOOK_OVERRIDES: Record<string, string> = {
  // Aves
  Ramphastos: "tucan",
  Pteroglossus: "tucan",
  Bucorvus: "tucan",
  Campephilus: "carpintero",
  Colaptes: "carpintero",
  Veniliornis: "carpintero",
  Dendrocopos: "carpintero",
  Alcedo: "martin",
  Megaceryle: "martin",
  Dacelo: "martin",
  Merops: "martin",
  Coracias: "martin",
  Phoenicopterus: "flamenco",
  Phoenicoparrus: "flamenco",
  Platalea: "flamenco",
  Pelecanus: "pelicano",
  Sula: "pelicano",
  Leucocarbo: "pelicano",
  Nannopterum: "pelicano",
  Fregata: "pelicano",
  Vanellus: "playera",
  Himantopus: "playera",
  Haematopus: "playera",
  Charadrius: "playera",
  Numenius: "playera",
  // Marsupiales y xenartros
  Osphranter: "canguro",
  Notamacropus: "canguro",
  Macropus: "canguro",
  Setonix: "canguro",
  Dendrolagus: "canguro",
  Phascolarctos: "koala",
  Vombatus: "koala",
  Lasiorhinus: "koala",
  Spilocuscus: "koala",
  Trichosurus: "koala",
  Bradypus: "perezoso",
  Choloepus: "perezoso",
  Myrmecophaga: "hormiguero",
  Tamandua: "hormiguero",
  Cyclopes: "hormiguero",
  Orycteropus: "hormiguero",
  // Carnívoros pequeños
  Conepatus: "zorrillo",
  Mephitis: "zorrillo",
  Spilogale: "zorrillo",
  Suricata: "mangosta",
  Herpestes: "mangosta",
  Mungos: "mangosta",
  Urva: "mangosta",
  Genetta: "mangosta",
  // Cetáceos: delfines (el resto son ballenas)
  Tursiops: "delfin",
  Orcinus: "delfin",
  Inia: "delfin",
  Monodon: "delfin",
  Cephalorhynchus: "delfin",
  Lagenorhynchus: "delfin",
  Phocoena: "delfin",
  Sotalia: "delfin",
  Delphinus: "delfin",
  Globicephala: "delfin",
  Delphinapterus: "delfin",
  Platanista: "delfin",
  // Bóvidos: cabras y ovejas, antílopes (el resto es ganado)
  Capra: "cabra",
  Ovis: "cabra",
  Rupicapra: "cabra",
  Oreamnos: "cabra",
  Budorcas: "cabra",
  Connochaetes: "antilope",
  Aepyceros: "antilope",
  Eudorcas: "antilope",
  Nanger: "antilope",
  Antidorcas: "antilope",
  Oryx: "antilope",
  Hippotragus: "antilope",
  Damaliscus: "antilope",
  "Tragelaphus strepsiceros": "antilope",
  "Tragelaphus oryx": "antilope",
  // Elefantes (rinocerontes e hipopótamos siguen juntos)
  Loxodonta: "elefante",
  Elephas: "elefante",
  // Reptiles
  Chamaeleo: "camaleon",
  Furcifer: "camaleon",
  Trioceros: "camaleon",
  Brookesia: "camaleon",
  Eublepharis: "gecko",
  Gekko: "gecko",
  Phelsuma: "gecko",
  Uroplatus: "gecko",
  Tarentola: "gecko",
  Chelonia: "tortuga-marina",
  Dermochelys: "tortuga-marina",
  Eretmochelys: "tortuga-marina",
  Caretta: "tortuga-marina",
  Lepidochelys: "tortuga-marina",
};

/** Grupo más amplio de cada grupo visual fino: el siguiente mejor reemplazo cuando no alcanzan. */
const LOOK_PARENT: Record<string, string> = {
  "felino-grande": "felino",
  "felino-pequeño": "felino",
  simio: "primate",
  elefante: "paquidermo",
  ganado: "bovido",
  antilope: "bovido",
  cabra: "bovido",
  jirafido: "bovido",
  delfin: "cetaceo",
  canguro: "marsupial",
  koala: "marsupial",
  perezoso: "xenartro",
  hormiguero: "xenartro",
  zorrillo: "carnivoro-pequeño",
  mangosta: "carnivoro-pequeño",
  tucan: "pajaro",
  carpintero: "pajaro",
  martin: "pajaro",
  colibri: "pajaro",
  flamenco: "zancuda",
  pelicano: "zancuda",
  playera: "zancuda",
  camaleon: "lagarto",
  gecko: "lagarto",
  "tortuga-marina": "tortuga",
  "pez-arrecife": "pez",
  "pez-globo": "pez",
  "pez-rio": "pez",
  caballito: "pez",
  picudo: "pez",
  raya: "tiburon",
  cefalopodo: "invertebrado",
  medusa: "invertebrado",
  equinodermo: "invertebrado",
  crustaceo: "invertebrado",
  caracol: "invertebrado",
  mariposa: "insecto",
  escarabajo: "insecto",
  abeja: "insecto",
  libelula: "insecto",
  mantis: "insecto",
  arana: "insecto",
};

export function lookParent(look: string): string {
  return LOOK_PARENT[look] ?? look;
}

export function taxonOf(scientific: string): Taxon | undefined {
  const genus = scientific.split(" ")[0] ?? "";
  const base = lookalikeTaxa[scientific] ?? taxonomy[genus];
  if (!base) return undefined;
  const look = LOOK_OVERRIDES[scientific] ?? LOOK_OVERRIDES[genus] ?? (base[3] === "bovido" ? "ganado" : base[3]);
  return [base[0], base[1], base[2], look];
}
