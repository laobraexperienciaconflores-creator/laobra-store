/**
 * Accesorios que se pueden sumar a cualquier ramo (chocolates y peluches).
 * Precios en soles (precio al cliente). Para cambiar un precio, agregar o quitar un accesorio, edita esta lista.
 * "aiDescription" es lo que ve la IA para dibujarlo en la vista previa (sin marcas ni texto).
 */
export const ACCESSORY_CATEGORIES = [
  { id: "chocolates", label: "Chocolates" },
  { id: "peluches", label: "Peluches" },
] as const;

export const ACCESSORIES = [
  // ── Chocolates ──
  {
    id: "ferrero-8",
    category: "chocolates",
    name: "Ferrero Rocher x8",
    detail: "Caja de 8 bombones",
    price: 40,
    icon: "🍫",
    aiDescription:
      "una caja transparente con 8 bombones esféricos envueltos en papel dorado, con avellana y chocolate, sin logos ni texto legibles",
  },
  {
    id: "ferrero-16",
    category: "chocolates",
    name: "Ferrero Rocher x16",
    detail: "Caja de 16 bombones",
    price: 70,
    icon: "🍫",
    aiDescription:
      "una caja transparente grande con 16 bombones esféricos envueltos en papel dorado, sin logos ni texto legibles",
  },
  // ── Peluches ──
  {
    id: "peluche-oso-cumple",
    category: "peluches",
    name: "Osito de cumpleaños",
    detail: "Con tortita y gorrito · 22 cm",
    price: 19,
    icon: "🎂",
    aiDescription:
      "un osito de peluche kawaii pequeño de unos 22 cm con gorrito de fiesta, sosteniendo una tortita de cumpleaños de tela, sentado",
  },
  {
    id: "peluche-capibara-cumple",
    category: "peluches",
    name: "Capibara Happy Birthday",
    detail: "Kawaii de cumpleaños · 22 cm",
    price: 25,
    icon: "🦫",
    aiDescription:
      "una capibara de peluche kawaii pequeña de unos 22 cm, color marrón claro, con gorrito de fiesta, sentada, sin texto legible",
  },
  {
    id: "peluche-oso-rosas-mini",
    category: "peluches",
    name: "Osito con rosas",
    detail: "Pelaje rizado, rosas en la mano · 25 cm",
    price: 29,
    icon: "🧸",
    aiDescription:
      "un osito de peluche pequeño de unos 25 cm, de pelaje rizado y suave, sosteniendo un ramito de rosas de tela en las manos, sentado",
  },
  {
    id: "peluche-oso-rosas",
    category: "peluches",
    name: "Oso con rosas",
    detail: "Pelaje rizado, rosas en la mano · 35 cm",
    price: 55,
    icon: "🧸",
    aiDescription:
      "un oso de peluche de unos 35 cm, de pelaje rizado y suave, sosteniendo un ramito de rosas de tela en las manos, sentado",
  },
  {
    id: "peluche-oso-corazones",
    category: "peluches",
    name: "Oso “Te amo”",
    detail: "Lazo y 4 corazones · 35 cm",
    price: 49,
    icon: "💝",
    aiDescription:
      "un oso de peluche de unos 35 cm con un gran lazo al cuello del que cuelgan cuatro corazones rojos de tela, sentado, sin texto legible",
  },
  {
    id: "peluche-oveja-tulipan",
    category: "peluches",
    name: "Ovejita con tulipán",
    detail: "Kawaii, súper suave · 40 cm",
    price: 59,
    icon: "🐑",
    aiDescription:
      "una ovejita de peluche kawaii color crema de unos 40 cm, muy esponjosa, con ojitos cerrados sonrientes, abrazando un tulipán rosado de tela, sentada",
  },
  {
    id: "peluche-capibara",
    category: "peluches",
    name: "Capibara con alitas",
    detail: "Kawaii con corazón · 40 cm",
    price: 49,
    icon: "🦫",
    aiDescription:
      "una capibara de peluche kawaii color marrón claro de unos 40 cm, con pequeñas alitas blancas en la espalda y un corazón rojo, sentada",
  },
  {
    id: "peluche-lucifer",
    category: "peluches",
    name: "Gato Lucifer",
    detail: "Gato regordete con disfraz · 40 cm",
    price: 79,
    icon: "🐈‍⬛",
    aiDescription:
      "un gato de peluche regordete de unos 40 cm, negro con pecho y patas blancas, cara redonda y expresión pícara, sentado",
  },
  {
    id: "peluche-oso-gigante",
    category: "peluches",
    name: "Oso gigante “Te amo”",
    detail: "Lazo y 4 corazones · 60 cm",
    price: 99,
    icon: "🧸",
    aiDescription:
      "un oso de peluche grande de unos 60 cm, casi tan alto como el banco, con un gran lazo al cuello y cuatro corazones rojos de tela, sentado, sin texto legible",
  },
  {
    id: "peluche-lotso",
    category: "peluches",
    name: "Peluche Lotso",
    detail: "Osito rosado con aroma a fresa · 30 cm",
    price: 55,
    icon: "🧸",
    aiDescription:
      "un osito de peluche rosado y suave de unos 30 cm, con hocico color lila y mirada tierna, sentado",
  },
  {
    id: "peluche-vaca",
    category: "peluches",
    name: "Vaquita que mueve las patas",
    detail: "Vaquita con movimiento · 25 cm",
    price: 60,
    icon: "🐄",
    aiDescription:
      "una vaquita de peluche blanca con manchas negras y hocico rosado de unos 25 cm, con patitas cortas",
  },
] as const;

export type AccessoryId = (typeof ACCESSORIES)[number]["id"];
export type Accessory = (typeof ACCESSORIES)[number];

/** Máximo de accesorios por ramo (para que la vista previa no se sature). */
export const MAX_ACCESSORIES = 3;

/** Foto del accesorio (public/accessories/<id>.jpg). Para cambiarla, reemplaza ese archivo. */
export function accessoryImage(accessory: { id: string }): string {
  return `/accessories/${accessory.id}.jpg`;
}

/** Prefijo de los ítems de accesorio en el carrito. */
export const ACCESSORY_CART_PREFIX = "accesorio-";

export function findAccessory(id: unknown): Accessory | undefined {
  return ACCESSORIES.find((a) => a.id === id);
}

/** Reconoce el accesorio de un ítem del carrito ("accesorio-<id>" o "accesorio-<id>-<marca>"). */
export function accessoryFromCartId(cartId: string): Accessory | undefined {
  if (!cartId.startsWith(ACCESSORY_CART_PREFIX)) return undefined;
  const rest = cartId.slice(ACCESSORY_CART_PREFIX.length);
  return ACCESSORIES.filter((a) => rest === a.id || rest.startsWith(`${a.id}-`)).sort(
    (a, b) => b.id.length - a.id.length
  )[0];
}
