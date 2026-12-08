import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, ShieldCheck, Compass } from 'lucide-react';

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div className="top-notice">
        Non-Commercial Heritage Directory • Zero Middlemen, Zero Commissions, Direct Buyer-Artisan Connections
      </div>

      <header className="site-header">
        <div className="container nav-bar" style={{ position: 'relative' }}>
          <Link to="/" className="brand-mark" onClick={closeMenu}>
            <div className="brand-seal" aria-hidden="true">
              श
            </div>
            <div>
              <span className="brand-title">Traditional Craft Directory</span>
              <span className="brand-subtitle">Verified Indian Craft Clusters</span>
            </div>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
            <span>Menu</span>
          </button>

          <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
            <NavLink to="/" end className="nav-link" onClick={closeMenu}>
              Home
            </NavLink>
            <NavLink to="/artisans" className="nav-link" onClick={closeMenu}>
              Artisan Directory
            </NavLink>
            <NavLink to="/crafts" className="nav-link" onClick={closeMenu}>
              Crafts &amp; Heritage
            </NavLink>
            <NavLink to="/about" className="nav-link" onClick={closeMenu}>
              About &amp; Institutions
            </NavLink>
            <NavLink to="/register-artisan" className="nav-link nav-cta" onClick={closeMenu}>
              Register Workshop
            </NavLink>
            <NavLink to="/admin" className="nav-link" onClick={closeMenu}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <ShieldCheck size={15} /> Admin
              </span>
            </NavLink>
          </nav>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="grid-3">
            <div>
              <h4>Traditional Craft Directory</h4>
              <p style={{ fontSize: '0.9rem', color: '#cbd3de', margin: 0 }}>
                An open public-interest registry documenting GI-tagged Indian crafts and verified master artisans to
                enable ethical, direct connections between workshops, buyers, and researchers.
              </p>
            </div>
            <div>
              <h4>Explore Registry</h4>
              <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.9rem' }}>
                <Link to="/artisans">Verified Artisan Directory</Link>
                <Link to="/crafts">Crafts &amp; Regional Heritage</Link>
                <Link to="/register-artisan">Artisan Onboarding Form</Link>
                <Link to="/about">Institutional Support &amp; Ethics</Link>
              </div>
            </div>
            <div>
              <h4>Scope &amp; Direct Sourcing Charter</h4>
              <p style={{ fontSize: '0.88rem', color: '#cbd3de', margin: 0 }}>
                <Compass size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
                Phase 1 strictly facilitates verified discovery and direct workshop inquiries. Online payments,
                marketplace checkout, and logistics tracking are intentionally excluded.
              </p>
            </div>
          </div>

          <div className="footer-bottom">
            <span>Traditional Craft Directory • Preserving Living Indian Heritage</span>
            <span>Aligned with GI Registry &amp; Ministry of Textiles Craft Cluster Standards</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
