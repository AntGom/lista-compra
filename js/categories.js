export const UNITS = [
  { value: "ud", label: "ud" },
  { value: "kg", label: "kg" },
  { value: "g", label: "g" },
  { value: "l", label: "l" },
  { value: "ml", label: "ml" },
  { value: "paquete", label: "paquete" },
];

export const CATEGORIES = [
  { id: "verduras", label: "Frutas y verduras", icon: "salad" },
  { id: "carnes", label: "Carnes y pescados", icon: "beef" },
  { id: "lacteos", label: "Lácteos y huevos", icon: "milk" },
  { id: "panaderia", label: "Panadería", icon: "croissant" },
  { id: "despensa", label: "Despensa", icon: "package" },
  { id: "congelados", label: "Congelados", icon: "snowflake" },
  { id: "bebidas", label: "Bebidas", icon: "cup-soda" },
  { id: "limpieza", label: "Limpieza", icon: "spray-can" },
  { id: "hogar", label: "Hogar e higiene", icon: "house" },
  { id: "otros", label: "Otros", icon: "box" },
];

export const CATEGORY_IDS = new Set(CATEGORIES.map((category) => category.id));

const CATEGORY_MAP = new Map(
  CATEGORIES.map((category) => [category.id, category])
);

export function getCategory(id) {
  return CATEGORY_MAP.get(id) ?? CATEGORY_MAP.get("otros");
}

// Palabras clave para asignar una categoría automáticamente al añadir un artículo.
// Se comparan sin tildes y sin distinguir mayúsculas/minúsculas.
// Las frases (con espacios) tienen prioridad sobre las palabras sueltas.
const KEYWORDS = {
  verduras: [
    "acelga", "acelgas", "aguacate", "aguacates", "ajo", "ajos", "albahaca",
    "albaricoque", "albaricoques", "alcachofa", "alcachofas", "apio",
    "arandano", "arandanos", "berenjena", "berenjenas", "berro", "berros",
    "boniato", "boniatos", "brocoli", "brotes", "calabacin",
    "calabacines", "calabaza", "calabazas", "canonigos", "caqui", "caquis",
    "cebolla", "cebollas", "cebolleta", "cebolletas", "cereza", "cerezas",
    "chalota", "chalotas", "champinon", "champinones", "chirivia",
    "chirivias", "chirimoya", "chirimoyas", "cilantro", "ciruela", "ciruelas",
    "clementina", "clementinas", "col", "coliflor", "coles", "endibia",
    "endibias", "eneldo", "escarola", "escarolas", "espinaca", "espinacas",
    "fresa", "fresas", "frambuesa", "frambuesas", "fruta", "frutas",
    "granada", "granadas", "guisante", "guisantes", "haba", "habas",
    "hierbabuena", "higo", "higos", "hortaliza", "hortalizas", "judia",
    "judias", "kiwi", "kiwis", "lechuga", "lechugas", "lima", "limas",
    "limon", "limones", "mandarina", "mandarinas", "mango", "mangos",
    "manzana", "manzanas", "melocoton", "melocotones", "melon", "melones",
    "menta", "mora", "moras", "nabo", "nabos", "naranja", "naranjas",
    "nectarina", "nectarinas", "papa", "papas", "papaya", "papayas",
    "paraguaya", "paraguayas", "pera", "peras", "perejil", "pepino",
    "pepinos", "pimiento", "pimientos", "pina", "pinas", "platano",
    "platanos", "pomelo", "pomelos", "puerro", "puerros", "rabano",
    "rabanos", "rabanito", "rabanitos", "remolacha", "remolachas", "rucula",
    "sandia", "sandias", "seta", "setas", "tomate", "tomates", "uva", "uvas",
    "verdura", "verduras", "vegetal", "vegetales", "zanahoria", "zanahorias",
    "coles de bruselas", "ensalada preparada", "hierbas frescas",
    "judia verde", "judias verdes", "brotes tiernos", "tomate cherry",
    "tomates cherry",
  ],
  carnes: [
    "alita", "alitas", "albondiga", "albondigas", "almeja", "almejas",
    "anchoa", "anchoas", "atun", "bacalao", "bacon", "berberecho",
    "berberechos", "bogavante", "boqueron", "boquerones", "bonito",
    "buey", "caballa", "calamar", "calamares", "cangrejo", "cangrejos",
    "carabinero", "carabineros", "carne", "carnes", "cecina", "centollo",
    "cerdo",
    "chipiron", "chipirones", "chorizo", "chorizos", "chuleta",
    "chuletas", "chuleton", "chuletones", "cigala", "cigalas", "codorniz",
    "conejo", "cordero", "costilla", "costillas", "costillar", "dorada",
    "emperador", "entrecot", "entrecots", "filete", "filetes", "foie",
    "fuet", "gamba", "gambas", "gambon", "gambones", "hamburguesa",
    "hamburguesas", "jamon", "jurel", "lacon", "langosta", "langostino",
    "langostinos", "lenguado", "lomo", "longaniza", "lubina", "marisco",
    "mariscos", "mejillon", "mejillones", "merluza", "morcilla",
    "mortadela", "muslo", "muslos", "navaja", "navajas", "necora",
    "necoras", "panceta", "pate", "pato", "pavo", "pechuga", "pechugas",
    "percebes", "pescado", "pescados", "pollo", "pulpo", "rape",
    "rodaballo", "salchicha", "salchichas", "salchichon", "salmon",
    "sardina", "sardinas", "sepia", "sobrasada", "solomillo", "surimi",
    "ternera", "trucha", "vieira", "vieiras", "alitas de pollo",
    "muslos de pollo", "pechuga de pavo", "pechuga de pollo",
    "carne picada", "lomo embuchado", "jamon cocido", "jamon serrano",
    "jamon iberico", "jamon york", "atun fresco", "salmon fresco",
    "pescado fresco", "marisco fresco", "pez espada", "cabeza de lomo",
    "lacon con grelos",
  ],
  lacteos: [
    "brie", "camembert", "cheddar", "clara", "claras", "cuajada",
    "cuajadas", "feta", "flan", "gouda", "griego", "huevo", "huevos",
    "kefir", "leche", "mantequilla", "margarina", "mascarpone",
    "mozzarella", "nata", "natilla", "natillas", "parmesano", "postre",
    "postres", "queso", "quesos", "requeson", "roquefort", "yema", "yemas",
    "yogur", "yogures", "yogurt", "nata liquida", "nata para montar",
    "nata para cocinar", "queso fresco", "queso curado",
    "queso semicurado", "queso rallado", "queso en lonchas",
    "queso crema", "yogur griego", "yogur natural", "arroz con leche",
  ],
  panaderia: [
    "bagel", "bagels", "baguette", "baguettes", "barra", "barras",
    "berlina", "berlinas", "biscote", "biscotes", "bizcocho", "bizcochos",
    "bollo", "bollos", "bretzel", "brioche", "brioches", "canutillo",
    "canutillos", "chapata", "chapatas", "colin", "colines", "cookie",
    "cookies", "croissant", "croissants", "donut", "donuts", "empanada",
    "empanadas", "empanadilla", "empanadillas", "ensaimada", "ensaimadas",
    "hogaza", "hogazas", "hojaldre", "magdalena", "magdalenas", "muffin",
    "muffins", "napolitana", "napolitanas", "pan", "panes", "palmera",
    "palmeras", "pastel", "pasteles", "pastelito", "pastelitos", "payes",
    "picos", "pretzel", "regana", "reganas", "rosca", "roscas", "roscon",
    "tarta", "tartas", "tostada", "tostadas", "trenza", "trenzas",
    "pan de hamburguesa", "pan de molde", "pan de perrito", "pan integral",
    "pan blanco", "pan rustico", "pan de centeno", "pan de espelta",
    "pan sin gluten", "pan tostado", "bollo suizo",
  ],
  despensa: [
    "aceite", "aceites", "aceituna", "aceitunas", "alcaparra", "alcaparras",
    "almendra", "almendras", "alubia", "alubias", "anacardo", "anacardos",
    "aperitivo", "aperitivos", "arroz", "avellana", "avellanas", "avena",
    "azafran", "azucar", "barrita", "barritas", "bicarbonato", "bombon",
    "bombones", "bulgur", "cacao", "cacahuete", "cacahuetes", "cafe",
    "caldo", "canela", "caramelo", "caramelos", "cereal", "cereales",
    "chia", "chicle", "chicles", "chip", "chips", "chocolate", "chuche",
    "chuches", "clavo", "comino", "conserva", "conservas", "cuscus",
    "curry", "curcuma", "datil", "datiles", "descafeinado", "edulcorante",
    "encurtido", "encurtidos", "esparrago", "esparragos", "especia",
    "especias", "fideo", "fideos", "galleta", "galletas", "garbanzo",
    "garbanzos", "gelatina", "gominola", "gominolas", "granola",
    "gusanito", "gusanitos", "harina", "hummus", "infusion", "infusiones",
    "jengibre", "laurel", "legumbre", "legumbres", "lenteja", "lentejas",
    "levadura", "linaza", "macarron", "macarrones", "maicena", "maiz",
    "alioli", "ketchup", "mayonesa", "mermelada", "miel", "mostaza", "muesli",
    "nuez", "nueces", "tabasco",
    "oregano", "orejones", "palmito", "palmitos", "palomita", "palomitas",
    "pasta", "pepinillo", "pepinillos", "pesto", "pimenton", "pimienta",
    "pipas", "pistacho", "pistachos", "polvoron", "polvorones", "pure",
    "quinoa", "regaliz", "romero", "sal", "salsa", "salsas", "sazonador",
    "sazonadores", "semola", "sesamo", "sirope", "sopa", "sopas", "stevia",
    "tallarin", "tallarines", "tapioca", "te", "tomillo", "tortita",
    "tortitas", "torron", "turron", "turrones", "vainilla", "vinagre",
    "aceite de oliva", "aceite de girasol", "ajo en polvo",
    "cebolla en polvo", "atun en lata", "atun de lata",
    "sardinas en lata", "caballa en lata", "mejillones en lata",
    "mejillones en escabeche", "calamares en su tinta", "tomate frito",
    "tomate triturado", "tomate pelado", "salsa de tomate", "salsa de soja",
    "salsa barbacoa", "salsa cesar", "salsa picante", "vinagre balsamico",
    "vinagre de manzana", "vinagre de vino", "pimiento asado",
    "pimientos asados", "pan rallado", "patatas fritas", "frutos secos",
    "fruto seco",
    "pipas de girasol", "pipas de calabaza", "cafe molido",
    "cafe en grano", "cafe en capsulas", "capsulas de cafe",
    "leche condensada", "leche evaporada", "pimienta negra",
    "pimenton dulce", "pimenton picante", "nuez moscada",
    "hierbas provenzales", "caldo de pollo", "caldo de verduras",
    "sopa de sobre", "pure de patatas", "judias blancas", "judias pintas",
    "guisantes secos", "soja texturizada", "cacao en polvo",
    "chocolate negro", "chocolate con leche", "chocolate blanco",
    "barrita energetica", "copos de avena", "crema de cacao",
    "crema de cacahuete", "crema de verduras", "ciruela pasa",
    "ciruelas pasas", "higo seco", "higos secos", "coco rallado",
    "corn flakes", "tortitas de maiz", "levadura quimica",
    "preparado para flan", "manzanilla", "poleo", "tila", "rooibos",
    "te verde", "cafe solo", "cafe cortado", "cafe con leche",
  ],
  congelados: [
    "congelado", "congelada", "congelados", "congeladas", "croqueta",
    "croquetas", "helado", "helados", "hielo", "nugget", "nuggets",
    "pizza", "pizzas", "polo", "polos", "tempura", "wok",
    "alitas de pollo congeladas", "brocoli congelado",
    "carne congelada", "comida congelada", "cubitos de hielo",
    "empanadillas congeladas", "espinacas congeladas", "fruta congelada",
    "gambas congeladas", "guisantes congelados", "hamburguesa congelada",
    "hamburguesas congeladas", "hojaldre congelado",
    "judias verdes congeladas", "langostinos congelados",
    "lasana congelada", "masa de hojaldre", "masa de pizza",
    "merluza congelada", "paella congelada", "palitos de pescado",
    "patatas congeladas", "patatas deluxe", "patatas fritas congeladas",
    "pescado congelado", "pizza congelada", "pollo congelado",
    "salteado de verduras", "san jacobo", "tarta helada",
    "varitas de merluza", "vegetales congelados", "verduras congeladas",
    "bayas congeladas",
  ],
  bebidas: [
    "agua", "aguas", "anis", "aquarius", "batido", "batidos", "bebida",
    "bebidas", "bitter", "brandy", "casera", "cava", "cerveza", "cervezas",
    "champan", "coctel", "cocteles", "cocacola", "cola", "colas", "conac",
    "cubata", "cubatas", "energetica", "energeticas", "fanta", "gaseosa",
    "gaseosas", "ginebra", "horchata", "isotonica", "isotonicas", "kombucha",
    "licor", "mosto", "nectar", "orujo", "pepsi", "refresco", "refrescos",
    "ron", "sidra", "smoothie", "smoothies", "sprite", "tequila", "tonica",
    "tonicas", "vermut", "vodka", "whisky", "vino", "vinos", "zumo", "zumos",
    "agua con gas", "agua de manantial", "agua mineral", "agua sin gas",
    "bebida de almendra", "bebida de almendras", "bebida de arroz",
    "bebida de avena", "bebida de avellana", "bebida de coco",
    "bebida de soja", "bebida energetica", "bebida isotonica",
    "bebida vegetal", "cerveza sin alcohol", "coca cola",
    "leche de almendra", "leche de almendras", "leche de avena",
    "leche de coco", "leche de soja", "red bull", "tinto de verano",
    "vino blanco", "vino de mesa", "vino rosado", "vino tinto",
    "zumo de manzana", "zumo de naranja", "zumo natural",
  ],
  limpieza: [
    "abrillantador", "abrillantadores", "ambientador", "ambientadores",
    "antical", "bayeta", "bayetas", "cloro", "desatascador",
    "descalcificador", "desengrasante", "desinfectante", "desinfectantes",
    "detergente", "detergentes", "esponja", "esponjas", "estropajo",
    "estropajos", "fregasuelos", "fregona", "fregonas", "friegasuelos",
    "gamuza", "insecticida", "insecticidas", "lavavajillas", "lejia",
    "limpiacristales", "limpiador", "limpiadores", "matamoscas", "nana",
    "nanas", "plumero", "plumeros", "quitagrasas", "quitamanchas",
    "suavizante", "suavizantes", "bolsa de basura", "bolsas de basura",
    "bolsas compostables", "capsulas de detergente", "cubo de basura",
    "detergente capsulas", "detergente en polvo", "detergente liquido",
    "guantes de limpieza", "jabon de fregar", "limpiador de acero",
    "limpiador de bano", "limpiador de vitroceramica", "limpiador multiusos",
    "pastillas lavavajillas", "productos de limpieza", "recambio fregona",
    "sal lavavajillas", "trampa ratones", "trampas ratones",
    "friegasuelos perfumado",
  ],
  hogar: [
    "acondicionador", "aftershave", "algodon", "aluminio", "aposito",
    "apositos", "bastoncillo", "bastoncillos", "bombilla", "bombillas",
    "bolsa", "bolsas", "cepillo", "cepillos", "cera", "cerilla",
    "cerillas", "champu", "champus", "cinta", "colonia", "colonias",
    "colutorio", "colutorios", "compresa", "compresas", "crema corporal",
    "crema de manos", "crema facial", "crema hidratante", "crema solar",
    "cubo", "cubos", "cuchilla", "cuchillas", "cuerda", "cuerdas",
    "dentifrico", "dentifricos", "desodorante", "desodorantes", "escoba",
    "escobas", "film", "jabon", "jabones", "lubricante", "mascarilla",
    "mascarillas", "mechero", "mecheros", "panal", "panales", "panuelo",
    "panuelos", "peine", "peines", "perfume", "perfumes", "percha",
    "perchas", "pila", "pilas", "pinza", "pinzas", "preservativo",
    "preservativos", "protector", "protectores", "recogedor",
    "recogedores", "repelente", "repelentes", "servilleta", "servilletas",
    "tampon", "tampones", "termometro", "termometros", "tijera", "tijeras",
    "tirita", "tiritas", "toallita", "toallitas", "vaselina", "venda",
    "vendas", "vela", "velas", "agua de colonia", "agua oxigenada",
    "arena para gato", "balsamo labial", "bolsas de congelacion",
    "bolsas hermeticas", "bolsas zip", "bombilla led", "cepillo de dientes",
    "champu anticaspa", "cinta adhesiva", "comida para gato",
    "comida para perro", "crema de afeitar", "crema solar infantil",
    "cuchillas de afeitar", "cuerda de tender", "discos desmaquilladores",
    "enjuague bucal", "espuma de afeitar", "gel de afeitar", "gel de bano",
    "gel hidroalcoholico", "gomas del pelo", "hilo dental",
    "jabon de manos", "leche limpiadora", "mascarilla capilar",
    "maquinilla de afeitar", "papel aluminio", "papel de cocina",
    "papel de cocina absorbente", "papel higienico", "papel vegetal",
    "panuelos de papel", "pasta de dientes", "pegamento",
    "pilas aa", "pilas aaa", "pienso", "pinzas de tender",
    "protectores diarios", "repelente de insectos", "rollo de cocina",
    "servilletas de papel", "suero fisiologico", "toallitas humedas",
    "toallitas desinfectantes", "papel film", "film transparente",
    "papel de regalo", "tabla de planchar",
  ],
};

function normalizeText(value) {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const PHRASE_RULES = [];
const TOKEN_RULES = new Map();

for (const category of CATEGORIES) {
  const keywords = KEYWORDS[category.id] ?? [];
  for (const keyword of keywords) {
    const normalizedKeyword = normalizeText(keyword);
    if (!normalizedKeyword) continue;

    if (normalizedKeyword.includes(" ")) {
      PHRASE_RULES.push([normalizedKeyword, category.id]);
    } else if (!TOKEN_RULES.has(normalizedKeyword)) {
      TOKEN_RULES.set(normalizedKeyword, category.id);
    }
  }
}

// Las frases más largas se comprueban primero:
// "patatas fritas congeladas" antes que "patatas fritas".
PHRASE_RULES.sort((a, b) => {
  const wordsDiff =
    b[0].split(" ").length - a[0].split(" ").length;
  return wordsDiff !== 0 ? wordsDiff : b[0].length - a[0].length;
});

function getWordCandidates(word) {
  const candidates = [word];
  if (word.endsWith("s")) candidates.push(word.slice(0, -1));
  if (word.endsWith("es")) candidates.push(word.slice(0, -2));
  if (word.endsWith("ces")) candidates.push(`${word.slice(0, -3)}z`);
  return candidates;
}

export function guessCategory(name) {
  const normalizedName = normalizeText(name);
  if (!normalizedName) return "otros";

  const paddedName = ` ${normalizedName} `;
  for (const [keyword, categoryId] of PHRASE_RULES) {
    if (paddedName.includes(` ${keyword} `)) {
      return categoryId;
    }
  }

  const words = normalizedName.split(" ").filter(Boolean);

  // Cualquier artículo "congelado/a" va a Congelados aunque la primera
  // palabra sea de otra categoría ("merluza congelada", "pollo congelado").
  if (
    words.some((word) =>
      ["congelado", "congelada", "congelados", "congeladas"].includes(word)
    )
  ) {
    return "congelados";
  }

  // Priorizamos la primera palabra reconocida: en "pizza de jamón" manda
  // "pizza" (Congelados) y no "jamón" (Carnes).
  for (const word of words) {
    for (const candidate of getWordCandidates(word)) {
      const categoryId = TOKEN_RULES.get(candidate);
      if (categoryId) return categoryId;
    }
  }

  return "otros";
}
