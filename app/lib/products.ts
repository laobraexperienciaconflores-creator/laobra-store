/**
 * Ramos prediseñados del catálogo y sus precios.
 * Esta lista la usan la tienda (para mostrar) y el servidor (para cobrar), así que
 * cambiar un precio aquí lo cambia en los dos lados.
 */
export const PRODUCTS = [
  {
    id: "lumbre",
    name: "LUMBRE | Bouquet de autor",
    price: 239,
    description: "Hay personas que lo iluminan todo. LUMBRE composición cálida y expresiva que combina rosas mandarina y durazno con flores verdes, diferentes texturas y una delicada caída floral dedicatoria personal.",
    imageUrl: "/products/lumbre.jpg",
    images: ["/products/lumbre.jpg", "/products/lumbre-model.jpg"],
    videoUrl: "/products/Lumbrevid.mp4",
    imageAlt: "LUMBRE | Bouquet de autor",
  },
  {
    id: "vela",
    name: "VELA | Bouquet romántico premium",
    price: 199,
    description: "Lo que sientes, en flores. VELA es una composición intensa y sofisticada que combina rosas rosadas, flores en tonos vino y elegantes calas oscuras. Incluye tarjeta para dedicatoria personalizada.",
    imageUrl: "/products/vela.jpg",
    images: ["/products/vela.jpg", "/products/vela-model.jpg"],
    videoUrl: "/products/Velavid.mp4",
    imageAlt: "VELA | Bouquet romántico premium",
  },
  {
    id: "carmesí",
    name: "CARMESÍ | Bouquet romántico",
    price: 189,
    description: "Sentimientos que florecen. CARMESÍ reúne flores en rojo vino profundo, rosas rosadas y delicados acentos florales en una composición abundante y romántica. Incluye dedicatoria personalizada.",
    imageUrl: "/products/carmesí.jpg",
    images: ["/products/carmesí.jpg", "/products/carmesi-model.jpg"],
    videoUrl: "/products/Carmesivid.mp4",
    imageAlt: "CARMESÍ | Bouquet romántico",
  },
  {
    id: "silencio",
    name: "SILENCIO | Bouquet de autor",
    price: 269,
    description: "Cuando las flores lo dicen todo. SILENCIO es una composición de presencia elegante y serena, creada con lirios blancos, calas y anturios en tonos marfil. Incluye tarjeta para dedicatoria personalizada.",
    imageUrl: "/products/silencio.jpg",
    images: ["/products/silencio.jpg", "/products/silencio-model.jpg"],
    videoUrl: "/products/Silenciovid.mp4",
    imageAlt: "SILENCIO | Bouquet de autor",
  },
  {
    id: "bruma",
    name: "BRUMA | Bouquet floral",
    price: 169,
    description: "Alegría que florece. BRUMA composición luminosa y delicada donde las gerberas coral y frambuesa se encuentran con rosas y detalles florales llenos de frescura. Incluye dedicatoria personalizada.",
    imageUrl: "/products/bruma.jpg",
    images: ["/products/bruma.jpg", "/products/bruma-model.jpg"],
    videoUrl: "/products/Brumavid.mp4",
    imageAlt: "BRUMA | Bouquet floral",
  },
  {
    id: "niebla",
    name: "NIEBLA | Bouquet artístico",
    price: 219,
    description: "La belleza de lo inesperado. NIEBLA es una composición floral de inspiración artística, con hortensias azules, iris violetas y delicadas flores en tonos lavanda. Incluye dedicatoria personalizada.",
    imageUrl: "/products/niebla.jpg",
    images: ["/products/niebla.jpg", "/products/niebla-model.jpg"],
    videoUrl: "/products/Nieblavid.mp4",
    imageAlt: "NIEBLA | Bouquet artístico",
  },
];

export type Product = (typeof PRODUCTS)[number];

/**
 * Precios de diciembre: precio de lista (se muestra tachado) y % de descuento.
 * Termina sola el 1 de enero (hora de Lima); luego vuelven los precios normales de PRODUCTS.
 */
export const DECEMBER_PROMO_END = Date.parse("2027-01-01T00:00:00-05:00");
export const DECEMBER_PROMO: Record<string, { price: number; discount: number }> = {
  "carmesí": { price: 149, discount: 30 },
  bruma: { price: 139, discount: 25 },
  niebla: { price: 189, discount: 30 },
  vela: { price: 199, discount: 30 },
  lumbre: { price: 229, discount: 35 },
  silencio: { price: 249, discount: 35 },
};

export function isDecemberPromoActive(now: number): boolean {
  return now < DECEMBER_PROMO_END;
}

/** Precio a cobrar de un ramo (con la promo si está activa) y, si hay descuento, el precio tachado. */
export function productPricing(
  product: Product,
  promoActive: boolean
): { price: number; originalPrice?: number; discount?: number } {
  const promo = promoActive ? DECEMBER_PROMO[product.id] : undefined;
  if (!promo) return { price: product.price };
  return {
    price: Math.round(promo.price * (100 - promo.discount)) / 100,
    originalPrice: promo.price,
    discount: promo.discount,
  };
}

export function findProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
