"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  Compass,
  Home,
  Layers3,
  Menu,
  Move3D,
  Play,
  Sparkles,
} from "lucide-react";

const BuildingScene = dynamic(() => import("./components/BuildingScene"), {
  ssr: false,
  loading: () => <div className="scene-loading"><span className="loader-dot" /> Preparing the 3D residence…</div>,
});

const floors = Array.from({ length: 12 }, (_, index) => 12 - index);

export default function HomePage() {
  const [activeFloor, setActiveFloor] = useState(8);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="site-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Aurelia Residences home">
          <span className="brand-mark"><Building2 size={19} strokeWidth={1.7} /></span>
          <span className="brand-copy">
            <strong>AURELIA</strong>
            <small>RESIDENCES <i>—</i> HYDERABAD</small>
          </span>
        </a>

        <button
          className="mobile-menu"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Menu size={21} />
        </button>

        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`}>
          <a href="#residences" onClick={() => setMenuOpen(false)}>Residences</a>
          <a href="#architecture" onClick={() => setMenuOpen(false)}>Architecture</a>
          <a href="#location" onClick={() => setMenuOpen(false)}>Location</a>
          <a className="nav-contact" href="#contact" onClick={() => setMenuOpen(false)}>
            Enquire <ArrowUpRight size={14} />
          </a>
        </nav>
      </header>

      <section className="hero-section" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> A NEW PERSPECTIVE ON LIVING</div>
          <h1>Space to live.<br /><em>Room to become.</em></h1>
          <p className="hero-description">
            A considered collection of residences where contemporary architecture,
            quiet landscapes and elevated everyday living come together.
          </p>

          <div className="hero-actions">
            <a className="button button-dark" href="#residences">
              Explore residences <ArrowRight size={16} />
            </a>
            <a className="text-link" href="#architecture">
              Discover the vision <ArrowDown size={15} />
            </a>
          </div>

          <div className="hero-metrics">
            <div><strong>12</strong><span>LEVELS</span></div>
            <div><strong>02</strong><span>ICONIC TOWERS</span></div>
            <div><strong>360°</strong><span>DESIGNED LIVING</span></div>
          </div>
        </div>

        <div className="hero-art" id="architecture">
          <div className="art-topline">
            <span><Sparkles size={14} /> ARCHITECTURAL MODEL</span>
            <span className="live-indicator"><i /> INTERACTIVE</span>
          </div>
          <div className="scene-frame">
            <BuildingScene activeFloor={activeFloor} onSelectFloor={setActiveFloor} />
            <div className="scene-caption">
              <span>01 / THE AURELIA TOWERS</span>
              <span>DRAG TO ORBIT <Move3D size={13} /></span>
            </div>
          </div>
          <div className="art-footnote">
            <span>AN EXPLORATION IN FORM & LIGHT</span>
            <span>17°26&apos;N&nbsp; 78°22&apos;E</span>
          </div>
        </div>
      </section>

      <section className="explore-section" id="residences">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> EXPLORE THE BUILDING</div>
            <h2>Find your <em>perspective.</em></h2>
          </div>
          <p>Select a level to highlight it on the architectural model. You can also click a floor directly in the 3D scene.</p>
        </div>

        <div className="floor-explorer">
          <div className="floor-list-panel">
            <div className="panel-kicker"><Layers3 size={15} /> SELECT A LEVEL</div>
            <div className="floor-grid" aria-label="Choose a building floor">
              {floors.map((floor) => (
                <button
                  type="button"
                  key={floor}
                  className={`floor-button ${activeFloor === floor ? "active" : ""}`}
                  onClick={() => setActiveFloor(floor)}
                  aria-pressed={activeFloor === floor}
                >
                  <span>{String(floor).padStart(2, "0")}</span>
                  {activeFloor === floor && <Check size={13} />}
                </button>
              ))}
            </div>
            <div className="floor-list-note"><span className="gold-dot" /> Selected level is illuminated in the model</div>
          </div>

          <div className="selected-floor-card">
            <div className="selected-floor-top">
              <span className="panel-kicker">CURRENT SELECTION</span>
              <span className="selection-index">A / {String(activeFloor).padStart(2, "0")}</span>
            </div>
            <div className="selected-floor-number">{String(activeFloor).padStart(2, "0")}<small>F</small></div>
            <h3>Level {activeFloor}</h3>
            <p>
              Elevated residences with considered proportions, generous natural
              light and calm views across the landscaped grounds.
            </p>
            <div className="floor-facts">
              <div><span>RESIDENCE COLLECTION</span><strong>Signature</strong></div>
              <div><span>CEILING HEIGHT</span><strong>3.2 metres</strong></div>
            </div>
            <a className="button button-outline" href="#contact">
              Enquire about this level <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </section>

      <section className="story-strip" id="location">
        <div className="story-icon"><Compass size={21} /></div>
        <div>
          <span className="eyebrow">A MORE CONSIDERED ADDRESS</span>
          <h2>Architecture that makes<br /><em>space for life.</em></h2>
        </div>
        <p>
          Two sculpted towers rise from a garden-led setting. Explore the building,
          discover a residence and imagine the everyday from a different point of view.
        </p>
        <a className="round-arrow" href="#contact" aria-label="Contact us"><ArrowUpRight size={21} /></a>
      </section>

      <footer className="site-footer" id="contact">
        <div className="footer-brand">
          <a className="brand brand-light" href="#home">
            <span className="brand-mark"><Building2 size={19} strokeWidth={1.7} /></span>
            <span className="brand-copy"><strong>AURELIA</strong><small>RESIDENCES</small></span>
          </a>
          <span>AN ADDRESS TO CALL YOUR OWN.</span>
        </div>
        <div className="footer-contact">
          <span className="eyebrow">PRIVATE ENQUIRIES</span>
          <a href="mailto:hello@aurelia-residences.example">hello@aurelia-residences.example</a>
          <a href="tel:+914000000000">+91 40 0000 0000</a>
        </div>
        <div className="footer-bottom">
          <span>© 2026 AURELIA RESIDENCES. CONCEPT PROJECT.</span>
          <span>DESIGNED TO BE DISCOVERED <Home size={12} /></span>
        </div>
      </footer>
    </main>
  );
}
