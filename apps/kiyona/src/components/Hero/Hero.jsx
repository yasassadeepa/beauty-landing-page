import { useEffect, useState } from "react";

import heroLeaves from "../../assets/images/hero/hero-leaves.png";
import { FEATURED_PRODUCTS, HERO_SLIDES } from "../../data/products";
import {
  addToBeautyCart,
  getStoredWishlistIds,
  toggleBeautyWishlist,
} from "../../utils/shopStorage";
import ProductQuickViewModal from "../ProductQuickViewModal/ProductQuickViewModal";

import "./Hero.css";

const containerClass =
  "mx-auto w-[min(calc(100%_-_128px),1380px)] max-[1600px]:w-[min(calc(100%_-_112px),1320px)] max-[1440px]:w-[min(calc(100%_-_96px),1240px)] max-[1280px]:w-[min(calc(100%_-_96px),1180px)] max-[1024px]:w-[calc(100%_-_72px)] max-[880px]:w-[calc(100%_-_48px)] max-[767px]:w-[calc(100%_-_30px)] max-[360px]:w-[calc(100%_-_26px)]";

const desktopLinkClass =
  "relative inline-flex items-center gap-[11px] font-['Inter',sans-serif] text-[17px] font-normal uppercase leading-none text-[#f8faf4] no-underline after:absolute after:left-0 after:bottom-[-9px] after:h-px after:w-0 after:bg-current after:transition-[width] after:duration-[350ms] hover:after:w-full max-[1440px]:text-[16px] max-[1024px]:text-[14px]";

const mobileMenuLinkClass =
  "font-['Inter',sans-serif] text-[17px] font-normal uppercase tracking-[0.08em] text-[#233b25] no-underline";

const ArrowIcon = ({ className = "", strokeWidth = 1.45 }) => (
  <svg viewBox="0 0 64 24" aria-hidden="true" className={className}>
    <path
      d="M1 12H51"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M42 3C47 8 52 11 62 12C52 13 47 16 42 21"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MenuIcon = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      d="M5 7H19M5 12H19M5 17H19"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

const CloseIcon = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      d="M6 6L18 18M18 6L6 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

const Hero = ({ onOpenShop }) => {
  const [activeDot, setActiveDot] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [wishlistIds, setWishlistIds] = useState(() => getStoredWishlistIds());
  const [cartCount, setCartCount] = useState(() => {
    try {
      return Number(localStorage.getItem("beautyCartCount") || 0);
    } catch {
      return 0;
    }
  });

  const activeSlide = HERO_SLIDES[activeDot];

  const handleNextSlide = () => {
    setActiveDot((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handlePrevSlide = () => {
    setActiveDot((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const openCartPopup = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("beauty-open-cart"));
  };

  const handleInspectActiveSlide = () => {
    const matched = FEATURED_PRODUCTS.find(
      (p) => p.id === activeSlide.productId
    );
    if (matched) {
      setQuickViewProduct(matched);
    }
  };

  const handleToggleWishlist = (product) => {
    setWishlistIds((prev) => toggleBeautyWishlist(product, prev));
  };

  useEffect(() => {
    const autoSlide = setInterval(() => {
      setActiveDot((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4800);

    return () => clearInterval(autoSlide);
  }, []);

  useEffect(() => {
    const syncCartCount = () => {
      try {
        setCartCount(Number(localStorage.getItem("beautyCartCount") || 0));
      } catch {
        setCartCount(0);
      }
    };

    window.addEventListener("beauty-cart-updated", syncCartCount);
    window.addEventListener("storage", syncCartCount);

    return () => {
      window.removeEventListener("beauty-cart-updated", syncCartCount);
      window.removeEventListener("storage", syncCartCount);
    };
  }, []);

  return (
    <section
      id="home"
      className="relative isolate z-20 h-[clamp(650px,50.78vw,750px)] min-h-[650px] w-full overflow-visible bg-[#f2f6ef] max-[1024px]:h-[760px] max-[880px]:h-[700px] max-[767px]:h-[100svh] max-[767px]:min-h-[720px] max-[767px]:overflow-hidden max-[767px]:bg-[#07100b]"
    >
      {/* ==================== Hero Background ==================== */}
      <div className="absolute inset-0 z-[1] h-full">
        <div className="absolute left-0 top-0 h-full w-[49.35%] bg-[#8fa58d] max-[767px]:hidden" />

        <div className="absolute right-0 top-0 h-full w-[50.65%] overflow-hidden max-[767px]:hidden">
          <img
            src={heroLeaves}
            alt="Green botanical leaves"
            className="block h-full w-full object-cover object-center"
          />
          <span className="absolute inset-0 bg-black/25" />
        </div>

        <div className="absolute inset-0 z-[1] hidden overflow-hidden max-[767px]:block">
          <img
            src={heroLeaves}
            alt="Green botanical leaves"
            className="block h-full w-full scale-[1.02] object-cover object-[center_top]"
          />
          <span className="absolute inset-0 bg-black/[0.22]" />
        </div>
      </div>

      {/* ==================== Header ==================== */}
      <header className="absolute left-0 top-0 z-40 w-full pt-[27px] max-[1024px]:pt-[22px] max-[767px]:pt-[15px]">
        <div className={`${containerClass} relative h-[64px] max-[767px]:h-[44px]`}>
          <a
            href="#home"
            className="absolute left-[16px] top-0 text-center text-[#f8faf4] no-underline max-[1024px]:left-0 max-[767px]:text-left"
            aria-label="KIYONI home"
          >
            <span className="block font-['Cormorant_Garamond',serif] text-[36px] font-normal uppercase leading-[0.82] tracking-[0.035em] max-[1440px]:text-[34px] max-[1024px]:text-[30px] max-[880px]:text-[27px] max-[767px]:text-[clamp(23px,7.6vw,26px)] max-[767px]:leading-[0.78] max-[767px]:tracking-[0.04em]">
              KIYONI
            </span>

            <small className="mt-[5px] block font-['Great_Vibes',cursive] text-[17px] font-normal lowercase leading-none tracking-[0.04em] max-[1440px]:text-[16px] max-[1024px]:mt-[6px] max-[1024px]:text-[14px] max-[880px]:text-[13px] max-[767px]:mt-[5px] max-[767px]:pl-[17px] max-[767px]:text-[clamp(12px,3.6vw,14px)] max-[360px]:pl-[15px]">
              ayurvedic beauty
            </small>
          </a>

          {/* ==================== Desktop Navigation ==================== */}
          <nav
            className="absolute right-0 top-[24px] flex items-center gap-[clamp(16px,2.1vw,38px)] whitespace-nowrap max-[1024px]:gap-[14px] max-[880px]:hidden"
            aria-label="Main navigation"
          >
            <button
              type="button"
              onClick={onOpenShop}
              className={`${desktopLinkClass} cursor-pointer border-0 bg-transparent p-0`}
            >
              Shop
            </button>

            <a href="#shop" className={desktopLinkClass}>
              Main Products
            </a>

            <a href="#about" className={desktopLinkClass}>
              About
            </a>

            <a href="#distributor" className={desktopLinkClass}>
              Distributor
            </a>

            <a href="#footer" className={desktopLinkClass}>
              Contact
            </a>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("kiyoni-open-account"))}
              className={`${desktopLinkClass} cursor-pointer border-0 bg-transparent p-0`}
            >
              Account
            </button>

            <button
              type="button"
              onClick={openCartPopup}
              className={`${desktopLinkClass} cursor-pointer border-0 bg-transparent p-0`}
            >
              Cart ({cartCount})
            </button>
          </nav>

          {/* ==================== Mobile Quick Navigation ==================== */}
          <nav
            className="absolute right-[48px] top-[17px] hidden items-center gap-[18px] max-[880px]:flex max-[767px]:right-[51px] max-[767px]:top-[10px] max-[767px]:gap-[clamp(12px,4vw,20px)] max-[360px]:right-[45px]"
            aria-label="Mobile quick navigation"
          >
            <button
              type="button"
              onClick={onOpenShop}
              className="cursor-pointer border-0 bg-transparent p-0 font-['Inter',sans-serif] text-[14px] font-normal uppercase leading-none text-[#f8faf4] max-[767px]:text-[clamp(12px,4vw,14px)]"
            >
              Shop
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("kiyoni-open-account"))}
              className="cursor-pointer border-0 bg-transparent p-0 font-['Inter',sans-serif] text-[14px] font-normal uppercase leading-none text-[#f8faf4] max-[767px]:text-[clamp(12px,4vw,14px)]"
            >
              Account
            </button>

            <button
              type="button"
              onClick={openCartPopup}
              className="cursor-pointer border-0 bg-transparent p-0 font-['Inter',sans-serif] text-[14px] font-normal uppercase leading-none text-[#f8faf4] max-[767px]:text-[clamp(12px,4vw,14px)]"
            >
              Cart ({cartCount})
            </button>
          </nav>

          <button
            type="button"
            className="absolute right-0 top-[4px] hidden h-[31px] w-[31px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#f7faf4] p-0 text-[#213724] max-[880px]:flex max-[767px]:top-[2px] max-[767px]:bg-[#eef3ec]"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <MenuIcon className="h-[18px] w-[18px]" />
          </button>
        </div>
      </header>

      {/* ==================== Hero Content Area ==================== */}
      <div className={`${containerClass} relative z-20 h-full max-[767px]:mx-auto max-[767px]:w-full`}>
        {/* ==================== Desktop Slider Controls ==================== */}
        <div className="absolute left-0 top-[37.2%] z-[26] flex flex-col items-center gap-[25px] max-[1024px]:top-[38%] max-[1024px]:gap-[18px] max-[767px]:hidden">
          <button
            type="button"
            onClick={handleNextSlide}
            aria-label="Next slide"
            className="cursor-pointer border-0 bg-transparent p-0 text-[#f7faf4]"
          >
            <ArrowIcon className="block h-[20px] w-[38px] max-[1440px]:h-[18px] max-[1440px]:w-[31px] max-[1024px]:h-[16px] max-[1024px]:w-[28px]" />
          </button>

          <div className="my-[1px] flex flex-col items-center gap-[10px]">
            {HERO_SLIDES.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={`h-[5px] w-[5px] rotate-45 cursor-pointer border-0 p-0 ${
                  activeDot === index ? "bg-[#25482d]" : "bg-[#f7faf4]"
                }`}
                onClick={() => setActiveDot(index)}
                aria-label={`Go to ${slide.productName}`}
                aria-current={activeDot === index ? "true" : "false"}
              />
            ))}
          </div>

          <button
            type="button"
            className="rotate-180 cursor-pointer border-0 bg-transparent p-0 text-[#f7faf4]"
            onClick={handlePrevSlide}
            aria-label="Previous slide"
          >
            <ArrowIcon className="block h-[20px] w-[38px] max-[1440px]:h-[18px] max-[1440px]:w-[31px] max-[1024px]:h-[16px] max-[1024px]:w-[28px]" />
          </button>
        </div>

        {/* ==================== Clickable Product Showcase Card ==================== */}
        <button
          type="button"
          key={activeSlide.id}
          onClick={handleInspectActiveSlide}
          aria-label={`View details for ${activeSlide.productName}`}
          className="beauty-product-animate group absolute left-[5.5%] top-[19%] z-[23] flex h-[clamp(380px,33vw,500px)] w-[clamp(300px,25vw,395px)] cursor-pointer items-center justify-center rounded-[28px] border border-white/60 bg-white p-[22px] shadow-[0_32px_80px_rgba(12,35,17,0.28)] transition-transform duration-300 hover:scale-[1.02] max-[1440px]:left-[5%] max-[1440px]:top-[19%] max-[1280px]:left-[4.5%] max-[1280px]:top-[20%] max-[1024px]:left-[3.5%] max-[1024px]:top-[22%] max-[1024px]:h-[380px] max-[1024px]:w-[290px] max-[880px]:left-[3%] max-[880px]:top-[24%] max-[880px]:h-[340px] max-[880px]:w-[260px] max-[767px]:!left-1/2 max-[767px]:!right-auto max-[767px]:top-[clamp(365px,50svh,420px)] max-[767px]:z-[24] max-[767px]:h-[clamp(230px,32svh,285px)] max-[767px]:w-[clamp(215px,60vw,270px)] max-[767px]:!-translate-x-1/2 max-[767px]:![animation:none]"
        >
          <img
            src={activeSlide.productImage}
            alt={activeSlide.productName}
            className="z-10 block h-full w-full object-contain"
          />

          <span className="pointer-events-none absolute bottom-[14px] rounded-full bg-[#243f2a]/90 px-[12px] py-[5px] font-['Inter',sans-serif] text-[11px] font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            Click to view details
          </span>
        </button>

        {/* ==================== Hero Text ==================== */}
        <div
          key={`copy-${activeSlide.id}`}
          className="beauty-copy-animate absolute left-[36.8%] top-[20.6%] z-[25] w-[900px] max-[1600px]:left-[36.4%] max-[1600px]:top-[25.2%] max-[1600px]:w-[860px] max-[1440px]:left-[36.7%] max-[1440px]:top-[25%] max-[1440px]:w-[780px] max-[1280px]:left-[36%] max-[1280px]:top-[21.5%] max-[1280px]:w-[720px] max-[1024px]:left-[36.2%] max-[1024px]:top-[24%] max-[1024px]:w-[560px] max-[880px]:left-[36.5%] max-[880px]:top-[30%] max-[880px]:w-[500px] max-[767px]:!left-1/2 max-[767px]:!right-auto max-[767px]:top-[clamp(112px,13svh,106px)] max-[767px]:z-[25] max-[767px]:w-[min(calc(100%_-_52px),330px)] max-[767px]:!-translate-x-1/2 max-[767px]:text-center max-[767px]:![animation:none] max-[360px]:w-[min(calc(100%_-_42px),306px)]"
        >
          <h1 className="m-0 font-['Cormorant_Garamond',serif] text-[clamp(74px,6.1vw,106px)] font-light leading-[1.025] tracking-[-0.048em] text-[#f7faf4] max-[1600px]:text-[clamp(72px,6.2vw,100px)] max-[1440px]:text-[clamp(68px,6.3vw,90px)] max-[1280px]:text-[clamp(62px,6.4vw,82px)] max-[1024px]:text-[clamp(54px,6.6vw,68px)] max-[1024px]:leading-[1.04] max-[880px]:text-[clamp(48px,6.8vw,56px)] max-[767px]:mx-auto max-[767px]:text-[clamp(38px,11.5vw,48px)] max-[767px]:leading-[1.02] max-[767px]:tracking-[-0.052em]">
            {activeSlide.title.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>

          <button
            type="button"
            onClick={onOpenShop}
            className="group mt-[64px] flex h-[68px] w-[320px] cursor-pointer items-center justify-center gap-[22px] rounded-full border-0 bg-[#f7faf4] font-['Inter',sans-serif] text-[20px] font-medium leading-none text-[#203823] transition duration-[350ms] hover:-translate-y-[2px] hover:bg-white max-[1440px]:mt-[52px] max-[1440px]:h-[64px] max-[1440px]:w-[260px] max-[1440px]:text-[18px] max-[1024px]:mt-[42px] max-[1024px]:h-[58px] max-[1024px]:w-[240px] max-[1024px]:text-[17px] max-[767px]:mx-auto max-[767px]:mt-[clamp(22px,3.5svh,28px)] max-[767px]:h-[48px] max-[767px]:w-[180px] max-[767px]:gap-[12px] max-[767px]:text-[15px]"
          >
            <span>Shop now</span>

            <ArrowIcon
              strokeWidth={1.55}
              className="block h-[18px] w-[31px] transition-transform duration-[350ms] group-hover:translate-x-[7px] max-[1024px]:h-[16px] max-[1024px]:w-[28px] max-[767px]:h-[16px] max-[767px]:w-[26px]"
            />
          </button>
        </div>
      </div>

      {/* ==================== Mobile Slider Dots ==================== */}
      <div className="absolute bottom-[clamp(22px,4svh,31px)] left-1/2 z-30 hidden -translate-x-1/2 items-center gap-[10px] max-[767px]:flex">
        {HERO_SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            className={`h-[5px] w-[5px] rotate-45 cursor-pointer border-0 p-0 ${
              activeDot === index ? "bg-[#25482d]" : "bg-[#f7faf4]"
            }`}
            onClick={() => setActiveDot(index)}
            aria-label={`Go to ${slide.productName}`}
            aria-current={activeDot === index ? "true" : "false"}
          />
        ))}
      </div>

      {/* ==================== Mobile Menu ==================== */}
      <div
        className={`fixed inset-0 z-[80] hidden bg-black/[0.52] transition-all duration-300 max-[880px]:block ${
          menuOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
        onClick={() => setMenuOpen(false)}
      />

      <aside
        className={`fixed right-0 top-0 z-[90] hidden h-full w-[min(78vw,330px)] bg-[#eef4ec] p-[25px] transition-transform duration-500 max-[880px]:block ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <button
          type="button"
          className="ml-auto flex h-[39px] w-[39px] cursor-pointer items-center justify-center border border-[#233b25]/20 bg-transparent p-0 text-[#233b25]"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          <CloseIcon className="h-[18px] w-[18px]" />
        </button>

        <nav className="mt-[55px] flex flex-col gap-[25px]">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenShop();
            }}
            className={`${mobileMenuLinkClass} cursor-pointer border-0 bg-transparent p-0 text-left`}
          >
            Shop All Products
          </button>

          <a href="#shop" onClick={() => setMenuOpen(false)} className={mobileMenuLinkClass}>
            Main Products
          </a>

          <a href="#about" onClick={() => setMenuOpen(false)} className={mobileMenuLinkClass}>
            About
          </a>

          <a href="#distributor" onClick={() => setMenuOpen(false)} className={mobileMenuLinkClass}>
            Become a Distributor
          </a>

          <a href="#footer" onClick={() => setMenuOpen(false)} className={mobileMenuLinkClass}>
            Contact
          </a>

          <button
            type="button"
            onClick={openCartPopup}
            className={`${mobileMenuLinkClass} cursor-pointer border-0 bg-transparent p-0 text-left`}
          >
            Cart ({cartCount})
          </button>
        </nav>
      </aside>

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(product, qty) => addToBeautyCart(product, qty)}
        onToggleWishlist={handleToggleWishlist}
        isWishlisted={
          quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false
        }
      />
    </section>
  );
};

export default Hero;
