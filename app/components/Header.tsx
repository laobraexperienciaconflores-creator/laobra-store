"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "../context/CartContext";
import { ACCOUNTS_VISIBLE, WHATSAPP_NUMBER } from "../lib/constants";
import { getCustomerName, useCustomer } from "../lib/useCustomer";

const COUPON_CODE = 'LAOBRA01';


const navLinks = [
  { href: "#inicio", label: "Inicio" },
  { href: "#catalogo", label: "Catálogo" },
  { href: "#personalizar", label: "Crea tu propio ramo" },
  /*{ href: "#nosotros", label: "Nosotros" },*/
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { totalCount, openCart, applyCoupon, appliedCoupon, isFirstDiscountUsed } = useCart();

  const { user, loading: userLoading } = useCustomer();
  const accountHref = user ? "/cuenta" : "/cuenta/ingresar";
  const accountLabel = user ? getCustomerName(user).split(" ")[0] || "Mi cuenta" : "Ingresar";
  const accountInitial = (getCustomerName(user).trim()[0] || "").toUpperCase();

  const isAlreadyClaimed = Boolean(appliedCoupon && appliedCoupon.code === COUPON_CODE);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 transition-all duration-300"
    >
      {/* ── Announcement bar de descuento ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.6rem',
          background: '#000000',
          color: '#F3E2CE',
          padding: '0.45rem 1rem',
          fontSize: '0.7rem',
          fontWeight: 500,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ color: '#B8924A', flexShrink: 0 }}>✦</span>

        {isFirstDiscountUsed ? (
          <span style={{ lineHeight: 1.4 }}>
            🌸 FLORES ARTESANALES DE AUTOR ·{' '}
            <span style={{ color: '#B8924A', fontWeight: 700 }}>ENVÍOS A TODO LIMA</span> · DELIVERY GRATIS POR COMPRAS DESDE S/ 250
          </span>
        ) : (
          <>
            <span style={{ lineHeight: 1.4 }}>
              {isAlreadyClaimed ? (
                <>
                  <span style={{ color: '#B8924A', fontWeight: 700 }}>15% OFF</span>{' '}
                  activo en tu carrito · Código{' '}
                  <span style={{ fontFamily: 'monospace', color: '#E8CEAD', letterSpacing: '0.2em' }}>
                    {COUPON_CODE}
                  </span>
                </>
              ) : (
                <>
                  🌸{' '}
                  <span style={{ color: '#B8924A', fontWeight: 700 }}>15% OFF</span>{' '}
                  en tu primer ramo · Código{' '}
                  <span style={{ fontFamily: 'monospace', color: '#E8CEAD', letterSpacing: '0.2em' }}>
                    {COUPON_CODE}
                  </span>
                </>
              )}
            </span>

            {isAlreadyClaimed ? (
              <span
                style={{
                  background: '#4A6B53',
                  color: '#fff',
                  borderRadius: '9999px',
                  padding: '0.15rem 0.65rem',
                  fontSize: '0.62rem',
                  letterSpacing: '0.12em',
                  flexShrink: 0,
                }}
              >
                ✓ Aplicado
              </span>
            ) : (
              <button
                type="button"
                onClick={() => applyCoupon(COUPON_CODE)}
                style={{
                  background: '#B8924A',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '9999px',
                  padding: '0.2rem 0.75rem',
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#9A7A3C')}
                onMouseLeave={e => (e.currentTarget.style.background = '#B8924A')}
              >
                Aplicar
              </button>
            )}
          </>
        )}

        <span style={{ color: '#B8924A', flexShrink: 0 }}>✦</span>
      </div>

      {/* ── Nav principal ── */}
      <div
        style={{
          background: isScrolled
            ? "rgba(255, 255, 255, 0.97)"
            : "rgba(243, 226, 206, 0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: isScrolled ? "1px solid #F3E2CE" : "1px solid rgba(0,0,0,0.06)",
          boxShadow: isScrolled ? "0 2px 20px rgba(0,0,0,0.05)" : "none",
          transition: "all 300ms",
        }}
      >
        <nav className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="#inicio"
            onClick={(e) => handleNavClick(e, "#inicio")}
            className="flex items-center group"
            aria-label="LA OBRA — Ir al inicio"
          >
            <span
              className="text-2xl tracking-[0.25em] font-light transition-opacity duration-300 group-hover:opacity-70"
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                color: "#000000",
                letterSpacing: "0.3em",
              }}
            >
              LA OBRA
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden md:flex items-center gap-10" role="navigation" aria-label="Navegación principal">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="text-sm tracking-widest uppercase transition-all duration-300 hover:opacity-60 relative group"
                  style={{
                    color: "#000000",
                    fontWeight: 400,
                    letterSpacing: "0.12em",
                  }}
                >
                  {link.label}
                  <span
                    className="absolute -bottom-1 left-0 w-0 h-px bg-current transition-all duration-300 group-hover:w-full"
                  />
                </a>
              </li>
            ))}
          </ul>

          {/* Right CTA Actions: Cart & WhatsApp */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Cuenta del cliente (ver ACCOUNTS_VISIBLE en lib/constants) */}
            {ACCOUNTS_VISIBLE && (
            <Link
              href={accountHref}
              className={`flex items-center gap-2 p-2.5 sm:px-3 sm:py-2 text-xs tracking-widest uppercase text-black hover:opacity-60 transition-opacity ${
                userLoading ? "opacity-0 pointer-events-none" : ""
              }`}
              aria-label={user ? "Mi cuenta" : "Ingresar o crear cuenta"}
            >
              {user ? (
                // Con sesión: círculo con la inicial y punto verde
                <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-black text-[11px] font-semibold text-white">
                  {accountInitial || <UserIcon />}
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#4A6B53]" />
                </span>
              ) : (
                <UserIcon />
              )}
              <span className="hidden lg:inline font-medium max-w-[9rem] truncate">{accountLabel}</span>
            </Link>
            )}

            {/* Cart Trigger Button */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-2 p-2.5 sm:px-4 sm:py-2 text-xs tracking-widest uppercase border border-black/20 hover:border-black transition-all duration-300 hover:bg-black hover:text-white group"
              style={{ color: "#000000" }}
              aria-label={`Ver carrito con ${totalCount} productos`}
            >
              <CartIcon />
              <span className="hidden sm:inline font-medium">Carrito</span>
              {totalCount > 0 && (
                <span className="flex items-center justify-center min-w-5 h-5 px-1.5 text-[10px] font-bold rounded-full bg-black text-white group-hover:bg-white group-hover:text-black transition-colors">
                  {totalCount}
                </span>
              )}
            </button>

            {/* WhatsApp CTA (Desktop) */}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hola%20LAOBRA%2C%20me%20gustar%C3%ADa%20hacer%20un%20pedido`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-2 px-5 py-2.5 text-xs tracking-widest uppercase transition-all duration-300 hover:opacity-85 active:scale-95"
              style={{
                background: "#000000",
                color: "#FFFFFF",
                letterSpacing: "0.12em",
                fontWeight: 400,
              }}
              aria-label="Contactar por WhatsApp"
            >
              <WhatsAppIcon />
              WhatsApp
            </a>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden flex flex-col gap-1.5 p-2 transition-all duration-300"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={menuOpen}
            >
              <span
                className="block w-6 h-0.5 transition-all duration-300 origin-center"
                style={{
                  background: "#000000",
                  transform: menuOpen ? "rotate(45deg) translate(3px, 3px)" : "none",
                }}
              />
              <span
                className="block w-6 h-0.5 transition-all duration-300"
                style={{
                  background: "#000000",
                  opacity: menuOpen ? 0 : 1,
                }}
              />
              <span
                className="block w-6 h-0.5 transition-all duration-300 origin-center"
                style={{
                  background: "#000000",
                  transform: menuOpen ? "rotate(-45deg) translate(3px, -3px)" : "none",
                }}
              />
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Menu Overlay */}
      <div
        className="md:hidden transition-all duration-500 overflow-hidden"
        style={{
          maxHeight: menuOpen ? "400px" : "0",
          background: "rgba(255,255,255,0.98)",
          backdropFilter: "blur(20px)",
        }}
      >
        <ul className="px-8 py-6 flex flex-col gap-5 border-t" style={{ borderColor: "#F3E2CE" }}>
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-base tracking-widest uppercase transition-opacity duration-300 hover:opacity-60 block"
                style={{ color: "#000000", fontWeight: 300, letterSpacing: "0.12em" }}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li className="pt-2 flex flex-col gap-3">
            {ACCOUNTS_VISIBLE && !userLoading && (
              <Link
                href={accountHref}
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center justify-between py-3 px-4 text-xs tracking-widest uppercase border border-[#E8CEAD] bg-[#FDF8F3] text-black"
              >
                <span className="flex items-center gap-2">
                  <UserIcon />
                  {user ? `Mi cuenta · ${accountLabel}` : "Ingresar o crear cuenta"}
                </span>
                {user && <span className="h-2 w-2 rounded-full bg-[#4A6B53]" aria-label="Sesión iniciada" />}
              </Link>
            )}
            <button
              onClick={() => {
                setMenuOpen(false);
                openCart();
              }}
              className="w-full flex items-center justify-between py-3 px-4 text-xs tracking-widest uppercase border border-black bg-white text-black"
            >
              <div className="flex items-center gap-2">
                <CartIcon />
                <span>Ver Carrito</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-black text-white text-[10px]">
                {totalCount}
              </span>
            </button>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hola%20LAOBRA%2C%20me%20gustar%C3%ADa%20hacer%20un%20pedido`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3 px-4 text-xs tracking-widest uppercase bg-black text-white"
              aria-label="Contactar por WhatsApp"
            >
              <WhatsAppIcon color="#FFFFFF" />
              WhatsApp Directo
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}

function UserIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function WhatsAppIcon({ color = "currentColor" }: { color?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill={color}
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
