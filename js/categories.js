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
const KEYWORDS = {
  verduras: [
    "tomate", "tomates", "patata", "patatas", "papa", "papas", "cebolla",
    "cebollas", "ajo", "ajos", "lechuga", "manzana", "manzanas", "platano",
    "platanos", "banana", "bananas", "naranja", "naranjas", "pera", "peras",
    "zanahoria", "zanahorias", "pimiento", "pimientos", "calabacin",
    "calabacines", "pepino", "pepinos", "fruta", "frutas", "verdura",
    "verduras", "ensalada", "limon", "limones", "aguacate", "aguacates",
    "champinon", "champinones", "brocoli", "coliflor", "espinaca",
    "espinacas", "acelga", "acelgas", "uva", "uvas", "fresa", "fresas",
    "melon", "sandia", "kiwi", "mango", "pina", "ciruela", "cereza", "higo",
    "granada", "apio", "puerro", "berenjena", "berenjenas", "calabaza",
  ],
  carnes: [
    "carne", "carnes", "pollo", "pavo", "ternera", "cerdo", "cordero",
    "jamon", "chorizo", "salchicha", "salchichas", "salchichon",
    "hamburguesa", "hamburguesas", "filete", "filetes", "pescado",
    "pescados", "salmon", "merluza", "bacalao", "atun", "gamba", "gambas",
    "marisco", "mariscos", "lomo", "costilla", "costillas", "morcilla",
    "bacon", "panceta", "conejo", "chuleta", "chuletas",
  ],
  lacteos: [
    "leche", "yogur", "yogures", "queso", "quesos", "mantequilla", "nata",
    "huevo", "huevos", "kefir", "requeson", "cuajada", "postre", "postres",
  ],
  panaderia: [
    "pan", "panes", "baguette", "baguettes", "barra", "barras", "bollo",
    "bollos", "croissant", "croissants", "magdalena", "magdalenas",
    "tostada", "tostadas", "hogaza", "chapata", "ensaimada", "pastel",
  ],
  despensa: [
    "arroz", "pasta", "macarron", "macarrones", "espagueti", "espaguetis",
    "fideo", "fideos", "harina", "azucar", "sal", "aceite", "vinagre",
    "conserva", "conservas", "lata", "latas", "lenteja", "lentejas",
    "garbanzo", "garbanzos", "alubia", "alubias", "legumbre", "legumbres",
    "cafe", "te", "infusion", "cereales", "galleta", "galletas", "chocolate",
    "mermelada", "miel", "especia", "especias", "pimienta", "sopa", "caldo",
    "levadura", "mayonesa", "ketchup", "mostaza", "salsa", "aceituna",
    "aceitunas", "nuez", "nueces", "almendra", "almendras", "pipas",
    "tomate frito", "pan rallado", "frutos secos", "fruto seco",
  ],
  congelados: [
    "congelado", "congelados", "pizza", "pizzas", "helado", "helados",
    "croqueta", "croquetas", "hielo", "nugget", "nuggets", "san jacobo",
    "varitas", "patatas fritas",
  ],
  bebidas: [
    "agua", "zumo", "zumos", "refresco", "refrescos", "coca cola",
    "cocacola", "cerveza", "cervezas", "vino", "bebida", "bebidas",
    "batido", "batidos", "tonica", "isotonica", "gaseosa", "licor",
    "sidra", "cava", "infusion",
  ],
  limpieza: [
    "detergente", "lavavajillas", "suavizante", "lejia", "limpiador",
    "fregasuelos", "bayeta", "bayetas", "estropajo", "estropajos",
    "fregona", "limpiacristales", "desatascador", "ambientador",
    "insecticida", "cloro", "bolsas de basura", "bolsa de basura",
  ],
  hogar: [
    "papel higienico", "panuelo", "panuelos", "servilleta", "servilletas",
    "film", "papel aluminio", "aluminio", "bolsa", "bolsas", "esponja",
    "pilas", "bombilla", "bombillas", "cepillo", "cepillo de dientes",
    "jabon", "champu", "gel", "desodorante", "compresa", "compresas",
    "tampones", "panal", "panales", "toallitas", "algodon", "cinta",
    "pegamento", "vela", "velas", "cerillas", "mechero",
    "pasta de dientes", "pasta dentifrica", "dentifrico",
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
const TOKEN_RULES = [];

for (const category of CATEGORIES) {
  const keywords = KEYWORDS[category.id] ?? [];
  for (const keyword of keywords) {
    const normalizedKeyword = normalizeText(keyword);
    if (!normalizedKeyword) continue;
    if (normalizedKeyword.includes(" ")) {
      PHRASE_RULES.push([normalizedKeyword, category.id]);
    } else {
      TOKEN_RULES.push([normalizedKeyword, category.id]);
    }
  }
}

function matchesKeyword(normalizedName, words, keyword, isPhrase) {
  if (isPhrase) {
    return ` ${normalizedName} `.includes(` ${keyword} `);
  }
  return words.some(
    (word) =>
      word === keyword ||
      word === `${keyword}s` ||
      word === `${keyword}es`
  );
}

export function guessCategory(name) {
  const normalizedName = normalizeText(name);
  if (!normalizedName) return "otros";
  const words = normalizedName.split(" ").filter(Boolean);

  // Primero frases completas (ej. "tomate frito" o "pan rallado") para que
  // tengan prioridad sobre palabras genéricas como "tomate" o "pan".
  for (const [keyword, categoryId] of PHRASE_RULES) {
    if (matchesKeyword(normalizedName, words, keyword, true)) {
      return categoryId;
    }
  }

  for (const [keyword, categoryId] of TOKEN_RULES) {
    if (matchesKeyword(normalizedName, words, keyword, false)) {
      return categoryId;
    }
  }

  return "otros";
}
