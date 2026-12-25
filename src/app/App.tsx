import { useState, useEffect, useRef, lazy, Suspense, ReactNode } from "react";
import "../styles/fonts.css";
import "../styles/mrfone.css";
import { OfferPopup, OfferBanner, OffersPage, OFFERS_HASH } from "./components/LaptopOffer";
import LogoImg from "../assets/Logo.png";

// The admin panel is only downloaded when someone opens #/admin.
const Admin = lazy(() => import("./shop/Admin"));
import HeroImg from "../assets/shop-images/counter-wide.jpeg";
import StoreImg1 from "../assets/shop-images/counter.jpeg";
import StoreImg2 from "../assets/shop-images/counter2.jpeg";
import StoreImg3 from "../assets/shop-images/accessories.jpeg";
import StoreImg4 from "../assets/shop-images/accessories2.jpeg";
import AboutImg from "../assets/shop-images/cases.jpeg";
import CustomerImg1 from "../assets/happycustomer/happy-customer1.jpeg";
import CustomerImg2 from "../assets/happycustomer/happy-customer2.jpeg";
import CustomerImg3 from "../assets/happycustomer/happy-customer3.jpeg";
import CustomerImg4 from "../assets/happycustomer/happy-customer4.jpeg";
import CustomerImg5 from "../assets/happycustomer/happy-customer5.jpeg";
import CustomerImg6 from "../assets/happycustomer/happy-customer6.jpeg";
import CustomerImg7 from "../assets/happycustomer/happy-customer7.jpeg";
import CustomerImg8 from "../assets/happycustomer/happy-customer8.jpeg";
import CustomerImg9 from "../assets/happycustomer/happy-customer9.jpeg";
import CustomerImg10 from "../assets/happycustomer/happy-customer10.jpeg";
import CustomerImg11 from "../assets/happycustomer/happy-customer11.jpeg";
import CustomerImg12 from "../assets/happycustomer/happy-customer12.jpeg";
import CustomerImg13 from "../assets/happycustomer/happy-customer13.jpeg";
import CustomerImg14 from "../assets/happycustomer/happy-customer14.jpeg";
import { Menu } from "lucide-react";
import {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./components/ui/carousel";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetClose } from "./components/ui/sheet";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const PHONE_RAW = "+919562452000";
const PHONE_DISPLAY = "+91 95624 52000";
const WA_LINK = `https://wa.me/919562452000?text=Hi%20MrFone!%20I'd%20like%20to%20know%20more.`;

// ─────────────────────────────────────────────────────────────────────────────
// Images
// ─────────────────────────────────────────────────────────────────────────────
const IMG = {
  hero: HeroImg,
  store1: StoreImg1,
  store2: StoreImg2,
  store3: StoreImg3,
  store4: StoreImg4,
  about: AboutImg,
  c1: CustomerImg1,
  c2: CustomerImg2,
  c3: CustomerImg3,
  c4: CustomerImg4,
  c5: CustomerImg5,
  c6: CustomerImg6,
  c7: CustomerImg7,
  c8: CustomerImg8,
  c9: CustomerImg9,
  c10: CustomerImg10,
  c11: CustomerImg11,
  c12: CustomerImg12,
  c13: CustomerImg13,
  c14: CustomerImg14,
};

// ─────────────────────────────────────────────────────────────────────────────
// Hooks
// ─────────────────────────────────────────────────────────────────────────────
function useReveal(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const ob = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setActive(true);
          ob.disconnect();
        }
      },
      { threshold }
    );
    if (ref.current) ob.observe(ref.current);
    return () => ob.disconnect();
  }, [threshold]);
  return { ref, active };
}

// ─────────────────────────────────────────────────────────────────────────────
// Animation Components
// ─────────────────────────────────────────────────────────────────────────────
function RevealUp({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, active } = useReveal();
  return (
    <div
      ref={ref}
      className={`reveal-up${active ? " active" : ""} ${className}`}
      style={{
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

function Preloader() {
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShouldRender(false);
    }, 3200); // 2.4s animation + 0.8s exit

    return () => clearTimeout(timer);
  }, []);

  if (!shouldRender) return null;

  return (
    <div className="preloader">
      <div className="preloader-content">
        <div className="preloader-logo">
          <img src={LogoImg} alt="MrFone" />
        </div>
        <div className="preloader-bar">
          <div className="preloader-bar-fill" />
        </div>
        <div className="preloader-text">MrFone</div>
      </div>
    </div>
  );
}

function RevealImg({
  src,
  alt,
  className = "",
  imgClassName = "",
  delay = 0,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  delay?: number;
}) {
  const { ref, active } = useReveal();
  return (
    <div
      ref={ref}
      className={`img-wrapper img-zoom${active ? " active" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <img src={src} alt={alt} loading="lazy" decoding="async" className={`w-full h-full object-cover ${imgClassName}`} />
    </div>
  );
}

function CountUp({
  end,
  suffix = "",
  duration = 2400,
  delay = 0,
}: {
  end: number;
  suffix?: string;
  duration?: number;
  delay?: number;
}) {
  const [count, setCount] = useState(0);
  const { ref, active } = useReveal();

  useEffect(() => {
    if (!active) return;
    
    let startTime: number;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setCount(Math.floor(end * progress));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    const timer = setTimeout(() => {
      requestAnimationFrame(animate);
    }, delay);

    return () => clearTimeout(timer);
  }, [active, end, duration, delay]);

  return (
    <div
      ref={ref}
      className="count-up"
      style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 22,
        fontWeight: 700,
        color: "#ffffff",
        letterSpacing: "-0.02em",
        marginBottom: 2,
      }}
    >
      {count}{suffix}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Header
// ─────────────────────────────────────────────────────────────────────────────
/** `solid` keeps the white bar on pages with no dark hero behind it. */
function Header({ onNav, solid = false }: { onNav: (id: string) => void; solid?: boolean }) {
  const [pastTop, setScrolled] = useState(false);
  const scrolled = solid || pastTop;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const links = [
    { label: "Laptops", id: "laptops" },
    { label: "Store", id: "store" },
    { label: "Customers", id: "customers" },
    { label: "Services", id: "services" },
    { label: "About", id: "about" },
    { label: "Contact", id: "contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${
        scrolled ? "header-scrolled" : "bg-transparent"
      }`}
      style={{ width: "100%" }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1280,
          margin: "0 auto",
          padding: "0 32px",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxSizing: "border-box",
        }}
      >
        {/* Logo */}
        <button
          onClick={() => onNav("hero")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              background: "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              borderRadius: 9,
              padding: 4,
            }}
          >
            <img
              src={LogoImg}
              alt="MrFone logo"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                background: "transparent",
                filter: scrolled ? "none" : "invert(1) brightness(1.2)",
                transition: "filter 0.3s ease",
              }}
            />
          </div>
        </button>

        {/* Desktop Nav */}
        <nav
          style={{ gap: 36, alignItems: "center" }}
          className="hidden md:flex"
        >
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => onNav(l.id)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                fontFamily: "'Inter', sans-serif",
                color: scrolled ? "#3f3f46" : "rgba(255,255,255,0.75)",
                transition: "color 0.2s ease",
              }}
              onMouseEnter={(e) =>
                ((e.target as HTMLElement).style.color = scrolled ? "#0a0a0a" : "#ffffff")
              }
              onMouseLeave={(e) =>
                ((e.target as HTMLElement).style.color = scrolled
                  ? "#3f3f46"
                  : "rgba(255,255,255,0.75)")
              }
            >
              {l.label}
            </button>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div style={{ gap: 12, alignItems: "center" }} className="hidden md:flex">
          <a
            href={WA_LINK}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: scrolled ? "#0a0a0a" : "#ffffff",
              color: scrolled ? "#ffffff" : "#0a0a0a",
              padding: "8px 18px",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontFamily: "'Inter', sans-serif",
              textDecoration: "none",
              transition: "all 0.2s",
            }}
          >
            WhatsApp
          </a>
        </div>

        {/* Mobile hamburger */}
        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: scrolled ? "#0a0a0a" : "#ffffff",
                  padding: 4,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Menu style={{ width: 22, height: 22 }} />
              </button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-full bg-[#0a0a0a] border-l-[#1a1a1a] p-0 flex flex-col [&>button:first-child]:hidden"
            >
              <div className="flex flex-col h-full pt-20 px-8 pb-12">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle
                >
                {/* White close button */}
                <SheetClose asChild>
                  <button
                    style={{
                      position: "absolute",
                      top: 20,
                      right: 24,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#ffffff",
                      padding: 4,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      zIndex: 10,
                    }}
                    aria-label="Close menu"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 24, height: 24 }}>
                      <path strokeLinecap="round" d="M6 6l12 12M6 18L18 6" />
                    </svg>
                  </button>
                </SheetClose>
                {/* Logo in Menu */}
                <div className="mb-12">
                  <img
                    src={LogoImg}
                    alt="MrFone"
                    className="w-20 h-20 object-contain invert brightness-125"
                  />
                </div>

                <nav className="flex flex-col gap-6">
                  {links.map((l, i) => (
                    <button
                      key={l.id}
                      onClick={() => {
                        onNav(l.id);
                        setOpen(false);
                      }}
                      className="text-left"
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontSize: 32,
                        fontWeight: 800,
                        fontFamily: "'Inter', sans-serif",
                        color: "#ffffff",
                        letterSpacing: "-0.04em",
                        opacity: 0,
                        animation: `fadeInUp 0.5s ease-out ${0.1 + i * 0.05}s forwards`,
                      }}
                    >
                      {l.label}
                    </button>
                  ))}
                </nav>

                <div className="mt-auto flex flex-col gap-8">
                  <div
                    className="pt-8 border-t border-[#1a1a1a]"
                    style={{
                      opacity: 0,
                      animation: "fadeInUp 0.5s ease-out 0.4s forwards",
                    }}
                  >
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#52525b] font-semibold mb-4">
                      Connect
                    </p>
                    <a
                      href={WA_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-white font-medium"
                    >
                      <span className="w-8 h-8 rounded-full bg-[#111] border border-[#1a1a1a] flex items-center justify-center">
                        <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 14, height: 14 }}>
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                      </span>
                      WhatsApp
                    </a>
                  </div>

                  <div
                    style={{
                      opacity: 0,
                      animation: "fadeInUp 0.5s ease-out 0.5s forwards",
                    }}
                  >
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#52525b] font-semibold mb-2">
                      Store Location
                    </p>
                    <p className="text-white/60 text-sm leading-relaxed">
                      Ground Floor, OK Tower<br />
                      Near Federal Bank, Koduvally
                    </p>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Hero Section
// ─────────────────────────────────────────────────────────────────────────────
function Hero({ onNav }: { onNav: (id: string) => void }) {
  return (
    <section
      id="hero"
      style={{
        position: "relative",
        width: "100%",
        minHeight: "100vh",
        background: "#0a0a0a",
        overflow: "hidden",
        display: "flex",
        alignItems: "flex-end",
      }}
    >
      {/* Background image */}
      <div style={{ position: "absolute", inset: 0 }}>
        <img
          src={IMG.hero}
          alt="MrFone Store"
          style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.55 }}
        />
      </div>

      {/* Gradient overlays */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.2) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to right, rgba(0,0,0,0.5) 0%, transparent 60%)",
        }}
      />

      {/* Top-right label */}
      <div
        style={{
          position: "absolute",
          top: 80,
          right: 32,
          textAlign: "right",
        }}
        className="hidden md:block"
      >
      </div>

      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          maxWidth: 1280,
          margin: "0 auto",
          padding: "0 32px 80px",
          width: "100%",
        }}
      >
        {/* Headline */}
        <h1
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "clamp(36px, 6vw, 76px)",
            fontWeight: 800,
            color: "#ffffff",
            letterSpacing: "-0.035em",
            lineHeight: 1.02,
            maxWidth: 800,
            marginBottom: 24,
          }}
          className="hero-headline"
        >
          <span style={{ animationDelay: "0ms" }}>Koduvally's</span>
          {" "}
          <span style={{ animationDelay: "80ms" }}>Trusted</span>
          <br />
          <span style={{ color: "rgba(255,255,255,0.55)", animationDelay: "160ms" }}>Smartphone Store.</span>
        </h1>

        {/* Sub */}
        <p
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: "clamp(14px, 1.5vw, 17px)",
            color: "rgba(255,255,255,0.6)",
            maxWidth: 480,
            lineHeight: 1.65,
            marginBottom: 44,
            fontWeight: 400,
          }}
          className="hero-description"
        >
          Premium & budget smartphones with complete transparency.
          Every device verified. Every deal trusted.
        </p>

        {/* CTAs */}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }} className="hero-cta">
          <a href="https://maps.app.goo.gl/FuXzfH6ZhUbJb3S19" target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ background: "#ffffff", color: "#0a0a0a", borderColor: "#ffffff", textDecoration: "none" }}>
            <svg viewBox="0 0 20 20" fill="currentColor" style={{ width: 14, height: 14 }}>
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            Visit Store
          </a>
          <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="btn-outline">
            <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 14, height: 14 }}>
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            WhatsApp
          </a>
        </div>

        {/* Stats bar */}
        <div
          style={{
            display: "flex",
            gap: 24,
            marginTop: 64,
            paddingTop: 32,
            borderTop: "1px solid rgba(255,255,255,0.1)",
            flexWrap: "nowrap",
            overflowX: "auto",
          }}
          className="hero-stats"
        >
          {[
            { n: "50000+", l: "Devices Sold" },
            { n: "100%", l: "Genuine" },
            { n: "4+", l: "Years Trusted" },
            { n: "4.9★", l: "Customer Rating" },
          ].map((s, i) => (
            <div key={s.l}>
              {s.n === "50000+" ? (
                <CountUp end={50000} suffix="+" duration={2400} delay={i * 120} />
              ) : s.n === "100%" ? (
                <CountUp end={100} suffix="%" duration={2400} delay={i * 120} />
              ) : s.n === "4+" ? (
                <CountUp end={4} suffix="+" duration={2400} delay={i * 120} />
              ) : (
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#ffffff",
                    letterSpacing: "-0.02em",
                    marginBottom: 2,
                  }}
                >
                  4.9★
                </div>
              )}
              <p
                style={{
                  fontSize: 10,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "rgba(255,255,255,0.35)",
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 500,
                }}
              >
                {s.l}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        style={{
          position: "absolute",
          bottom: 32,
          right: 32,
          display: "none",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          opacity: 0.4,
        }}
        className="md:flex"
      >
        <div style={{ width: 1, height: 48, background: "rgba(255,255,255,0.4)" }} />
        <span
          style={{
            fontSize: 9,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#ffffff",
            fontFamily: "'Inter', sans-serif",
            writingMode: "vertical-rl",
          }}
        >
          Scroll
        </span>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Store Experience Grid
// ─────────────────────────────────────────────────────────────────────────────
function StoreGrid() {
  return (
    <section id="store" style={{ background: "#ffffff", padding: "96px 0" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        {/* Section header */}
        <RevealUp>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 48 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "#71717a",
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  02 — The Experience
                </span>
              </div>
              <h2
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "clamp(28px, 4vw, 48px)",
                  fontWeight: 800,
                  color: "#0a0a0a",
                  letterSpacing: "-0.03em",
                  lineHeight: 1.1,
                }}
              >
                Experience MrFone
              </h2>
            </div>
            <p
              className="hidden md:block"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 13,
                color: "#71717a",
                maxWidth: 260,
                lineHeight: 1.65,
                textAlign: "right",
              }}
            >
              A curated showroom where every device
              is displayed with care and precision.
            </p>
          </div>
        </RevealUp>

        {/* Image grid — boxy, tight */}
        <div className="store-grid">
          <RevealImg src={IMG.store1} alt="Store interior" className="sg-main" delay={0} />
          <RevealImg src={IMG.store3} alt="Phone display" className="sg-tr" delay={80} />
          <RevealImg src={IMG.store2} alt="Store counter" className="sg-bl" delay={140} />
          <RevealImg src={IMG.store4} alt="Store interior shelves" className="sg-br" delay={200} />
        </div>

        {/* Caption */}
        <RevealUp delay={100}>
          <div
            style={{
              marginTop: 20,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid #e4e4e7",
              paddingTop: 16,
            }}
          >
            <span
              style={{
                fontSize: 11,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#a1a1aa",
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
              }}
            >
              Ground Floor, OK Tower — Koduvally
            </span>
            <span
              style={{
                fontSize: 11,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#a1a1aa",
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
                marginLeft: 16,
              }}
            >
              Open Mon–Sat 10AM–8PM
            </span>
          </div>
        </RevealUp>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Customers Gallery
// ─────────────────────────────────────────────────────────────────────────────
function CustomersGallery() {
  const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null);
  const customers = [
    { img: IMG.c1, name: "Happy Customer 1", city: "Koduvally" },
    { img: IMG.c2, name: "Happy Customer 2", city: "Koduvally" },
    { img: IMG.c3, name: "Happy Customer 3", city: "Koduvally" },
    { img: IMG.c4, name: "Happy Customer 4", city: "Koduvally" },
    { img: IMG.c5, name: "Happy Customer 5", city: "Koduvally" },
    { img: IMG.c6, name: "Happy Customer 6", city: "Koduvally" },
    { img: IMG.c7, name: "Happy Customer 7", city: "Koduvally" },
    { img: IMG.c8, name: "Happy Customer 8", city: "Koduvally" },
    { img: IMG.c9, name: "Happy Customer 9", city: "Koduvally" },
    { img: IMG.c10, name: "Happy Customer 10", city: "Koduvally" },
    { img: IMG.c11, name: "Happy Customer 11", city: "Koduvally" },
    { img: IMG.c12, name: "Happy Customer 12", city: "Koduvally" },
    { img: IMG.c13, name: "Happy Customer 13", city: "Koduvally" },
    { img: IMG.c14, name: "Happy Customer 14", city: "Koduvally" },
  ];

  useEffect(() => {
    if (!carouselApi) return;
    const interval = setInterval(() => {
      carouselApi.scrollNext();
    }, 3500);

    return () => clearInterval(interval);
  }, [carouselApi]);

  return (
    <section
      id="customers"
      style={{ background: "#0a0a0a", padding: "96px 0" }}
    >
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        {/* Header */}
        <RevealUp>
          <div style={{ marginBottom: 48, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#52525b",
                  fontFamily: "'Inter', sans-serif",
                  display: "block",
                  marginBottom: 14,
                }}
              >
                03 — Happy Customers
              </span>
              <h2
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "clamp(28px, 4vw, 48px)",
                  fontWeight: 800,
                  color: "#ffffff",
                  letterSpacing: "-0.03em",
                  lineHeight: 1.1,
                }}
              >
                Real Customers.
                <br />
                <span style={{ color: "#52525b" }}>Real Trust.</span>
              </h2>
            </div>
          </div>
        </RevealUp>

        {/* Carousel */}
        <Carousel
          setApi={setCarouselApi}
          opts={{ align: "start", loop: true }}
          className="relative"
        >
          <CarouselContent>
            {customers.map((c, i) => (
              <CarouselItem
                key={c.name}
                className="basis-1/2 md:basis-1/3 lg:basis-1/4"
              >
                <RevealImg
                  src={c.img}
                  alt={c.name}
                  className="bg-black/10"
                  imgClassName="aspect-[9/16] object-contain"
                  delay={i * 40}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:inline-flex" />
          <CarouselNext className="hidden md:inline-flex" />
        </Carousel>

        {/* Bottom label */}
        <RevealUp delay={100}>
          <div
            style={{
              marginTop: 20,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid #27272a",
              paddingTop: 16,
            }}
          >
            <span
              style={{
                fontSize: 11,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#52525b",
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
              }}
            >
              50000+ Happy Customers and Growing
            </span>
            <span
              style={{
                fontSize: 11,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#52525b",
                fontFamily: "'Inter', sans-serif",
                fontWeight: 500,
              }}
            >
              Koduvally & Beyond
            </span>
          </div>
        </RevealUp>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Instagram Reels
// ─────────────────────────────────────────────────────────────────────────────
function InstagramReels() {
  useEffect(() => {
    // Load Instagram embed script
    const script = document.createElement("script");
    script.src = "//www.instagram.com/embed.js";
    script.async = true;
    document.body.appendChild(script);

    // Reprocess Instagram embeds when component mounts
    if ((window as any).instgrm) {
      (window as any).instgrm.Embeds.process();
    }
  }, []);

  return (
    <section id="instagram" style={{ background: "#0a0a0a", padding: "96px 0" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        <RevealUp>
          <div style={{ marginBottom: 52, textAlign: "center" }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#52525b",
                fontFamily: "'Inter', sans-serif",
                display: "block",
                marginBottom: 14,
              }}
            >
              04 — Follow Us
            </span>
            <h2
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "clamp(28px, 4vw, 48px)",
                fontWeight: 800,
                color: "#ffffff",
                letterSpacing: "-0.03em",
                lineHeight: 1.1,
              }}
            >
              Latest from Instagram
            </h2>
          </div>
        </RevealUp>

        <div className="instagram-grid">
          <RevealUp>
            <blockquote
              className="instagram-media"
              data-instgrm-permalink="https://www.instagram.com/mr.fone_/"
              data-instgrm-version="14"
              style={{
                background: "#FFF",
                border: 0,
                borderRadius: "12px",
                boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
                margin: 0,
                padding: 0,
                width: "100%",
              }}
            ></blockquote>
          </RevealUp>
        </div>

        <RevealUp>
          <div style={{ textAlign: "center", marginTop: 52 }}>
            <a
              href="https://instagram.com/mrfone_official"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                background: "#ffffff",
                color: "#0a0a0a",
                padding: "12px 32px",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                fontFamily: "'Inter', sans-serif",
                textDecoration: "none",
                borderRadius: 6,
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.background = "#f0f0f0";
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.background = "#ffffff";
              }}
            >
              Follow on Instagram
            </a>
          </div>
        </RevealUp>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Testimonials
// ─────────────────────────────────────────────────────────────────────────────
function Testimonials() {
  // Real purchases, named with permission. Each person must approve their line before publishing.
  const purchases = [
    { name: "Shamil VK", text: "I bought my iPhone 13 Pro from Mr.Fone and I'm happy with my choice. Buying it was a good experience from start to finish. I'm satisfied with the phone, and I'd be glad to shop at Mr.Fone again.", device: "iPhone 13 Pro" },
    { name: "Shahana Jahan", text: "My iPhone 17 Pro Max is from Mr.Fone, and I'm really satisfied with my purchase. I had a good experience buying it and I'm enjoying using the phone. I'm happy I chose Mr.Fone for it.", device: "iPhone 17 Pro Max" },
    { name: "MHD Afnan", text: "I got my iPhone 14 Pro at Mr.Fone and it was a good experience. I'm pleased with the phone and happy with how the purchase went. Mr.Fone is a shop I'd be comfortable going back to.", device: "iPhone 14 Pro" },
    { name: "Nihad Hasmi", text: "I picked up my iPhone 16 Pro from Mr.Fone and I'm satisfied with it. The purchase went well and I'm enjoying my new phone. I'm glad I bought it from Mr.Fone.", device: "iPhone 16 Pro" },
  ];

  return (
    <section style={{ background: "#fafafa", padding: "96px 0" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        <RevealUp>
          <div style={{ marginBottom: 52 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#71717a",
                fontFamily: "'Inter', sans-serif",
                display: "block",
                marginBottom: 14,
              }}
            >
              04 — Recent Purchases
            </span>
            <h2
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "clamp(28px, 4vw, 48px)",
                fontWeight: 800,
                color: "#0a0a0a",
                letterSpacing: "-0.03em",
                lineHeight: 1.1,
              }}
            >
              Bought at Mr.Fone
            </h2>
          </div>
        </RevealUp>

        <div className="testi-grid">
          {purchases.map((r, i) => (
            <RevealUp key={r.name} delay={i * 80}>
              <div
                className="testi-card"
                style={{
                  background: "#ffffff",
                  height: "100%",
                }}
              >
                {/* Stars */}
                <div role="img" aria-label="5 out of 5 stars" style={{ display: "flex", gap: 3, marginBottom: 20 }}>
                  {Array.from({ length: 5 }).map((_, j) => (
                    <svg key={j} viewBox="0 0 16 16" fill="#0a0a0a" style={{ width: 14, height: 14 }}>
                      <path d="M8 1.5l1.66 3.36 3.71.54-2.68 2.61.63 3.7L8 9.77l-3.32 1.74.63-3.7-2.68-2.61 3.71-.54L8 1.5z" />
                    </svg>
                  ))}
                </div>

                <p
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 15,
                    color: "#1a1a1a",
                    lineHeight: 1.75,
                    marginBottom: 28,
                  }}
                >
                  "{r.text}"
                </p>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                  <div>
                    <p
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#0a0a0a",
                        marginBottom: 2,
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {r.name}
                    </p>
                  </div>
                </div>
              </div>
            </RevealUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Why MrFone — Trust Blocks
// ─────────────────────────────────────────────────────────────────────────────
function WhyMrFone() {
  const blocks = [
    {
      n: "01",
      title: "100% Genuine Devices",
      desc: "Every iPhone, Samsung, and budget device is sourced authentically. No grey imports. No refurbished-sold-as-new.",
    },
    {
      n: "02",
      title: "Multi-Point Quality Check",
      desc: "Each pre-owned device passes our internal inspection covering screen, battery, camera, and connectivity.",
    },
    {
      n: "03",
      title: "Best Market Pricing",
      desc: "We benchmarked against every competitor in Koduvally. You'll find the best value for money here, guaranteed.",
    },
    {
      n: "04",
      title: "Exchange Available",
      desc: "Trade in your current phone at a fair price. Transparent valuation, no lowballing.",
    },
    {
      n: "05",
      title: "Transparent Deals",
      desc: "What you see is what you pay. No hidden fees, activation charges, or last-minute surprises.",
    },
    {
      n: "06",
      title: "After-Sale Support",
      desc: "We don't disappear after you pay. Reach us on WhatsApp or visit the store for any post-sale concerns.",
    },
  ];

  return (
    <section id="why" style={{ background: "#ffffff", padding: "96px 0" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        <RevealUp>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginBottom: 52,
              flexWrap: "wrap",
              gap: 20,
            }}
          >
            <div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#71717a",
                  fontFamily: "'Inter', sans-serif",
                  display: "block",
                  marginBottom: 14,
                }}
              >
                05 — Our Promise
              </span>
              <h2
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "clamp(28px, 4vw, 48px)",
                  fontWeight: 800,
                  color: "#0a0a0a",
                  letterSpacing: "-0.03em",
                  lineHeight: 1.1,
                }}
              >
                Why MrFone
              </h2>
            </div>
          </div>
        </RevealUp>

        <div className="trust-grid">
          {blocks.map((b, i) => (
            <RevealUp key={b.n} delay={i * 60}>
              <div className="trust-block" style={{ background: "#ffffff", height: "100%" }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.12em",
                    color: "#d4d4d8",
                    fontFamily: "'Inter', sans-serif",
                    display: "block",
                    marginBottom: 20,
                  }}
                >
                  {b.n}
                </span>
                <h3
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 17,
                    fontWeight: 700,
                    color: "#0a0a0a",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.3,
                    marginBottom: 12,
                  }}
                >
                  {b.title}
                </h3>
                <p
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 13,
                    color: "#71717a",
                    lineHeight: 1.7,
                  }}
                >
                  {b.desc}
                </p>
              </div>
            </RevealUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Services
// ─────────────────────────────────────────────────────────────────────────────
function Services() {
  const items = [
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" style={{ width: 28, height: 28 }}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
        </svg>
      ),
      title: "Phone Exchange",
      desc: "Bring your old device and trade up. We offer the highest exchange value in Koduvally.",
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" style={{ width: 28, height: 28 }}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
        </svg>
      ),
      title: "Buy & Sell",
      desc: "Purchase or sell any smartphone model. Fair prices on both sides of the transaction.",
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" style={{ width: 28, height: 28 }}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M9 3.75H6.912a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H15M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859M12 3v8.25m0 0l-3-3m3 3l3-3" />
        </svg>
      ),
      title: "Accessories",
      desc: "Premium earbuds, chargers, power banks, and more — curated for quality.",
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" style={{ width: 28, height: 28 }}>
          <path strokeLinecap="square" strokeLinejoin="miter" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
      ),
      title: "Cases & Protection",
      desc: "Screen guards, rugged cases, and protective gear for every device we stock.",
    },
  ];

  return (
    <section id="services" style={{ background: "#0a0a0a", padding: "96px 0" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        <RevealUp>
          <div style={{ marginBottom: 52 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#52525b",
                fontFamily: "'Inter', sans-serif",
                display: "block",
                marginBottom: 14,
              }}
            >
              06 — What We Offer
            </span>
            <h2
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "clamp(28px, 4vw, 48px)",
                fontWeight: 800,
                color: "#ffffff",
                letterSpacing: "-0.03em",
                lineHeight: 1.1,
              }}
            >
              Our Services
            </h2>
          </div>
        </RevealUp>

        <div className="services-grid">
          {items.map((s, i) => (
            <RevealUp key={s.title} delay={i * 70}>
              <div
                className="service-block"
                style={{ background: "#111111", height: "100%" }}
              >
                <div
                  className="service-icon"
                  style={{ color: "#71717a", marginBottom: 24 }}
                >
                  {s.icon}
                </div>
                <h3
                  className="service-title"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#ffffff",
                    letterSpacing: "-0.02em",
                    marginBottom: 10,
                  }}
                >
                  {s.title}
                </h3>
                <p
                  className="service-desc"
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 13,
                    color: "#71717a",
                    lineHeight: 1.7,
                  }}
                >
                  {s.desc}
                </p>
              </div>
            </RevealUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// About
// ─────────────────────────────────────────────────────────────────────────────
function About() {
  return (
    <section id="about" style={{ background: "#ffffff", padding: "96px 0" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        <div className="about-split">
          {/* Left — image */}
          <RevealImg
            src={IMG.about}
            alt="MrFone Store"
            className="min-h-[400px] md:min-h-[600px]"
          />

          {/* Right — text */}
          <RevealUp delay={100}>
            <div
              style={{
                background: "#0a0a0a",
                padding: "clamp(40px, 5vw, 72px)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                minHeight: 400,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#52525b",
                  fontFamily: "'Inter', sans-serif",
                  display: "block",
                  marginBottom: 24,
                }}
              >
                07 — About MrFone
              </span>
              <h2
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "clamp(24px, 3.5vw, 40px)",
                  fontWeight: 800,
                  color: "#ffffff",
                  letterSpacing: "-0.03em",
                  lineHeight: 1.15,
                  marginBottom: 24,
                }}
              >
                Built on Trust.
                <br />
                Driven by
                <br />
                <span style={{ color: "#52525b" }}>Transparency.</span>
              </h2>
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 14,
                  color: "#71717a",
                  lineHeight: 1.8,
                  marginBottom: 20,
                }}
              >
                MrFone is Koduvally's most trusted smartphone destination. We opened our doors with one mission: make premium smartphones accessible to every budget, without compromising on honesty or quality.
              </p>
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 14,
                  color: "#71717a",
                  lineHeight: 1.8,
                  marginBottom: 40,
                }}
              >
                Whether you're a first-time smartphone buyer or upgrading to the latest flagship, our team provides expert guidance, transparent pricing, and genuine devices — every time.
              </p>

              <div className="about-stats">
                {[
                  { n: "50000+", l: "Devices Sold" },
                  { n: "4+", l: "Years Running" },
                  { n: "100%", l: "Genuine Stock" },
                  { n: "4.9★", l: "Avg. Rating" },
                ].map((s) => (
                  <div
                    key={s.l}
                    style={{
                      padding: "24px 20px",
                      background: "#0d0d0d",
                    }}
                  >
                    <p
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: 24,
                        fontWeight: 800,
                        color: "#ffffff",
                        letterSpacing: "-0.03em",
                        marginBottom: 4,
                      }}
                    >
                      {s.n}
                    </p>
                    <p
                      style={{
                        fontSize: 10,
                        letterSpacing: "0.15em",
                        textTransform: "uppercase",
                        color: "#52525b",
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      {s.l}
                    </p>
                  </div>
                ))}
              </div>

              <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="btn-outline" style={{ alignSelf: "flex-start" }}>
                Connect With Us
              </a>
            </div>
          </RevealUp>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Contact
// ─────────────────────────────────────────────────────────────────────────────
/** The strip at the bottom of the home page and the shop pages. */
function SiteFooter({ onNav }: { onNav: (id: string) => void }) {
  return (
    <div
      style={{
        borderTop: "1px solid #1a1a1a",
        padding: "28px 32px",
        maxWidth: 1280,
        margin: "0 auto",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 16,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 96,
            height: 96,
            background: "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 9,
            overflow: "hidden",
          }}
        >
          <img
            src={LogoImg}
            alt="MrFone logo"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              filter: "invert(1) brightness(1.2)",
            }}
          />
        </div>
      </div>
      <p
        style={{
          fontSize: 11,
          color: "#3f3f46",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        © {new Date().getFullYear()} MrFone · Koduvally, Kerala
      </p>
      <div style={{ display: "flex", gap: 24 }}>
        {["Store", "Services", "About", "Contact"].map((l) => (
          <button
            key={l}
            style={{
              background: "none",
              border: "none",
              fontSize: 11,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#52525b",
              fontFamily: "'Inter', sans-serif",
              cursor: "pointer",
              fontWeight: 500,
              transition: "color 0.2s",
            }}
            onClick={() => {
              onNav(l.toLowerCase());
            }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#ffffff")}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = "#52525b")}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

function Contact() {
  return (
    <section id="contact" style={{ background: "#0a0a0a", padding: "96px 0 0" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 32px" }}>
        <RevealUp>
          <div style={{ marginBottom: 56 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#52525b",
                fontFamily: "'Inter', sans-serif",
                display: "block",
                marginBottom: 14,
              }}
            >
              08 — Find Us
            </span>
            <h2
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "clamp(28px, 4vw, 48px)",
                fontWeight: 800,
                color: "#ffffff",
                letterSpacing: "-0.03em",
                lineHeight: 1.1,
              }}
            >
              Visit Our Store
            </h2>
          </div>
        </RevealUp>

        <div className="contact-split">
          {/* Left — Info */}
          <RevealUp>
            <div
              style={{
                background: "#111111",
                border: "1px solid #1a1a1a",
                padding: "48px",
                display: "flex",
                flexDirection: "column",
                gap: 0,
              }}
            >
              {[
                {
                  label: "Address",
                  value: "Ground Floor, OK Tower\nNear Federal Bank, Koduvally\nKerala, India",
                  icon: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" style={{ width: 18, height: 18 }}>
                      <path strokeLinecap="square" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="square" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                  ),
                },
                {
                  label: "Phone",
                  value: PHONE_DISPLAY,
                  href: `tel:${PHONE_RAW}`,
                  icon: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" style={{ width: 18, height: 18 }}>
                      <path strokeLinecap="square" d="M2.25 6.338c0 5.5 3.14 10.284 7.71 12.663a1.5 1.5 0 001.552-.065l1.45-.919a1.5 1.5 0 00.537-1.9l-1.02-2.04a1.5 1.5 0 00-1.836-.72l-.548.183a12.001 12.001 0 01-4.46-4.46l.183-.548a1.5 1.5 0 00-.72-1.836l-2.04-1.02a1.5 1.5 0 00-1.9.537l-.919 1.45a1.5 1.5 0 00-.065 1.552c.09.182.186.36.287.535" />
                    </svg>
                  ),
                },
                {
                  label: "WhatsApp",
                  value: PHONE_DISPLAY,
                  href: WA_LINK,
                  icon: (
                    <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 18, height: 18 }}>
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                  ),
                },
                {
                  label: "Hours",
                  value: "Monday – Saturday\n9:00 AM – 8:00 PM",
                  icon: (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" style={{ width: 18, height: 18 }}>
                      <path strokeLinecap="square" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ),
                },
              ].map((item, i) => (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    gap: 20,
                    padding: "24px 0",
                    borderBottom: i < 3 ? "1px solid #1a1a1a" : "none",
                  }}
                >
                  <div style={{ color: "#52525b", marginTop: 2, flexShrink: 0 }}>{item.icon}</div>
                  <div>
                    <p
                      style={{
                        fontSize: 10,
                        letterSpacing: "0.15em",
                        textTransform: "uppercase",
                        color: "#52525b",
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: 600,
                        marginBottom: 6,
                      }}
                    >
                      {item.label}
                    </p>
                    {item.href ? (
                      <a
                        href={item.href}
                        target={item.href.startsWith("https") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        style={{
                          fontFamily: "'Inter', sans-serif",
                          fontSize: 14,
                          color: "#e4e4e7",
                          fontWeight: 500,
                          textDecoration: "none",
                          whiteSpace: "pre-line",
                          lineHeight: 1.6,
                        }}
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p
                        style={{
                          fontFamily: "'Inter', sans-serif",
                          fontSize: 14,
                          color: "#e4e4e7",
                          fontWeight: 500,
                          whiteSpace: "pre-line",
                          lineHeight: 1.6,
                        }}
                      >
                        {item.value}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              <div style={{ display: "flex", gap: 12, marginTop: 32, flexWrap: "wrap" }}>
                <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ background: "#ffffff", color: "#0a0a0a", borderColor: "#ffffff" }}>
                  <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 14, height: 14, color: "#16a34a" }}>
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  WhatsApp Us
                </a>
                <a href={`tel:${PHONE_RAW}`} className="btn-outline">
                  <svg viewBox="0 0 20 20" fill="currentColor" style={{ width: 14, height: 14 }}>
                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                  </svg>
                  Call Now
                </a>
              </div>
            </div>
          </RevealUp>

          {/* Right — Map */}
          <RevealUp delay={120}>
            <div
              style={{
                position: "relative",
                background: "#111111",
                border: "1px solid #1a1a1a",
                minHeight: 500,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Decorative map */}
              <div
                style={{
                  flex: 1,
                  position: "relative",
                  background: "#0d0d0d",
                  overflow: "hidden",
                }}
              >
                {/* Grid lines simulating map */}
                <svg
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.08 }}
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
                {/* Simulated roads */}
                <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} xmlns="http://www.w3.org/2000/svg">
                  <line x1="0" y1="45%" x2="100%" y2="45%" stroke="#2a2a2a" strokeWidth="10" />
                  <line x1="0" y1="70%" x2="100%" y2="70%" stroke="#222" strokeWidth="4" />
                  <line x1="30%" y1="0" x2="30%" y2="100%" stroke="#222" strokeWidth="4" />
                  <line x1="65%" y1="0" x2="65%" y2="100%" stroke="#2a2a2a" strokeWidth="8" />
                  <line x1="0" y1="20%" x2="100%" y2="20%" stroke="#1a1a1a" strokeWidth="3" />
                  {/* Road labels */}
                  <text x="2%" y="43%" fill="#3a3a3a" fontSize="9" fontFamily="Inter, sans-serif" letterSpacing="1">KODUVALLY MAIN ROAD</text>
                  <text x="67%" y="30%" fill="#3a3a3a" fontSize="9" fontFamily="Inter, sans-serif" letterSpacing="1" writingMode="vertical-rl">FEDERAL BANK ROAD</text>
                </svg>
                {/* Pin */}
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "55%",
                    transform: "translate(-50%, -50%)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      background: "#ffffff",
                      padding: "10px 16px",
                      marginBottom: 6,
                    }}
                  >
                    <p
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: 12,
                        fontWeight: 800,
                        color: "#0a0a0a",
                        letterSpacing: "-0.02em",
                        marginBottom: 2,
                      }}
                    >
                      MrFone
                    </p>
                    <p
                      style={{
                        fontSize: 9,
                        color: "#71717a",
                        fontFamily: "'Inter', sans-serif",
                        letterSpacing: "0.05em",
                      }}
                    >
                      OK Tower, Koduvally
                    </p>
                  </div>
                  <div
                    style={{
                      width: 2,
                      height: 24,
                      background: "#ffffff",
                    }}
                  />
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      background: "#ffffff",
                      borderRadius: "50%",
                    }}
                  />
                </div>
              </div>

              {/* Bottom CTA */}
              <div style={{ padding: "24px 32px", background: "#111111", borderTop: "1px solid #1a1a1a" }}>
                <p
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 13,
                    color: "#71717a",
                    marginBottom: 14,
                  }}
                >
                  Ground Floor, OK Tower · Near Federal Bank · Koduvally
                </p>
                <a
                  href="https://maps.app.goo.gl/FuXzfH6ZhUbJb3S19"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                  style={{ fontSize: 11 }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ width: 14, height: 14 }}>
                    <path strokeLinecap="square" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="square" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                  Open in Google Maps
                </a>
              </div>
            </div>
          </RevealUp>
        </div>
      </div>

      <div style={{ height: 64 }} />
      <SiteFooter onNav={(id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })} />
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Floating WhatsApp
// ─────────────────────────────────────────────────────────────────────────────
function FloatingWA() {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      href={WA_LINK}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "fixed",
        bottom: 28,
        right: 28,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        // No gap while the label is hidden, or the icon sits left of centre.
        gap: hovered ? 10 : 0,
        background: "#0a0a0a",
        color: "#ffffff",
        padding: hovered ? "12px 20px 12px 16px" : "12px 16px",
        border: "1px solid #27272a",
        textDecoration: "none",
        transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        boxShadow: hovered ? "0 8px 32px rgba(0,0,0,0.6)" : "0 4px 16px rgba(0,0,0,0.4)",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
        overflow: "hidden",
      }}
    >
      <svg viewBox="0 0 24 24" fill="#25D366" style={{ width: 20, height: 20, flexShrink: 0 }}>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          fontFamily: "'Inter', sans-serif",
          maxWidth: hovered ? 100 : 0,
          overflow: "hidden",
          whiteSpace: "nowrap",
          transition: "max-width 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          opacity: hovered ? 1 : 0,
        }}
      >
        Chat Now
      </span>
    </a>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Root App
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  /** Section picked on a shop page, scrolled to once the home page is back. */
  const pendingSection = useRef("");

  useEffect(() => {
    if (!pendingSection.current) return;
    document.getElementById(pendingSection.current)?.scrollIntoView();
    pendingSection.current = "";
  }, [hash]);

  const scrollTo = (id: string) => {
    if (id === "laptops") {
      if (window.location.hash === OFFERS_HASH) window.scrollTo({ top: 0, behavior: "smooth" });
      else window.location.hash = OFFERS_HASH;
      return;
    }
    if (window.location.hash.startsWith(OFFERS_HASH)) {
      pendingSection.current = id;
      window.location.hash = "";
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  if (hash === "#/admin" || hash.startsWith("#/admin/") || hash.startsWith("#/admin?")) {
    return (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    );
  }
  if (hash === OFFERS_HASH || hash.startsWith(`${OFFERS_HASH}/`)) {
    return (
      <div style={{ fontFamily: "'Inter', sans-serif" }}>
        <Header onNav={scrollTo} solid />
        <OffersPage laptopId={hash.slice(OFFERS_HASH.length + 1) || undefined} />
        <footer style={{ background: "#0a0a0a" }}>
          <SiteFooter onNav={scrollTo} />
        </footer>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: "#ffffff", overflowX: "hidden" }}>
      {/* Preloader off: it held the page for 3.2s on every visit */}
      {/* <Preloader /> */}
      <Header onNav={scrollTo} />
      <Hero onNav={scrollTo} />
      <OfferBanner />
      <StoreGrid />
      <CustomersGallery />
      <InstagramReels />
      <Testimonials />
      <WhyMrFone />
      <Services />
      <About />
      <Contact />
      <FloatingWA />
      <OfferPopup />
    </div>
  );
}
