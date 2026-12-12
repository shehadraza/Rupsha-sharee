
"use client";

import { useState } from "react";
import {
  Search,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";

const links = [
  { label: "Home", href: "#home" },
  { label: "The Bridal Edit", href: "#bridal-collection" },
  { label: "Every Silk on Rail", href: "#every-silk-on-rail" },
  { label: "Feel the Drape", href: "#feel-the-drape" },
  { label: "Moods & Moments", href: "#by-the-loom" },
  { label: "Discover Silk", href: "#pick-a-silk" },
  { label: "Silk in Motion", href: "#silk-in-motion" },
  { label: "The House", href: "#the-house" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="rupsha-header">
      <nav className="rupsha-navbar" aria-label="Main navigation">

        <a href="#hero" className="rupsha-brand" onClick={closeMenu}>
          <span className="brand-symbol">R</span>
          <span className="brand-text">
            <span className="brand-name">RUPSHA</span>
            <span className="brand-tagline">WOVEN WITH HERITAGE</span>
          </span>
        </a>

        <div className="desktop-navigation">
          {links.map((link, index) => (
            <a
              key={link.label}
              href={link.href}
              className={`nav-link ${index === 0 ? "active" : ""}`}
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="nav-actions">
          <a
            href="#pick-a-silk"
            className="nav-icon"
            aria-label="Explore silk collections"
          >
            <Search size={17} strokeWidth={1.6} />
          </a>

          <a
            href="/cart"
            className="nav-cart-link"
            aria-label="Shopping cart"
          >
            <ShoppingBag size={17} strokeWidth={1.6} />
            <span>Cart</span>
          </a>

          <a
            href="/account"
            className="nav-icon"
            aria-label="Customer account"
          >
            <UserRound size={17} strokeWidth={1.6} />
          </a>

          <a href="#footer" className="store-button">
            Visit the House
            <ArrowUpRight size={13} />
          </a>

          <button
            type="button"
            className="mobile-menu-button"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        <div
          className={`mobile-navigation ${menuOpen ? "open" : ""}`}
          aria-hidden={!menuOpen}
        >
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={closeMenu}
              tabIndex={menuOpen ? 0 : -1}
            >
              {link.label}
            </a>
          ))}

          <a
            href="/cart"
            className="mobile-account-link"
            onClick={closeMenu}
            tabIndex={menuOpen ? 0 : -1}
          >
            <ShoppingBag size={16} />
            Shopping Cart
          </a>

          <a
            href="/account"
            className="mobile-account-link"
            onClick={closeMenu}
            tabIndex={menuOpen ? 0 : -1}
          >
            <UserRound size={16} />
            Customer Account
          </a>

          <a
            href="#footer"
            className="mobile-store-button"
            onClick={closeMenu}
            tabIndex={menuOpen ? 0 : -1}
          >
            Visit the House
            <ArrowUpRight size={15} />
          </a>
        </div>

      </nav>
    </header>
  );
}
