import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { ALL_PRODUCTS, HERO_SOCIAL_PROOF } from "../../data/products";
import flagshipImage from "../../assets/images/hero/aaryan-face-cream.webp";
import ProductQuickViewModal from "../ProductQuickViewModal/ProductQuickViewModal";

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

const Hero = ({ onOpenShop }) => {
  const heroRef = useRef(null);
  const productStageRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [cartCount, setCartCount] = useState(() => {
    try { return Number(localStorage.getItem("beautyCartCount") || 0); } catch { return 0; }
  });

  const flagship = {
    id: "aaryan-kumkumadhi-face-cream",
    name: "Aaryan Kumkumadhi Face Cream",
    fullName: "Aaryan Ayurveda Kumkumadhi Face Cream",
    brand: "AARYAN AYURVEDA",
    volume: "30 g",
    price: 0,
    image: flagshipImage,
    description: "A nourishing Ayurvedic face cream for soft, moisturized-looking skin and a naturally radiant feel.",
    benefits: [
      "Comforting daily moisture",
      "Leaves skin feeling soft and nourished",
      "A simple addition to your face-care ritual",
    ],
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
    gsap.registerPlugin(SplitText, ScrollTrigger);
    const media = gsap.matchMedia();
    const context = gsap.context(() => {
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const title = heroRef.current?.querySelector(".hero-title");
        if (title) {
          const split = new SplitText(title, { type: "lines", mask: "lines" });
          gsap.from(split.lines, { yPercent: 110, opacity: 0, duration: 1.15, stagger: 0.1, delay: 0.16, ease: "expo.out" });
        }
        gsap.from(".hero-reveal", { y: 26, opacity: 0, duration: 1, stagger: 0.12, delay: 0.2, ease: "power4.out" });
        gsap.fromTo(productStageRef.current, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.75, delay: 0.08, ease: "power3.out", clearProps: "opacity,visibility,transform" });
        gsap.from(".hero-callout-line", { scaleX: 0, transformOrigin: "left center", duration: 0.9, stagger: 0.15, delay: 0.8, ease: "power3.out" });
      }, heroRef);
      media.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.to(productStageRef.current, {
          y: -24,
          ease: "none",
          scrollTrigger: { trigger: heroRef.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero-floating-card", {
          y: -18,
          ease: "none",
          scrollTrigger: { trigger: heroRef.current, start: "top top", end: "bottom top", scrub: true },
        });
      }, heroRef);
    }, heroRef);
    return () => { context.revert(); media.revert(); };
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

  return (
    <section ref={heroRef} id="home" className="relative min-h-[100svh] overflow-hidden bg-[radial-gradient(ellipse_at_56%_42%,#EFE5D2_0%,#D9C39F_46%,#8F7552_115%)] text-[#161210]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_56%_58%,transparent_24%,rgba(53,36,21,.12)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#5C4832]/20 to-transparent" />

      <header className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-500 ${scrolled ? "border-b border-[#B88616]/20 bg-[#FAF6EE]/85 shadow-[0_10px_35px_rgba(22,18,16,.06)] backdrop-blur-md" : "border-b border-transparent bg-transparent"}`}>
        <div className="mx-auto flex w-[min(calc(100%-32px),1440px)] items-center justify-between py-4 sm:py-5">
          <a href="#home" className="flex items-center gap-2.5 text-[#161210] no-underline" aria-label="AARYAN Ayurveda Home">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#B88616]/45 bg-[#FAF6EE]/65 font-['Cormorant_Garamond',serif] text-lg font-semibold text-[#4A0E12]">AA</span>
            <span className="hidden min-[411px]:block"><span className="block font-['Cormorant_Garamond',serif] text-[21px] font-semibold leading-none tracking-[.12em]">AARYAN</span><span className="mt-1 block font-['Cormorant_Garamond',serif] text-[12px] italic leading-none tracking-[.12em] text-[#4A0E12]">Ayurveda</span></span>
          </a>
          <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex xl:gap-7">
            {navigation.map((item) => item.onClick ? (
              <button key={item.label} type="button" onClick={item.onClick} className="border-0 bg-transparent p-0 text-[12px] font-medium text-[#161210] transition-colors hover:text-[#4A0E12]">• {item.label}</button>
            ) : (
              <a key={item.label} href={item.href} className="text-[12px] font-medium text-[#161210] no-underline transition-colors hover:text-[#4A0E12]">• {item.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={openAccount} aria-label="Customer account" className="grid h-10 w-10 place-items-center rounded-full border border-[#161210]/15 bg-[#161210] text-[#FAF6EE] transition-colors hover:bg-[#4A0E12]"><UserIcon /></button>
            <button type="button" onClick={openCart} className="flex h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#B88616]/35 bg-white/90 px-2.5 text-[11px] font-medium text-[#161210] transition-colors hover:bg-white sm:gap-2 sm:px-4 sm:text-[12px]"><span className="text-[#4A0E12]">LKR</span><span className="text-[#B88616]/60">|</span><span>Cart ({cartCount})</span></button>
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full border border-[#B88616]/35 bg-white/90 text-[#161210] lg:hidden"><MenuIcon /></button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)} className="fixed inset-0 z-50 bg-[#161210]/45 backdrop-blur-sm lg:hidden">
          <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} onClick={(event) => event.stopPropagation()} className="ml-auto flex h-full w-[min(84vw,360px)] flex-col justify-between bg-[#FAF6EE] p-6 shadow-2xl">
            <div><div className="flex items-center justify-between border-b border-[#B88616]/25 pb-4"><span className="font-['Cormorant_Garamond',serif] text-xl tracking-wider">AARYAN AYURVEDA</span><button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-full border border-[#B88616]/30 bg-white">×</button></div><nav className="mt-7 flex flex-col gap-5">{navigation.map((item) => item.onClick ? <button key={item.label} type="button" onClick={() => { setMenuOpen(false); item.onClick(); }} className="text-left text-[#161210]">Catalog</button> : <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)} className="text-[#161210] no-underline">{item.label}</a>)}<button type="button" onClick={openAccount} className="text-left text-[#161210]">My account</button></nav></div>
            <button type="button" onClick={openCart} className="h-12 rounded-full bg-[#161210] text-sm font-medium text-[#FAF6EE]">Open cart ({cartCount})</button>
          </motion.div>
        </motion.div>}
      </AnimatePresence>

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-[min(calc(100%-32px),1440px)] flex-col justify-between pb-5 pt-20 sm:pt-24 lg:pt-32">
        <div className="grid flex-1 grid-cols-1 items-center gap-x-6 gap-y-2 md:grid-cols-2 lg:grid-cols-12 lg:gap-0">
          <div className="relative z-20 order-1 space-y-4 py-4 md:col-span-1 md:space-y-5 lg:col-span-4 lg:space-y-7 lg:py-0">
            <p className="hero-reveal m-0 text-[10px] font-semibold uppercase tracking-[.26em] text-[#4A0E12]">AARYAN AYURVEDA · SRI LANKA</p>
            <h1 className="hero-title m-0 max-w-full font-['Cormorant_Garamond',serif] text-[clamp(38px,11.5vw,48px)] font-light uppercase leading-[.88] tracking-[-.055em] text-[#161210] md:max-w-[12ch] md:text-[clamp(48px,7vw,68px)] md:tracking-[-.045em] lg:text-[clamp(48px,5.5vw,80px)] lg:leading-[.82]">Kumkumadhi <em className="block pt-2 font-normal normal-case text-[#4A0E12]">Face Cream</em> ritual</h1>
            <p className="hero-reveal m-0 max-w-[340px] text-[13px] leading-[1.7] text-[#493C30]">{flagship.description}</p>
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .98 }} type="button" onClick={onOpenShop} className="group inline-flex items-center gap-4 rounded-full border border-[#B88616]/40 bg-[#FAF6EE]/85 py-1.5 pl-6 pr-1.5 text-[13px] font-semibold text-[#161210] shadow-[0_12px_32px_rgba(43,26,15,.12)] backdrop-blur transition hover:bg-white">
              <span>View catalog</span><span className="grid h-10 w-10 place-items-center rounded-full bg-[#161210] text-[#FAF6EE] transition-transform duration-300 group-hover:rotate-45"><ArrowUpRightIcon /></span>
            </motion.button>
          </div>

          <div className="relative order-2 flex h-[42svh] min-h-[280px] max-h-[380px] items-center justify-center md:col-span-1 md:h-[62svh] md:min-h-[460px] md:max-h-[620px] lg:col-span-5 lg:h-auto lg:min-h-[60vh] lg:max-h-none">
            <div aria-hidden="true" className="absolute inset-[10%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,.56),rgba(216,177,82,.14)_48%,transparent_73%)] blur-2xl" />
            <div ref={productStageRef} className="relative z-10 flex h-full min-h-0 w-full items-center justify-center">
              <div aria-hidden="true" className="pointer-events-none absolute bottom-[9%] left-1/2 h-8 w-[62%] -translate-x-1/2 rounded-full bg-[#4B3626]/20 blur-xl" />
              <button type="button" onClick={() => setQuickViewProduct(flagship)} aria-label={`View ${flagship.name}`} className="relative z-10 flex h-full w-full cursor-pointer items-center justify-center border-0 bg-transparent">
                <img src={flagship.image} alt={flagship.fullName} fetchPriority="high" decoding="async" className="h-full max-h-[540px] w-auto max-w-[92%] object-contain drop-shadow-[0_24px_38px_rgba(43,26,15,0.2)] md:max-h-[620px]"
 />
              </button>
              <div className="pointer-events-none absolute -left-32 top-[52%] z-20 hidden items-center gap-2 whitespace-nowrap text-[10px] font-medium tracking-wide text-[#493C30] xl:flex"><span>Nourishing daily moisture</span><span className="hero-callout-line h-px w-14 bg-[#B88616]/70"/><i className="gold-hotspot-ring h-1.5 w-1.5 rounded-full bg-[#D8B152]" /></div>
              <div className="pointer-events-none absolute -right-24 top-[25%] z-20 hidden items-center gap-2 text-[10px] font-medium tracking-wide text-[#493C30] xl:flex"><i className="h-1.5 w-1.5 rounded-full bg-[#D8B152]"/><span className="hero-callout-line h-px w-14 bg-[#B88616]/70"/><span>30 g Kumkumadhi face cream</span></div>
            </div>
          </div>

          <aside className="hero-reveal relative z-20 order-3 hidden justify-self-end lg:col-span-3 lg:block">
            <button type="button" onClick={() => setQuickViewProduct(hairSerum)} className="group w-[190px] rounded-[26px] border border-white/75 bg-white/75 p-3 text-left shadow-[0_20px_55px_rgba(42,29,18,.12)] backdrop-blur-md transition-transform duration-500 hover:-translate-y-1">
              <span className="block px-2 pt-2 text-[9px] font-semibold uppercase tracking-[.2em] text-[#4A0E12]">The hair ritual</span>
              <div className="mt-2 grid h-48 place-items-center overflow-hidden rounded-[19px] border border-[#E7DDD0] bg-[radial-gradient(ellipse_at_center,#fff_0%,#F5EFE4_100%)] p-3"><img src={hairSerum?.image} alt={hairSerum?.fullName || "Aaryan Hair Serum"} loading="lazy" decoding="async" className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.04]" /></div>
              <span className="flex items-center justify-between px-2 pb-1 pt-3 font-['Cormorant_Garamond',serif] text-lg text-[#161210]">Hair Serum <ArrowUpRightIcon className="h-4 w-4 text-[#B88616]" /></span>
            </button>
          </aside>
        </div>

        <div className="relative z-20 mt-2 grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:mt-0 lg:grid-cols-12 lg:gap-5">
          <article className="hero-floating-card rounded-[24px] border border-[#B88616]/25 bg-[#FAF6EE]/90 p-4 shadow-[0_18px_48px_rgba(22,18,16,.11)] backdrop-blur-md sm:p-5 lg:col-span-4">
            <div className="flex items-center gap-3"><span className="font-['Cormorant_Garamond',serif] text-[42px] leading-none text-[#B88616]">4.9</span><div><div className="flex items-center gap-1" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, index) => <span key={index} className="h-1 w-1 rounded-full bg-[#B88616]" />)}</div><span className="text-[10px] font-medium text-[#493C30]">{HERO_SOCIAL_PROOF.ratingLabel}</span></div></div>
            <p className="mb-0 mt-3 max-w-[35ch] text-[11px] leading-[1.55] text-[#493C30]">{HERO_SOCIAL_PROOF.promise}</p>
          </article>
          <div className="hidden lg:col-span-4 lg:block" />
          <article className="hero-floating-card relative flex min-h-[132px] items-center gap-3 overflow-visible rounded-[24px] border border-[#B88616]/25 bg-white/90 p-4 shadow-[0_18px_48px_rgba(22,18,16,.11)] backdrop-blur-md sm:p-5 lg:col-span-4">
            <button type="button" onClick={() => setQuickViewProduct(spotlight)} aria-label={`View ${spotlight.name}`} className="absolute -top-7 right-3 grid h-[126px] w-[86px] cursor-pointer place-items-center border-0 bg-transparent p-1 sm:-top-9 sm:right-5 sm:h-[145px] sm:w-[100px]"><img src={spotlight.image} alt={spotlight.fullName} loading="lazy" decoding="async" className="h-full w-full object-contain drop-shadow-[0_12px_10px_rgba(22,18,16,.22)]" /></button>
            <div className="min-w-0 flex-1 pr-[74px] sm:pr-[90px]"><span className="text-[9px] font-semibold uppercase tracking-[.2em] text-[#4A0E12]">New Formula</span><h2 className="mb-1 mt-1 font-['Cormorant_Garamond',serif] text-xl leading-tight text-[#161210]">Acne Defense</h2><p className="m-0 line-clamp-2 text-[10px] leading-relaxed text-[#493C30]">Salicylic 2% serum for a clear, balanced-looking complexion.</p></div>
            <button type="button" aria-label="Explore Acne Defense serum" onClick={() => setQuickViewProduct(spotlight)} className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full border-0 bg-[#161210] text-[#FAF6EE] transition-colors hover:bg-[#4A0E12] sm:bottom-4 sm:right-4"><ArrowUpRightIcon /></button>
          </article>
        </div>
      </div>

      <ProductQuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </section>
  );
};

export default Hero;
