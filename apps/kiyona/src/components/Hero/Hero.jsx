import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { ALL_PRODUCTS, HERO_SOCIAL_PROOF } from "../../data/products";
import flagshipImage from "../../assets/images/hero/aaryan-face-cream.webp";
import ProductQuickViewModal from "../ProductQuickViewModal/ProductQuickViewModal";
import { usePwaInstall } from "../../context/PwaInstallContext";
import "./Hero.css";

const ArrowUpRightIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
    <path d="M7 17 17 7M17 7H9M17 7v8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const UserIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
    <circle cx="12" cy="8" r="4" /><path d="M4 20c0-3.8 3.6-6 8-6s8 2.2 8 6" strokeLinecap="round" />
  </svg>
);
const MenuIcon = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
    <path d="M4 7H20M4 12H20M4 17H20" strokeLinecap="round" />
  </svg>
);
const BagIcon = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
    <path d="M5 8h14l1 13H4L5 8Z" strokeLinejoin="round" /><path d="M9 9V6a3 3 0 0 1 6 0v3" strokeLinecap="round" />
  </svg>
);
const StarIcons = () => (
  <span className="hero-star-icons" aria-label="5 out of 5 stars">
    {Array.from({ length: 5 }, (_, index) => <svg key={index} viewBox="0 0 20 20" aria-hidden="true"><path d="m10 1.8 2.45 4.97 5.48.8-3.96 3.86.94 5.45L10 14.3l-4.91 2.58.94-5.45L2.07 7.57l5.48-.8L10 1.8Z" /></svg>)}
  </span>
);

const Hero = ({ onOpenShop }) => {
  const heroRef = useRef(null);
  const productStageRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isInstalled, installOrShowInstructions } = usePwaInstall();
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [cartCount, setCartCount] = useState(() => {
    try { return Number(localStorage.getItem("beautyCartCount") || 0); } catch { return 0; }
  });

  const flagship = {
    id: "aaryan-kunkumadhi-face-cream",
    name: "Aaryan Kunkumadhi Face Cream",
    fullName: "Aaryan Ayurveda Kunkumadhi Face Cream",
    brand: "AARYAN AYURVEDA",
    volume: "30 g",
    price: 0,
    image: flagshipImage,
    description: "A nourishing Ayurvedic face cream for soft, moisturized-looking skin and a naturally radiant feel.",
    benefits: ["Comforting daily moisture", "Leaves skin feeling soft and nourished", "A simple addition to your face-care ritual"],
    howToUse: "Apply a small amount to clean face and neck as part of your skincare routine.",
  };
  const spotlight = ALL_PRODUCTS.find((product) => product.id === "aaryan-anti-acne-serum") || ALL_PRODUCTS[1];
  const hairSerum = ALL_PRODUCTS.find((product) => product.id === "aaryan-hair-serum");

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > Math.min(window.innerHeight * 0.72, 540));
    const syncCartCount = () => {
      try { setCartCount(Number(localStorage.getItem("beautyCartCount") || 0)); } catch { setCartCount(0); }
    };
    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("beauty-cart-updated", syncCartCount);
    updateHeader();
    return () => {
      window.removeEventListener("scroll", updateHeader);
      window.removeEventListener("beauty-cart-updated", syncCartCount);
    };
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-title-line", { y: 34, opacity: 0, duration: 1.05, stagger: 0.1, delay: 0.12, ease: "expo.out" });
        gsap.from(".hero-reveal", { y: 20, opacity: 0, duration: 0.85, stagger: 0.1, delay: 0.18, ease: "power4.out" });
        gsap.fromTo(productStageRef.current, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1.5, delay: 0.12, ease: "expo.out", clearProps: "opacity,visibility" });
        gsap.to(productStageRef.current, {
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: heroRef.current, start: "top top", end: "bottom top", scrub: 0.8 },
        });
        gsap.to(".hero-floating-card", {
          y: -12,
          ease: "none",
          scrollTrigger: { trigger: heroRef.current, start: "top top", end: "bottom top", scrub: 0.8 },
        });
        gsap.to(".hero-product-image", { y: -5, duration: 5.5, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.5 });
        gsap.from(".hero-callout-line", { scaleX: 0, transformOrigin: "left center", duration: 0.8, stagger: 0.12, delay: 0.65, ease: "power3.out" });
      });
    }, heroRef);
    return () => {
      context.revert();
      media.revert();
    };
  }, []);

  const openCart = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("beauty-open-cart"));
  };
  const openAccount = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("kiyoni-open-account"));
  };
  const navigation = [
    { label: "Catalog", href: "#all-products", onClick: onOpenShop },
    { label: "Rituals", href: "#rituals" },
    { label: "Bundles", href: "#bundles" },
    { label: "Story", href: "#about" },
    { label: "Contact", href: "#footer" },
  ];
  const promise = HERO_SOCIAL_PROOF.promise;

  return (
    <section ref={heroRef} id="home" className="aaryan-hero relative min-h-[100svh] overflow-hidden text-[#161210]">
      <div aria-hidden="true" className="hero-grain pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="hero-vignette pointer-events-none absolute inset-0" />

      <header className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-500 ${scrolled ? "border-b border-[#B88616]/20 bg-[#FAF6EE]/90 shadow-[0_10px_35px_rgba(22,18,16,.06)] backdrop-blur-md" : "border-b border-transparent bg-transparent"}`}>
        <div className="mx-auto flex w-[min(calc(100%-32px),1440px)] items-center justify-between py-3 sm:py-4">
          <a href="#home" className="flex items-center gap-2 text-[#161210] no-underline" aria-label="AARYAN Ayurveda Home">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-[#B88616]/45 bg-[#FAF6EE]/70 font-['Cormorant_Garamond',serif] text-lg font-semibold text-[#4A0E12]">AA</span>
            <span className="font-['Cormorant_Garamond',serif] text-[19px] font-semibold leading-none tracking-[.12em]">AARYAN<span className="hidden pl-1 text-[12px] font-normal italic tracking-[.1em] text-[#4A0E12] sm:inline">Ayurveda</span></span>
          </a>
          <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex xl:gap-7">
            {navigation.map((item) => item.onClick ? <button key={item.label} type="button" onClick={item.onClick} className="border-0 bg-transparent p-0 text-[12px] font-medium text-[#161210] transition-colors hover:text-[#4A0E12]">{item.label}</button> : <a key={item.label} href={item.href} className="text-[12px] font-medium text-[#161210] no-underline transition-colors hover:text-[#4A0E12]">{item.label}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            {!isInstalled && (
              <button
                type="button"
                onClick={installOrShowInstructions}
                aria-label="Install AARYAN Ayurveda App"
                className="flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#B88616]/45 bg-[#4A0E12] px-3.5 text-[12px] font-medium text-[#FAF6EE] transition-colors hover:bg-[#34090C]"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}
            <button type="button" onClick={openAccount} aria-label="Customer account" className="hidden h-10 w-10 place-items-center rounded-full border border-[#161210]/15 bg-[#161210] text-[#FAF6EE] transition-colors hover:bg-[#4A0E12] lg:grid"><UserIcon /></button>
            <button type="button" onClick={openCart} aria-label={`Open shopping bag, ${cartCount} items`} className="flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#B88616]/35 bg-[#FFFFFF]/95 px-3 text-[12px] font-medium text-[#161210] transition-colors hover:bg-white"><BagIcon /><span>({cartCount})</span></button>
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full border border-[#B88616]/35 bg-[#FFFFFF]/90 text-[#161210] lg:hidden"><MenuIcon /></button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)} className="fixed inset-0 z-50 bg-[#161210]/45 backdrop-blur-sm lg:hidden">
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} onClick={(event) => event.stopPropagation()} className="ml-auto flex h-full w-[min(84vw,360px)] flex-col justify-between bg-[#FAF6EE] p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#B88616]/25 pb-4"><span className="font-['Cormorant_Garamond',serif] text-xl tracking-wider">AARYAN AYURVEDA</span><button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-full border border-[#B88616]/30 bg-white">×</button></div>
              <nav className="mt-7 flex flex-col gap-5">{navigation.map((item) => item.onClick ? <button key={item.label} type="button" onClick={() => { setMenuOpen(false); item.onClick(); }} className="text-left text-[#161210]">Catalog</button> : <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)} className="text-[#161210] no-underline">{item.label}</a>)}</nav>
              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#B88616]/25 pt-5">
                <span className="rounded-full border border-[#B88616]/25 bg-white px-4 py-2 text-xs font-semibold tracking-widest text-[#4A0E12]">LKR</span>
                <button type="button" onClick={openAccount} className="flex items-center gap-2 rounded-full border border-[#B88616]/25 bg-white px-4 py-2 text-sm text-[#161210]"><UserIcon /> My account</button>
                {!isInstalled && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      installOrShowInstructions();
                    }}
                    className="flex items-center gap-2 rounded-full bg-[#4A0E12] px-4 py-2 text-sm font-medium text-[#FAF6EE]"
                  >
                    Install App
                  </button>
                )}
              </div>
            </div>
            <button type="button" onClick={openCart} className="h-12 rounded-full bg-[#161210] text-sm font-medium text-[#FAF6EE]">Open bag ({cartCount})</button>
          </motion.div>
        </motion.div>}
      </AnimatePresence>

      <div className="hero-shell relative z-10 mx-auto flex min-h-[100svh] w-[min(calc(100%-32px),1440px)] flex-col pt-[76px] lg:pt-28">
        <div className="hero-main grid flex-1 grid-cols-1 items-center lg:grid-cols-12">
          <div className="hero-copy relative z-20 order-1 lg:col-span-4">
            <p className="hero-reveal m-0 text-[9px] font-semibold uppercase tracking-[.22em] text-[#4A0E12] sm:text-[10px]">AARYAN AYURVEDA · SRI LANKA</p>
            <h1 className="hero-title m-0 max-w-none pr-3 pb-1 font-['Cormorant_Garamond',serif] text-[clamp(2.2rem,9.2vw,3.4rem)] font-light uppercase leading-[1.02] tracking-[-0.03em] text-[#161210] lg:max-w-[12ch] lg:text-[clamp(3.1rem,4.7vw,5.15rem)] lg:leading-[0.98]">
              <span className="hero-title-line block">KUNKUMADHI</span><em className="hero-title-line block pt-0.5 font-normal normal-case text-[#4A0E12]">Face Cream</em><span className="hero-title-line block font-normal tracking-[.14em]">RITUAL</span>
            </h1>
            <p className="hero-reveal mt-2 max-w-[34ch] text-[12px] leading-[1.55] text-[#493C30] sm:text-[13px]">A nourishing Ayurvedic ritual for soft, comforted skin and a naturally radiant feel.</p>
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .98 }} type="button" onClick={onOpenShop} className="hero-catalog group mt-3 inline-flex items-center gap-3 rounded-full border border-[#B88616]/40 bg-[#FAF6EE]/85 py-1 pl-5 pr-1 text-[12px] font-semibold text-[#161210] shadow-[0_12px_32px_rgba(43,26,15,.12)] backdrop-blur transition hover:bg-white sm:mt-4">
              <span>View catalog</span><span className="grid h-9 w-9 place-items-center rounded-full bg-[#161210] text-[#FAF6EE] transition-transform duration-300 group-hover:rotate-45"><ArrowUpRightIcon /></span>
            </motion.button>
          </div>

          <div className="hero-stage-wrap relative order-2 flex items-center justify-center lg:col-span-5">
            <div aria-hidden="true" className="hero-spotlight absolute inset-0" />
            <div ref={productStageRef} className="hero-product-stage relative z-10 flex w-full items-center justify-center">
              <div aria-hidden="true" className="hero-ground absolute bottom-[6%] left-1/2 h-8 w-[72%] -translate-x-1/2 rounded-full" />
              <button type="button" onClick={() => setQuickViewProduct(flagship)} aria-label={`View ${flagship.name}`} className="relative z-10 flex h-full w-full cursor-pointer items-center justify-center border-0 bg-transparent p-0">
                <img src={flagship.image} alt={flagship.fullName} className="hero-product-image h-[min(43vh,430px)] w-[112%] max-w-[520px] object-contain drop-shadow-[0_24px_38px_rgba(43,26,15,.22)] lg:h-auto lg:w-[46vw] lg:max-w-[740px] xl:max-w-[820px]" />
              </button>
              <div className="hero-callout hero-callout-left pointer-events-none absolute z-20 hidden items-center gap-2 whitespace-nowrap text-[10px] font-medium tracking-wide text-[#1D1612] xl:flex"><span>Nourishing daily moisture</span><span className="hero-callout-line h-px w-14 bg-[#6E5225]/55"/><i className="gold-hotspot-ring h-2 w-2 rounded-full border border-[#B88616] bg-[#D8B152]" /></div>
              <div className="hero-callout hero-callout-right pointer-events-none absolute z-20 hidden items-center gap-2 whitespace-nowrap text-[10px] font-medium tracking-wide text-[#1D1612] xl:flex"><i className="gold-hotspot-ring h-2 w-2 rounded-full border border-[#B88616] bg-[#D8B152]"/><span className="hero-callout-line h-px w-14 bg-[#6E5225]/55"/><span>30 g Kunkumadhi face cream</span></div>
              <div className="hero-mobile-chips pointer-events-none absolute inset-x-0 z-20 flex justify-between px-1 lg:hidden"><span className="hero-chip"><i className="gold-hotspot-ring"/>Botanical comfort</span><span className="hero-chip"><i className="gold-hotspot-ring"/>30 g · Face ritual</span></div>
            </div>
          </div>

          <aside className="hero-hair hero-reveal relative z-20 order-3 hidden justify-self-end lg:col-span-3 lg:block">
            <button type="button" onClick={() => setQuickViewProduct(hairSerum)} className="group w-[190px] rounded-[26px] border border-white/75 bg-white/75 p-3 text-left shadow-[0_20px_55px_rgba(42,29,18,.12)] backdrop-blur-md transition-transform duration-500 hover:-translate-y-1">
              <span className="block px-2 pt-2 text-[9px] font-semibold uppercase tracking-[.2em] text-[#4A0E12]">The hair ritual</span>
              <div className="mt-2 grid h-48 place-items-center overflow-hidden rounded-[19px] border border-[#E7DDD0] bg-[radial-gradient(ellipse_at_center,#FFFFFF_0%,#F5EFE4_100%)] p-3"><img src={hairSerum?.image} alt={hairSerum?.fullName || "Aaryan Hair Serum"} className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04]" /></div>
              <span className="flex items-center justify-between px-2 pb-1 pt-3 font-['Cormorant_Garamond',serif] text-lg text-[#161210]">Hair Serum <ArrowUpRightIcon className="h-4 w-4 text-[#B88616]" /></span>
            </button>
            <span className="hero-badge grid h-9 w-9 place-items-center rounded-full bg-[#161210] text-[#FAF6EE]"><ArrowUpRightIcon /></span>
          </aside>
        </div>

        <div className="hero-mobile-carousel lg:hidden" aria-label="Editorial product highlights">
          <div className="hero-carousel-track">
            <article className="hero-mobile-card hero-mobile-rating snap-start">
              <div className="flex items-center gap-2"><span className="font-['Cormorant_Garamond',serif] text-[34px] leading-none text-[#9B741F]">4.9</span><div><StarIcons /><span className="text-[9px] text-[#62584C]">{HERO_SOCIAL_PROOF.ratingLabel}</span></div></div>
              <p>Rooted in Sri Lankan Ayurveda. Made for your daily ritual.</p>
            </article>
            <button type="button" onClick={() => setQuickViewProduct(spotlight)} className="hero-mobile-card hero-mobile-acne snap-start">
              <span className="text-[8px] font-semibold uppercase tracking-[.18em] text-[#4A0E12]">New Formula · Acne Defense</span><span className="font-['Cormorant_Garamond',serif] text-xl text-[#161210]">Clearer-feeling skin</span>
              <img src={spotlight.image} alt={spotlight.fullName} />
            </button>
            <button type="button" onClick={() => setQuickViewProduct(hairSerum)} className="hero-mobile-card hero-mobile-hair snap-start">
              <span className="text-[8px] font-semibold uppercase tracking-[.18em] text-[#4A0E12]">The hair ritual</span><span className="font-['Cormorant_Garamond',serif] text-xl text-[#161210]">Hair Serum</span>
              <img src={hairSerum?.image} alt={hairSerum?.fullName || "Aaryan Hair Serum"} />
            </button>
          </div>
          <div className="hero-carousel-dots" aria-hidden="true"><i/><i/><i/></div>
        </div>

        <div className="hero-desktop-footer relative z-20 mt-2 hidden items-end gap-5 pb-8 lg:grid lg:grid-cols-12">
          <article className="hero-floating-card hero-rating-card rounded-[28px] border border-[#B88616]/25 bg-[#FAF6EE]/92 p-5 shadow-[0_18px_48px_rgba(22,18,16,.11)] backdrop-blur-md lg:col-span-4">
            <div className="flex items-center gap-3"><span className="font-['Cormorant_Garamond',serif] text-[48px] leading-none text-[#9B741F]">4.9</span><div><StarIcons /><span className="text-[10px] font-medium text-[#493C30]">{HERO_SOCIAL_PROOF.ratingLabel}</span></div></div>
            <div className="mt-3 flex items-center gap-3"><div className="hero-seals" aria-hidden="true"><i>AA</i><i>AY</i><b>+</b></div><p className="m-0 max-w-[31ch] text-[10px] leading-[1.55] text-[#493C30]">{promise}</p></div>
          </article>
          <div className="lg:col-span-4" />
          <article className="hero-floating-card hero-acne-card relative flex min-h-[142px] items-center gap-3 overflow-visible rounded-[24px] border border-[#B88616]/25 bg-[#FAF6EE]/92 p-5 shadow-[0_18px_48px_rgba(22,18,16,.11)] backdrop-blur-md lg:col-span-4">
            <button type="button" onClick={() => setQuickViewProduct(spotlight)} aria-label={`View ${spotlight.name}`} className="hero-acne-image absolute -top-12 right-4 grid h-[154px] w-[106px] cursor-pointer place-items-center border-0 bg-transparent p-1 lg:-top-16 lg:right-5 lg:h-[176px] lg:w-[120px]"><img src={spotlight.image} alt={spotlight.fullName} className="h-full w-full object-contain mix-blend-multiply drop-shadow-[0_14px_12px_rgba(22,18,16,.24)]" /></button>
            <div className="min-w-0 flex-1 pr-[98px]"><span className="text-[9px] font-semibold uppercase tracking-[.2em] text-[#4A0E12]">New Formula</span><h2 className="mb-1 mt-1 font-['Cormorant_Garamond',serif] text-xl leading-tight text-[#161210]">Acne Defense</h2><p className="m-0 line-clamp-2 text-[10px] leading-relaxed text-[#493C30]">Salicylic 2% serum for a clear, balanced-looking complexion.</p></div>
            <button type="button" aria-label="Explore Acne Defense serum" onClick={() => setQuickViewProduct(spotlight)} className="hero-badge absolute bottom-4 right-4 grid h-9 w-9 place-items-center rounded-full border-0 bg-[#161210] text-[#FAF6EE]"><ArrowUpRightIcon /></button>
          </article>
        </div>
      </div>

      <ProductQuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </section>
  );
};

export default Hero;
