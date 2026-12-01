/**
 * Precios oficiales de cada ítem del carrito. El servidor los usa para cobrar,
 * sin confiar en el precio que manda el navegador.
 */
import { accessoryFromCartId } from "./accessories";
import { BOUQUET_CONFIGS, type BouquetCategory, type BouquetSize } from "./bouquet";
import { calculateDeliveryCost } from "./delivery";
import { findProduct, isDecemberPromoActive, productPricing } from "./products";

const MAX_QUANTITY = 20;
const CUSTOM_ID = /^custom-([a-z]+)-([A-Z]+)-(\d+)-\d+$/;

const roundCents = (value: number) => Math.round(value * 100) / 100;

/** Precio unitario de un ítem del carrito según su id, o null si no existe. */
export function unitPriceFor(id: string, now: number): number | null {
  const product = findProduct(id);
  if (product) return productPricing(product, isDecemberPromoActive(now)).price;

  const accessory = accessoryFromCartId(id);
  if (accessory) return accessory.price;

  // Ramo personalizado: el cliente elige su presupuesto dentro del rango de la talla
  const custom = id.match(CUSTOM_ID);
  if (custom) {
    const sizeConfig =
      BOUQUET_CONFIGS[custom[1] as BouquetCategory]?.sizes[custom[2] as BouquetSize];
    const price = Number(custom[3]);
    if (sizeConfig && price >= sizeConfig.minPrice && price <= sizeConfig.maxPrice) return price;
  }

  return null;
}

export type QuotedLine = { id: string; unitPrice: number; quantity: number };

export type OrderQuote =
  | { ok: true; lines: QuotedLine[]; subtotal: number; deliveryCost: number; total: number }
  | { ok: false; error: string };

/** Recalcula el pedido completo (precios, envío y total) con los precios oficiales. */
export function quoteOrder(
  items: { id?: unknown; quantity?: unknown }[],
  district: string | undefined,
  now: number
): OrderQuote {
  const lines: QuotedLine[] = [];
  for (const item of items) {
    const id = typeof item.id === "string" ? item.id : "";
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return { ok: false, error: "La cantidad de un producto no es válida." };
    }
    const unitPrice = unitPriceFor(id, now);
    if (unitPrice === null) {
      return {
        ok: false,
        error: "Uno de los productos de tu carrito ya no está disponible. Quítalo e inténtalo de nuevo.",
      };
    }
    lines.push({ id, unitPrice, quantity });
  }

  const subtotal = roundCents(lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0));
  const { deliveryCost } = calculateDeliveryCost(subtotal, district);
  return { ok: true, lines, subtotal, deliveryCost, total: roundCents(subtotal + deliveryCost) };
}
