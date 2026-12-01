"use client";

import { useSyncExternalStore } from "react";
import ProductCard from "./ProductCard";
import { PRODUCTS, isDecemberPromoActive, productPricing } from "../lib/products";

const noopSubscribe = () => () => {};
const isPromoActiveNow = () => isDecemberPromoActive(Date.now());

export default function Catalog() {
  // En el servidor se asume promo activa; en el navegador se revisa la fecha real.
  const promoActive = useSyncExternalStore(noopSubscribe, isPromoActiveNow, () => true);
  const catalogProducts = PRODUCTS.map((product) => {
    const { price, originalPrice, discount } = productPricing(product, promoActive);
    return discount ? { ...product, price, originalPrice, tag: `-${discount}%` } : product;
  });

  return (
    <section
      id="catalogo"
      className="py-24 px-6 lg:px-12"
      style={{ background: "#FFFFFF" }}
      aria-labelledby="catalog-title"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <div className="mb-16 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div>
            <p
              className="text-xs tracking-[0.35em] uppercase mb-3"
              style={{ color: "#6B6560", letterSpacing: "0.3em" }}
            >
              Selección curada
            </p>
            <h2
              id="catalog-title"
              className="text-4xl sm:text-5xl font-light leading-tight"
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                color: "#000000",
              }}
            >
              Arreglos
              <br />
              prediseñados
            </h2>
          </div>
          <p
            className="text-sm font-light max-w-xs leading-relaxed"
            style={{ color: "#6B6560" }}
          >
            Cada arreglo es preparado a mano el mismo día con flores frescas seleccionadas.
          </p>
        </div>

        {/* Thin horizontal rule */}
        <div
          className="mb-12 h-px w-full"
          style={{ background: "#F3E2CE" }}
          aria-hidden="true"
        />

        {/* Products Grid — 2 cols mobile, 2 cols tablet, 3 cols desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-14">
          {catalogProducts.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>

        {/* Footer note */}
        <div className="mt-16 text-center">
          <p className="text-sm font-light" style={{ color: "#6B6560" }}>
            ¿No encuentras lo que buscas?{" "}
            <a
              href="#personalizar"
              onClick={(e) => {
                e.preventDefault();
                document.querySelector("#personalizar")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="underline underline-offset-4 transition-opacity hover:opacity-50"
              style={{ color: "#000000" }}
            >
              Crea tu propio ramo
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
