"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bath,
  CalendarDays,
  BedDouble,
  Building2,
  Check,
  Compass,
  Home,
  Layers3,
  Menu,
  Move3D,
  Ruler,
  Sofa,
  Sparkles,
} from "lucide-react";

const BuildingScene = dynamic(() => import("./components/BuildingScene"), {
  ssr: false,
  loading: () => <div className="scene-loading"><span className="loader-dot" /> Preparing the 3D residence…</div>,
});

const RoomTour = dynamic(() => import("./components/RoomTour"), {
  ssr: false,
  loading: () => <div className="room-tour-loading"><span className="loader-dot" /> Preparing the 360° room tour…</div>,
});

const floors = Array.from({ length: 12 }, (_, index) => 12 - index);

const apartmentOptions = [
  {
    unit: "A-01",
    name: "The Corner Residence",
    type: "3 Bed Corner",
    area: "1,480",
    bedrooms: 3,
    bathrooms: 3,
    balconies: 2,
    availability: "Available",
    layout: "three-bed",
    description: "A generous corner home with two balconies and open views on two sides.",
  },
  {
    unit: "A-02",
    name: "The Garden Residence",
    type: "2 Bed Residence",
    area: "1,180",
    bedrooms: 2,
    bathrooms: 2,
    balconies: 1,
    availability: "Available",
    layout: "two-bed",
    description: "A calm, efficient layout with a bright living space and a private balcony.",
  },
  {
    unit: "B-01",
    name: "The Signature Residence",
    type: "3 Bed Signature",
    area: "1,610",
    bedrooms: 3,
    bathrooms: 3,
    balconies: 2,
    availability: "Limited",
    layout: "three-bed",
    description: "A larger signature plan with an expansive living and dining room.",
  },
  {
    unit: "B-02",
    name: "The Courtyard Residence",
    type: "2 Bed Residence",
    area: "1,125",
    bedrooms: 2,
    bathrooms: 2,
    balconies: 1,
    availability: "Reserved",
    layout: "two-bed",
    description: "A thoughtfully planned two-bedroom home with a sheltered balcony.",
  },
];

function ApartmentPlan({ apartment }) {
  const bathroomNumber = apartment.bedrooms === 3 ? "06" : "05";
  const balconyNumber = apartment.bedrooms === 3 ? "07" : "06";
  const roomKey = [
    { number: "01", name: "Living + dining", size: "22′ × 15′" },
    { number: "02", name: "Kitchen", size: "10′ × 9′" },
    { number: "03", name: "Master bedroom", size: "14′ × 12′" },
    { number: "04", name: "Bedroom 02", size: "12′ × 11′" },
    ...(apartment.bedrooms === 3
      ? [{ number: "05", name: "Bedroom 03", size: "11′ × 10′" }]
      : []),
    { number: bathroomNumber, name: "Bathroom", size: "Shared / ensuite" },
    { number: balconyNumber, name: "Balcony", size: "Outdoor space" },
  ];

  return (
    <div className={`unit-plan ${apartment.layout}`} aria-label={`Illustrative floor plan for ${apartment.type}, with numbered room key`}>
      <div className="room room-living">
        <span className="room-number">01</span>
        <strong>LIVING + DINING</strong><small>22′ × 15′</small>
      </div>
      <div className="room room-kitchen">
        <span className="room-number">02</span>
        <strong>KITCHEN</strong><small>10′ × 9′</small>
      </div>
      <div className="room room-master">
        <span className="room-number">03</span>
        <strong>MASTER BEDROOM</strong><small>14′ × 12′</small>
      </div>
      <div className="room room-bedroom">
        <span className="room-number">04</span>
        <strong>BEDROOM 02</strong><small>12′ × 11′</small>
      </div>
      {apartment.bedrooms === 3 && (
        <div className="room room-bedroom-two">
          <span className="room-number">05</span>
          <strong>BEDROOM 03</strong><small>11′ × 10′</small>
        </div>
      )}
      <div className="room room-bath">
        <span className="room-number">{bathroomNumber}</span>
        <strong>BATHROOM</strong>
      </div>
      <div className="room room-balcony">
        <span className="room-number">{balconyNumber}</span>
        <strong>BALCONY</strong>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [activeFloor, setActiveFloor] = useState(8);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState("living");
  const [selectedApartmentIndex, setSelectedApartmentIndex] = useState(0);

  const selectedApartment = apartmentOptions[selectedApartmentIndex];
  const [bookingStatus, setBookingStatus] = useState({ type: "idle", message: "" });

  async function handleBookingSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const visitorMessage = String(formData.get("message") || "").trim();
    const bookingMessage = [
      `Requested residence: ${selectedApartment.unit} — ${selectedApartment.type}`,
      `Selected level: ${activeFloor}`,
      visitorMessage ? `Visitor message: ${visitorMessage}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      preferredDate: String(formData.get("preferredDate") || "").trim(),
      message: bookingMessage,
    };

    setBookingStatus({ type: "loading", message: "Sending your viewing request…" });

    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
      const response = await fetch(`${apiBase}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "We could not send your request. Please try again.");
      }

      setBookingStatus({
        type: "success",
        message: result.confirmationSent
          ? "Your viewing request has been sent. A confirmation email is on its way."
          : "Your viewing request has been sent to our team. A visitor confirmation email could not be sent.",
      });
      form.reset();
    } catch (error) {
      setBookingStatus({
        type: "error",
        message: error.message || "Unable to reach the booking service. Check that the backend is running.",
      });
    }
  }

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
          <a className="nav-contact" href="#booking" onClick={() => setMenuOpen(false)}>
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
            <a className="button button-outline" href="#floor-view">
              Explore apartments <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </section>

      <section className="apartment-section" id="floor-view">
        <div className="section-heading apartment-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> LEVEL {String(activeFloor).padStart(2, "0")} · RESIDENCE COLLECTION</div>
            <h2>A closer look at <em>home.</em></h2>
          </div>
          <p>Choose an apartment on this illustrative floor plate to see its key details and availability.</p>
        </div>

        <div className="floor-view-layout">
          <div className="floor-plate-card">
            <div className="floor-plate-heading">
              <span>LEVEL {String(activeFloor).padStart(2, "0")} · TYPICAL FLOOR PLATE</span>
              <span>ILLUSTRATIVE · NOT TO SCALE</span>
            </div>
            <div className="floor-blueprint">
              {apartmentOptions.map((apartment, index) => (
                <button
                  type="button"
                  key={apartment.unit}
                  className={`blueprint-unit unit-${index + 1} ${selectedApartmentIndex === index ? "active" : ""}`}
                  onClick={() => setSelectedApartmentIndex(index)}
                  aria-pressed={selectedApartmentIndex === index}
                >
                  <span className="blueprint-unit-number">{apartment.unit}</span>
                  <strong>{apartment.type}</strong>
                  <small>{apartment.area} SQ.FT.</small>
                  <span className="blueprint-select">{selectedApartmentIndex === index ? "SELECTED" : "VIEW HOME"}</span>
                </button>
              ))}
              <div className="floor-corridor"><span>COMMON CORRIDOR</span></div>
              <div className="floor-core">
                <div><span>LIFT</span><strong>01</strong></div>
                <div><span>LIFT</span><strong>02</strong></div>
                <div className="stair-core"><span>STAIRCASE</span><strong>↑</strong></div>
              </div>
            </div>
            <div className="floor-plate-legend">
              <span><i className="legend-home" /> Residences</span>
              <span><i className="legend-core" /> Shared building core</span>
              <span>Tap an apartment to inspect it</span>
            </div>
          </div>

          <aside className="apartment-detail-card" aria-live="polite">
            <div className="apartment-detail-top">
              <span className="panel-kicker">SELECTED RESIDENCE</span>
              <span className={`availability-pill ${selectedApartment.availability.toLowerCase()}`}>
                <i /> {selectedApartment.availability}
              </span>
            </div>
            <div className="apartment-unit-code">{selectedApartment.unit}<span> / LEVEL {activeFloor}</span></div>
            <h3>{selectedApartment.name}</h3>
            <p>{selectedApartment.description}</p>
            <div className="apartment-area">
              <strong>{selectedApartment.area}</strong>
              <span>SQ. FT. SUPER BUILT-UP AREA</span>
            </div>
            <div className="apartment-specs">
              <div><BedDouble size={17} /><strong>{selectedApartment.bedrooms}</strong><span>BEDROOMS</span></div>
              <div><Bath size={17} /><strong>{selectedApartment.bathrooms}</strong><span>BATHROOMS</span></div>
              <div><Ruler size={17} /><strong>{selectedApartment.balconies}</strong><span>BALCONIES</span></div>
            </div>
            <a className="button button-dark apartment-plan-link" href="#apartment-plan">
              View apartment plan <ArrowUpRight size={15} />
            </a>
          </aside>
        </div>

        <div className="apartment-plan-section" id="apartment-plan">
          <div className="apartment-plan-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> RESIDENCE {selectedApartment.unit} · LEVEL {String(activeFloor).padStart(2, "0")}</div>
              <h2>Designed around <em>you.</em></h2>
              <p>Illustrative room arrangement for the selected residence. Dimensions are indicative for this concept project.</p>
            </div>
            <div className="plan-area-stamp"><strong>{selectedApartment.area}</strong><span>SQ. FT.</span></div>
          </div>

          <div className="apartment-plan-content">
            <ApartmentPlan apartment={selectedApartment} />
            <div className="plan-key">
              <span className="panel-kicker">PLAN KEY</span>
              <h3>{selectedApartment.type}</h3>
              <p>{selectedApartment.description}</p>
              <div className="room-key-list" aria-label="Numbered room key">
                {[
                  { number: "01", name: "Living + dining", size: "22′ × 15′" },
                  { number: "02", name: "Kitchen", size: "10′ × 9′" },
                  { number: "03", name: "Master bedroom", size: "14′ × 12′" },
                  { number: "04", name: "Bedroom 02", size: "12′ × 11′" },
                  ...(selectedApartment.bedrooms === 3
                    ? [{ number: "05", name: "Bedroom 03", size: "11′ × 10′" }]
                    : []),
                  { number: selectedApartment.bedrooms === 3 ? "06" : "05", name: "Bathroom", size: "Shared / ensuite" },
                  { number: selectedApartment.bedrooms === 3 ? "07" : "06", name: "Balcony", size: "Outdoor space" },
                ].map((room) => (
                  <div className="room-key-item" key={room.number}>
                    <span className="room-key-number">{room.number}</span>
                    <span className="room-key-name">{room.name}<small>{room.size}</small></span>
                  </div>
                ))}
              </div>
              <div className="plan-key-row"><span>Bedrooms</span><strong>{selectedApartment.bedrooms}</strong></div>
              <div className="plan-key-row"><span>Bathrooms</span><strong>{selectedApartment.bathrooms}</strong></div>
              <div className="plan-key-row"><span>Balconies</span><strong>{selectedApartment.balconies}</strong></div>
              <div className="plan-key-row"><span>Availability</span><strong>{selectedApartment.availability}</strong></div>
              <a className="button button-dark plan-enquire" href="#booking">
                Request a private viewing <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="room-tour-section" id="room-tour">
        <div className="section-heading room-tour-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> STEP INSIDE · 360° ROOM TOUR</div>
            <h2>See how life <em>feels.</em></h2>
          </div>
          <p>Look around two sample interiors in a full 360° panorama. Drag the view to explore every corner, or scroll to zoom.</p>
        </div>

        <div className="room-tour-layout">
          <div className="room-tour-visual">
            <div className="room-tour-visual-top">
              <span><Sparkles size={14} /> IMMERSIVE INTERIOR PREVIEW</span>
              <span className="room-tour-live"><i /> 360° VIEW</span>
            </div>
            <div className="room-tour-frame">
              <RoomTour activeRoom={activeRoom} />
            </div>
            <div className="room-tour-visual-bottom">
              <span>MOVE YOUR VIEW TO EXPLORE THE SPACE</span>
              <span>USE SCROLL TO ADJUST THE VIEW</span>
            </div>
          </div>

          <aside className="room-tour-info">
            <span className="panel-kicker">CHOOSE A ROOM</span>
            <div className="room-tour-tabs" role="tablist" aria-label="Choose a room">
              <button
                type="button"
                role="tab"
                aria-selected={activeRoom === "living"}
                className={`room-tour-tab ${activeRoom === "living" ? "active" : ""}`}
                onClick={() => setActiveRoom("living")}
              >
                <Sofa size={17} />
                <span>LIVING ROOM</span>
                {activeRoom === "living" && <Check size={14} />}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeRoom === "bedroom"}
                className={`room-tour-tab ${activeRoom === "bedroom" ? "active" : ""}`}
                onClick={() => setActiveRoom("bedroom")}
              >
                <BedDouble size={17} />
                <span>BEDROOM</span>
                {activeRoom === "bedroom" && <Check size={14} />}
              </button>
            </div>

            <div className="room-tour-room-copy" aria-live="polite">
              <span className="room-tour-room-number">{activeRoom === "living" ? "01" : "02"} / 02</span>
              <h3>{activeRoom === "living" ? "The living room" : "The master bedroom"}</h3>
              <p>
                {activeRoom === "living"
                  ? "A welcoming space for slow mornings and long conversations, with natural light, warm finishes and a view towards the outdoors."
                  : "A restful private retreat with a soft palette, layered lighting and room to unwind at the end of the day."}
              </p>
              <div className="room-tour-features">
                {activeRoom === "living" ? (
                  <>
                    <span>OPEN LOUNGE</span>
                    <span>DAYLIGHT</span>
                    <span>OUTDOOR VIEW</span>
                  </>
                ) : (
                  <>
                    <span>PRIVATE SUITE</span>
                    <span>SOFT LIGHT</span>
                    <span>CALM FINISHES</span>
                  </>
                )}
              </div>
            </div>

            <a className="button button-outline room-tour-enquire" href="#booking">
              Enquire about a residence <ArrowUpRight size={15} />
            </a>
          </aside>
        </div>

        <p className="room-tour-credit">
          360° panorama assets: <a href="https://polyhaven.com/a/lythwood_lounge" target="_blank" rel="noreferrer">Lythwood Lounge</a> by Greg Zaal and <a href="https://polyhaven.com/a/relax_inn_seaview_suite" target="_blank" rel="noreferrer">Relax Inn Seaview Suite</a> by Dario Barresi and Jenelle van Heerden · Poly Haven · CC0.
          These are illustrative sample interiors, not photographs of a specific Aurelia apartment.
        </p>
      </section>

      <section className="booking-section" id="booking">
        <div className="booking-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> YOUR NEXT CHAPTER STARTS HERE</div>
            <h2>Make time for <em>something extraordinary.</em></h2>
            <p>Arrange a private viewing with our residences team. Share a few details and we’ll be in touch.</p>
          </div>
          <div className="booking-note">
            <span className="panel-kicker">PRIVATE VIEWINGS</span>
            <strong>By appointment</strong>
            <small>A personal introduction to the residence and its spaces.</small>
          </div>
        </div>

        <div className="booking-layout">
          <form className="booking-form" onSubmit={handleBookingSubmit}>
            <div className="booking-form-title">
              <span className="panel-kicker">BOOK A VIEWING</span>
              <span className="booking-required-note">FIELDS MARKED * ARE REQUIRED</span>
            </div>

            <div className="booking-fields">
              <label className="booking-field">
                <span>Full name *</span>
                <input name="name" type="text" placeholder="Your name" autoComplete="name" minLength={2} maxLength={100} required />
              </label>
              <label className="booking-field">
                <span>Email address *</span>
                <input name="email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required />
              </label>
              <label className="booking-field">
                <span>Phone number *</span>
                <input name="phone" type="tel" placeholder="+91 98765 43210" autoComplete="tel" minLength={7} maxLength={25} required />
              </label>
              <label className="booking-field">
                <span>Preferred viewing date *</span>
                <input name="preferredDate" type="date" min={new Date().toISOString().slice(0, 10)} required />
              </label>
              <label className="booking-field booking-message-field">
                <span>Anything we should know? <small>OPTIONAL</small></span>
                <textarea name="message" rows={4} maxLength={1500} placeholder="Tell us about your preferred time or any questions…" />
              </label>
            </div>

            <div className="booking-submit-row">
              <button className="button button-dark booking-submit" type="submit" disabled={bookingStatus.type === "loading"}>
                {bookingStatus.type === "loading" ? "Sending request…" : "Request a private viewing"}
                <ArrowUpRight size={16} />
              </button>
              <span className="booking-privacy">Your details are used only to respond to this enquiry.</span>
            </div>

            {bookingStatus.type !== "idle" && (
              <p className={`booking-status ${bookingStatus.type}`} role="status" aria-live="polite">
                {bookingStatus.message}
              </p>
            )}
          </form>

          <aside className="booking-summary">
            <div className="booking-summary-icon"><CalendarDays size={20} /></div>
            <span className="panel-kicker">YOUR VIEWING REQUEST</span>
            <h3>A personal look<br />at <em>Aurelia.</em></h3>
            <div className="booking-summary-row">
              <span>SELECTED RESIDENCE</span>
              <strong>{selectedApartment.unit} · {selectedApartment.type}</strong>
            </div>
            <div className="booking-summary-row">
              <span>LEVEL</span>
              <strong>{String(activeFloor).padStart(2, "0")}</strong>
            </div>
            <div className="booking-summary-row">
              <span>AREA</span>
              <strong>{selectedApartment.area} sq. ft.</strong>
            </div>
            <p>Our team will review your preferred date and contact you to coordinate a suitable appointment.</p>
            <div className="booking-summary-foot">AURELIA RESIDENCES · HYDERABAD</div>
          </aside>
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
        <a className="round-arrow" href="#booking" aria-label="Contact us"><ArrowUpRight size={21} /></a>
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
