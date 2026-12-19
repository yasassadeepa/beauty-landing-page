import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { AnimatePresence, motion } from "framer-motion";
import { ALL_PRODUCTS, HERO_SLIDES, formatLkr } from "../../data/products";
import ProductQuickViewModal from "../ProductQuickViewModal/ProductQuickViewModal";

const ArrowUpRightIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className}>
    <path d="M7 17L17 7M17 7H9M17 7V15" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const UserIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-3.8 3.6-6 8-6s8 2.2 8 6" strokeLinecap="round" />
  </svg>
);

const MenuIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M4 7H20M4 12H20M4 17H20" strokeLinecap="round" />
  </svg>
);

const Hero = ({ onOpenShop }) => {
  const heroRef = useRef(null);
  const floatStageRef = useRef(null);
  const [activeDot, setActiveDot] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [cartCount, setCartCount] = useState(() => {
    try {
      return Number(localStorage.getItem("beautyCartCount") || 0);
    } catch {
      return 0;
    }
  });

  const activeSlide = HERO_SLIDES[activeDot] || HERO_SLIDES[0];
  const activeProduct =
    ALL_PRODUCTS.find((p) => p.id === activeSlide.productId) || ALL_PRODUCTS[0];
  const nextProduct = ALL_PRODUCTS[(activeDot + 1) % ALL_PRODUCTS.length];

  useEffect(() => {
    const syncCartCount = () => {
      try {
        setCartCount(Number(localStorage.getItem("beautyCartCount") || 0));
      } catch {
        setCartCount(0);
      }
    };
    window.addEventListener("beauty-cart-updated", syncCartCount);
    return () => window.removeEventListener("beauty-cart-updated", syncCartCount);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.registerPlugin(SplitText);
      const motionAllowed = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (motionAllowed) {
        gsap.from(".hero-stagger:not(.hero-title)", {
          y: 36,
          opacity: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
        });
      }

      const title = heroRef.current?.querySelector(".hero-title");
      if (title && motionAllowed) {
        const splitTitle = new SplitText(title, { type: "lines", mask: "lines" });
        gsap.from(splitTitle.lines, {
          yPercent: 110,
          opacity: 0,
          duration: 1,
          stagger: 0.12,
          delay: 0.1,
          ease: "power4.out",
        });
      }

      if (floatStageRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.to(floatStageRef.current, {
          y: -14,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const openCart = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("beauty-open-cart"));
  };

  const openAccount = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("kiyoni-open-account"));
  };

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative min-h-[100svh] w-full overflow-hidden bg-[radial-gradient(ellipse_at_62%_42%,#ffffff_0%,#f7eed9_36%,#ead7ae_72%,#d6b97c_100%)] text-[#2b1a0f]"
    >
      {/* Warm Ambient Radial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/3 z-[1] h-[420px] w-[420px] rounded-full bg-[#c8962e]/15 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-10 z-[1] h-[460px] w-[460px] rounded-full bg-[#a87018]/20 blur-[120px]"
      />

      {/* ==================== Top Floating Header ==================== */}
      <header className="relative z-40 mx-auto flex w-[min(calc(100%-32px),1380px)] items-center justify-between pt-5 sm:pt-7">
        <a
          href="#home"
          className="flex items-center gap-3 no-underline text-[#2b1a0f]"
          aria-label="AARYAN Ayurveda Home"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#c8962e]/40 bg-white/80 shadow-sm backdrop-blur-md">
            <span className="font-['Cormorant_Garamond',serif] text-xl font-semibold tracking-wider text-[#b8821e]">
              AA
            </span>
          </div>
          <div>
            <span className="block font-['Cormorant_Garamond',serif] text-[24px] font-semibold uppercase leading-none tracking-[0.08em] text-[#2b1a0f]">
              AARYAN
            </span>
            <small className="block font-['Cormorant_Garamond',serif] italic text-[15px] leading-none text-[#8a5d19]">
              ayurveda
            </small>
          </div>
        </a>

        {/* Center Dot-Separated Nav */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-7 rounded-full border border-[#c8962e]/25 bg-white/65 px-7 py-2.5 shadow-[0_8px_30px_rgba(43,26,15,0.06)] backdrop-blur-md"
        >
          <button
            type="button"
            onClick={onOpenShop}
            className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-medium text-[#2b1a0f] transition hover:text-[#b8821e]"
          >
            • Catalog
          </button>
          <a href="#rituals" className="text-[13px] font-medium text-[#2b1a0f] no-underline transition hover:text-[#b8821e]">
            • Rituals
          </a>
          <a href="#bundles" className="text-[13px] font-medium text-[#2b1a0f] no-underline transition hover:text-[#b8821e]">
            • Bundles
          </a>
          <a href="#about" className="text-[13px] font-medium text-[#2b1a0f] no-underline transition hover:text-[#b8821e]">
            • Story
          </a>
          <a href="#footer" className="text-[13px] font-medium text-[#2b1a0f] no-underline transition hover:text-[#b8821e]">
            • Contact
          </a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openAccount}
            aria-label="Customer Account"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#2b1a0f]/15 bg-[#2b1a0f] text-[#faf6ee] shadow-sm transition hover:bg-[#422817]"
          >
            <UserIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={openCart}
            className="flex h-10 cursor-pointer items-center gap-2.5 rounded-full border border-[#c8962e]/30 bg-white/85 px-4 text-[13px] font-medium text-[#2b1a0f] shadow-sm backdrop-blur-md transition hover:bg-white"
          >
            <span className="hidden sm:inline text-[#8a5d19]">LKR</span>
            <span className="hidden sm:inline text-[#c8962e]/40">|</span>
            <span>Cart ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#c8962e]/30 bg-white/85 text-[#2b1a0f] lg:hidden"
          >
            <MenuIcon />
          </button>
        </div>
      </header>

      {/* ==================== Mobile Menu Drawer ==================== */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs lg:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-72 flex-col justify-between bg-[#faf6ee] p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#c8962e]/25 pb-4">
                  <span className="font-['Cormorant_Garamond',serif] text-xl font-semibold tracking-wider text-[#2b1a0f]">
                    AARYAN AYURVEDA
                  </span>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="h-8 w-8 rounded-full border border-[#c8962e]/30 bg-white text-sm"
                  >
                    ✕
                  </button>
                </div>
                <nav className="mt-6 flex flex-col gap-4 text-sm font-medium">
                  <button type="button" onClick={() => { setMenuOpen(false); onOpenShop(); }} className="text-left bg-transparent border-0 p-0 text-[#2b1a0f]">
                    Full Catalog
                  </button>
                  <a href="#shop" onClick={() => setMenuOpen(false)} className="text-[#2b1a0f] no-underline">Signature Collection</a>
                  <a href="#about" onClick={() => setMenuOpen(false)} className="text-[#2b1a0f] no-underline">Our Heritage</a>
                  <a href="#distributor" onClick={() => setMenuOpen(false)} className="text-[#2b1a0f] no-underline">Become a Distributor</a>
                  <button type="button" onClick={openAccount} className="text-left bg-transparent border-0 p-0 text-[#2b1a0f]">
                    My Account &amp; Orders
                  </button>
                </nav>
              </div>
              <button
                type="button"
                onClick={openCart}
                className="h-11 w-full rounded-full bg-[#2b1a0f] text-xs font-semibold uppercase tracking-widest text-[#faf6ee]"
              >
                Open Cart ({cartCount})
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== Main Luxury Hero Stage ==================== */}
      <div className="relative z-20 mx-auto flex min-h-[calc(100svh-88px)] w-[min(calc(100%-32px),1380px)] flex-col justify-between pb-7 pt-6 lg:pt-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#c8962e]/35 bg-white/75 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8a5d19] backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c8962e]" />
              Pure Sri Lankan Ayurveda
            </div>

            <h1 className="hero-stagger hero-title m-0 font-['Cormorant_Garamond',serif] text-[clamp(44px,4.8vw,74px)] font-light uppercase leading-[0.96] tracking-[-0.03em] text-[#2b1a0f]">
              AARYAN — YOUR{" "}
              <span className="inline-flex items-center gap-2.5">
                DAILY
                <span className="inline-flex h-11 w-16 overflow-hidden rounded-full border border-[#c8962e]/40 bg-white/90 p-1 shadow-sm align-middle">
                  <img
                    src={activeProduct.image}
                    alt={activeProduct.name}
                    className="h-full w-full object-contain"
                  />
                </span>
              </span>{" "}
              <span className="italic font-normal text-[#8a5d19]">AYURVEDIC</span>{" "}
              GLOW
            </h1>

            <p className="hero-stagger m-0 max-w-md text-[14.5px] leading-[1.6] text-[#5a3f28]">
              {activeProduct.description}
            </p>

            {/* Pill CTA ("View catalog ↗") */}
            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onOpenShop}
                className="group inline-flex cursor-pointer items-center gap-4 rounded-full border border-[#c8962e]/35 bg-white/90 py-1.5 pl-6 pr-1.5 text-[13.5px] font-semibold text-[#2b1a0f] shadow-[0_12px_32px_rgba(43,26,15,0.1)] backdrop-blur-md transition hover:bg-white"
              >
                <span>View catalog</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2b1a0f] text-[#faf6ee] transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRightIcon className="h-4 w-4" />
                </span>
              </motion.button>

              <button
                type="button"
                onClick={() => setQuickViewProduct(activeProduct)}
                className="cursor-pointer rounded-full border border-[#2b1a0f]/20 bg-transparent px-5 py-3 text-[12.5px] font-semibold text-[#2b1a0f] transition hover:bg-white/60"
              >
                Inspect {activeProduct.volume} • {formatLkr(activeProduct.price)}
              </button>
            </div>
          </div>

          {/* Center Monumental Product Stage with Hotspots */}
          <div className="relative lg:col-span-5 flex items-center justify-center py-4">
            <div
              ref={floatStageRef}
              className="relative flex h-[340px] w-full max-w-[440px] items-center justify-center sm:h-[430px]"
            >
              {/* Soft Golden Halo */}
              <div
                aria-hidden="true"
                className="absolute h-72 w-72 rounded-full bg-gradient-to-tr from-[#c8962e]/30 via-[#fff7e2]/70 to-transparent blur-2xl sm:h-96 sm:w-96"
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProduct.id}
                  initial={{ opacity: 0, scale: 0.9, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -14 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setQuickViewProduct(activeProduct)}
                  className="relative z-10 cursor-pointer mix-blend-multiply"
                >
                  <img
                    src={activeProduct.image}
                    alt={activeProduct.fullName}
                    className="h-[300px] w-auto rounded-[28px] object-contain mix-blend-multiply drop-shadow-[0_28px_45px_rgba(43,26,15,0.22)] sm:h-[390px]"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Hotspot 1: Left */}
              <div className="hidden sm:flex absolute left-0 top-[58%] z-20 items-center gap-2">
                <div className="rounded-full border border-[#c8962e]/35 bg-white/85 px-3 py-1.5 text-[11px] font-medium text-[#2b1a0f] shadow-sm backdrop-blur-md">
                  {activeProduct.id === "aaryan-kunkumadhi-face-cream"
                    ? "Heritage Kunkumadhi Formula"
                    : "Ayurvedic Formula"}
                </div>
                <div className="h-px w-8 bg-[#c8962e]/60" />
                <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                  <span className="gold-hotspot-ring absolute h-full w-full rounded-full bg-[#c8962e]" />
                  <span className="h-2.5 w-2.5 rounded-full border-2 border-white bg-[#c8962e] shadow" />
                </span>
              </div>

              {/* Hotspot 2: Right */}
              <div className="hidden sm:flex absolute right-0 top-[26%] z-20 items-center gap-2">
                <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                  <span className="gold-hotspot-ring absolute h-full w-full rounded-full bg-[#c8962e]" />
                  <span className="h-2.5 w-2.5 rounded-full border-2 border-white bg-[#c8962e] shadow" />
                </span>
                <div className="h-px w-8 bg-[#c8962e]/60" />
                <div className="rounded-full border border-[#c8962e]/35 bg-white/85 px-3 py-1.5 text-[11px] font-medium text-[#2b1a0f] shadow-sm backdrop-blur-md">
                  {activeProduct.id === "aaryan-kunkumadhi-face-cream"
                    ? "Mirror-Gold Apothecary Jar"
                    : "Explore the Collection"}
                </div>
              </div>
            </div>
          </div>

          {/* Top-Right Floating Next Product Stack */}
          <div className="hidden lg:flex lg:col-span-2 flex-col items-end justify-start">
            <motion.button
              whileHover={{ y: -4 }}
              type="button"
              onClick={() => setActiveDot((prev) => (prev + 1) % HERO_SLIDES.length)}
              className="group cursor-pointer rounded-3xl border border-[#c8962e]/30 bg-white/80 p-3 text-left shadow-[0_16px_40px_rgba(43,26,15,0.08)] backdrop-blur-md transition"
            >
              <div className="h-28 w-28 overflow-hidden rounded-2xl bg-[#faf6ee] p-2">
                <img
                  src={nextProduct.image}
                  alt={nextProduct.name}
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                <span className="text-[11px] font-semibold text-[#2b1a0f] truncate max-w-[90px]">
                  {nextProduct.name.replace("Aaryan ", "")}
                </span>
                <ArrowUpRightIcon className="h-3.5 w-3.5 text-[#b8821e]" />
              </div>
            </motion.button>
          </div>
        </div>

        {/* ==================== Bottom Glassmorphic Bento Strip ==================== */}
        <div className="mt-6 grid grid-cols-1 items-end gap-4 md:grid-cols-12">
          {/* Bottom-Left Review Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            className="md:col-span-5 lg:col-span-4 rounded-[26px] border border-[#c8962e]/25 bg-white/82 p-5 shadow-[0_18px_45px_rgba(43,26,15,0.08)] backdrop-blur-md"
          >
            <div className="flex items-baseline gap-2.5">
              <span className="font-['Cormorant_Garamond',serif] text-4xl font-semibold text-[#8a5d19]">
                4.9
              </span>
              <span className="text-xs font-medium text-[#5a3f28]">sample rating · replace before launch</span>
            </div>
            <div className="mt-3 flex items-center">
              {["NS", "AK", "DM", "PR"].map((initials, i) => (
                <div
                  key={initials}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#e8d5a7] to-[#c8962e] text-[11px] font-bold text-[#2b1a0f] ${
                    i > 0 ? "-ml-2.5" : ""
                  }`}
                >
                  {initials}
                </div>
              ))}
              <div className="-ml-2.5 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#2b1a0f] text-xs font-bold text-[#faf6ee]">
                +
              </div>
            </div>
            <p className="mb-0 mt-3 text-[12px] leading-[1.45] text-[#5a3f28]">
              Our customers love pure Sri Lankan Ayurveda, visible skin clarity, and genuine botanical care.
            </p>
          </motion.div>

          {/* Center Slide Dots */}
          <div className="md:col-span-2 lg:col-span-4 flex items-center justify-center gap-2 py-2">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveDot(idx)}
                aria-label={`Show ${slide.productName}`}
                className={`h-2 cursor-pointer rounded-full border-0 transition-all duration-300 ${
                  idx === activeDot ? "w-8 bg-[#2b1a0f]" : "w-2 bg-[#2b1a0f]/25 hover:bg-[#2b1a0f]/50"
                }`}
              />
            ))}
          </div>

          {/* Bottom-Right Feature Spotlight Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6 }}
            className="md:col-span-5 lg:col-span-4 flex items-center justify-between gap-4 rounded-[26px] border border-[#c8962e]/25 bg-white/85 p-5 shadow-[0_18px_45px_rgba(43,26,15,0.08)] backdrop-blur-md"
          >
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-full border border-[#c8962e]/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8a5d19]">
                New Edition
              </span>
              <h2 className="mb-1 mt-2 font-['Cormorant_Garamond',serif] text-2xl font-medium leading-tight text-[#2b1a0f]">
                {activeProduct.name.replace("Aaryan ", "")}
              </h2>
              <p className="m-0 text-[11.5px] leading-snug text-[#5a3f28] line-clamp-2">
                {activeSlide.subtitle}
              </p>
              <button
                type="button"
                onClick={() => setQuickViewProduct(activeProduct)}
                className="mt-3 inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border-0 bg-[#2b1a0f] px-3.5 text-[11px] font-semibold text-[#faf6ee] transition hover:bg-[#4a2e1c]"
              >
                <span>Explore Ritual</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#faf6ee] p-2">
              <img
                src={activeProduct.image}
                alt={activeProduct.name}
                className="h-full w-full object-contain"
              />
            </div>
          </motion.div>
        </div>
      </div>

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
};

export default Hero;
