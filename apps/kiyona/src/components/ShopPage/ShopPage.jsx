import { useEffect, useMemo, useState } from "react";
import { ALL_PRODUCTS, BRAND_INFO, formatLkr } from "../../data/products";
import {
  addToBeautyCart,
  getStoredWishlistIds,
  toggleBeautyWishlist,
} from "../../utils/shopStorage";
import ProductQuickViewModal from "../ProductQuickViewModal/ProductQuickViewModal";
import Footer from "../Footer/Footer";
import { usePwaInstall } from "../../context/PwaInstallContext";

const containerClass =
  "mx-auto w-[min(calc(100%_-_128px),1380px)] max-[1600px]:w-[min(calc(100%_-_112px),1320px)] max-[1440px]:w-[min(calc(100%_-_96px),1240px)] max-[1280px]:w-[min(calc(100%_-_96px),1180px)] max-[1024px]:w-[calc(100%_-_72px)] max-[880px]:w-[calc(100%_-_48px)] max-[767px]:w-[calc(100%_-_30px)] max-[360px]:w-[calc(100%_-_26px)]";

const categories = [
  { id: "all-needs", label: "All Products" },
  { id: "face-care", label: "Face Care" },
  { id: "body-foot", label: "Body & Foot Care" },
  { id: "hair-care", label: "Hair Care" },
  { id: "ayurveda-oils", label: "Ayurvedic Oils" },
  { id: "brightening", label: "Brightening" },
  { id: "acne-anti-aging", label: "Acne & Anti-Aging" },
];

const HeartIcon = ({ filled = false }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]">
    <path
      d="M20.84 4.61C20.3292 4.099 19.7228 3.69364 19.0554 3.41708C18.3879 3.14052 17.6725 2.99817 16.95 2.99817C16.2275 2.99817 15.5121 3.14052 14.8446 3.41708C14.1772 3.69364 13.5708 4.099 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.57831 8.50903 2.99871 7.05 2.99871C5.59096 2.99871 4.19169 3.57831 3.16 4.61C2.1283 5.64169 1.54871 7.04097 1.54871 8.5C1.54871 9.95903 2.1283 11.3583 3.16 12.39L12 21.23L20.84 12.39C21.351 11.8792 21.7564 11.2728 22.0329 10.6054C22.3095 9.93789 22.4518 9.22249 22.4518 8.5C22.4518 7.77751 22.3095 7.0621 22.0329 6.39464C21.7564 5.72718 21.351 5.12075 20.84 4.61Z"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const EyeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]">
    <path
      d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);

const ShopPage = ({ onNavigateHome }) => {
  const { isInstalled, installOrShowInstructions } = usePwaInstall();
  const [activeCategory, setActiveCategory] = useState("all-needs");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [wishlistIds, setWishlistIds] = useState(() => getStoredWishlistIds());
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [cartCount, setCartCount] = useState(() => {
    try {
      return Number(localStorage.getItem("beautyCartCount") || 0);
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const syncCount = () => {
      try {
        setCartCount(Number(localStorage.getItem("beautyCartCount") || 0));
      } catch {
        setCartCount(0);
      }
    };

    window.addEventListener("beauty-cart-updated", syncCount);
    return () => window.removeEventListener("beauty-cart-updated", syncCount);
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = ALL_PRODUCTS.filter((product) => {
      const matchesCategory = (product.tags || ["all-needs"]).includes(activeCategory);
      if (!matchesCategory) return false;
      if (!query) return true;

      return (
        product.name.toLowerCase().includes(query) ||
        (product.fullName || "").toLowerCase().includes(query) ||
        (product.keyActives || "").toLowerCase().includes(query) ||
        (product.description || "").toLowerCase().includes(query)
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [activeCategory, searchQuery, sortBy]);

  const handleToggleWishlist = (product) => {
    setWishlistIds((prev) => toggleBeautyWishlist(product, prev));
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#161210]">
      {/* ==================== Shop Sticky Header ==================== */}
      <header className="sticky top-0 z-40 border-b border-[#B88616]/30 bg-[#FAF6EE]/95 backdrop-blur-md">
        <div
          className={`${containerClass} flex h-[78px] items-center justify-between gap-[20px] max-[767px]:h-[68px]`}
        >
          <button
            type="button"
            onClick={onNavigateHome}
            className="cursor-pointer border-0 bg-transparent p-0 text-left text-[#161210]"
            aria-label="Back to AARYAN Ayurveda home"
          >
            <span className="block font-['Cormorant_Garamond',serif] text-[30px] font-normal uppercase leading-[0.84] tracking-[0.04em] max-[767px]:text-[24px]">
              AARYAN
            </span>
            <small className="mt-[4px] block font-['Cormorant_Garamond',serif] italic text-[15px] font-normal lowercase leading-none text-[#6C6257]">
              ayurveda
            </small>
          </button>

          <nav className="flex items-center gap-[32px] max-[767px]:gap-[16px]">
            <button
              type="button"
              onClick={onNavigateHome}
              className="cursor-pointer border-0 bg-transparent p-0 font-['Inter',sans-serif] text-[15px] font-medium uppercase tracking-[0.06em] text-[#6C6257] transition hover:text-[#161210] max-[767px]:text-[13px]"
            >
              Home
            </button>

            <span className="font-['Inter',sans-serif] text-[15px] font-semibold uppercase tracking-[0.06em] text-[#161210] underline underline-offset-8 max-[767px]:text-[13px]">
              Shop
            </span>

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("kiyoni-open-account"))
              }
              className="cursor-pointer border-0 bg-transparent p-0 font-['Inter',sans-serif] text-[15px] font-medium uppercase tracking-[0.06em] text-[#6C6257] transition hover:text-[#161210] max-[767px]:text-[13px]"
            >
              Account
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={installOrShowInstructions}
                className="cursor-pointer rounded-full border border-[#B88616]/45 bg-[#4A0E12] px-3.5 py-1.5 font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.06em] text-[#FAF6EE] transition hover:bg-[#34090C] max-[767px]:px-2.5 max-[767px]:text-[11px]"
              >
                Install App
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("beauty-open-cart"))
              }
              className="cursor-pointer rounded-full border border-[#161210] bg-[#161210] px-[18px] py-[9px] font-['Inter',sans-serif] text-[13px] font-medium uppercase tracking-[0.08em] text-white transition hover:bg-[#4A0E12] max-[767px]:px-[13px] max-[767px]:py-[7px] max-[767px]:text-[12px]"
            >
              Cart ({cartCount})
            </button>
          </nav>
        </div>
      </header>

      {/* ==================== Shop Banner ==================== */}
      <section className="border-b border-[#B88616]/30 bg-[#F5EFE4]/65 py-[54px] max-[767px]:py-[38px]">
        <div className={containerClass}>
          <div className="flex flex-wrap items-end justify-between gap-[24px]">
            <div>
              <p className="mb-[12px] mt-0 font-['Inter',sans-serif] text-[14px] font-medium uppercase tracking-[0.2em] text-[#6C6257]">
                AARYAN Ayurveda Shop
              </p>
              <h1 className="m-0 font-['Cormorant_Garamond',serif] text-[clamp(42px,4.2vw,68px)] font-light leading-[1.04] tracking-[-0.04em] text-[#161210]">
                All Skin, Hair &amp; Wellness Products
              </h1>
            </div>

            <div className="rounded-[14px] border border-[#B88616]/35 bg-white/80 px-[18px] py-[12px]">
              <p className="m-0 font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#6C6257]">
                Islandwide Cash on Delivery
              </p>
              <a
                href={`tel:${BRAND_INFO.hotlineRaw}`}
                className="mt-[4px] block font-['Inter',sans-serif] text-[16px] font-bold text-[#161210] no-underline"
              >
                Hotline: {BRAND_INFO.hotline}
              </a>
            </div>
          </div>

          {/* Search & Sort Controls */}
          <div className="mt-[34px] grid grid-cols-[1fr_240px] gap-[16px] max-[767px]:grid-cols-1">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Aaryan Face Cream, Body Lotion, Hair Serum, Salicylic..."
              className="h-[50px] w-full rounded-[12px] border border-[#B88616]/45 bg-white px-[18px] font-['Inter',sans-serif] text-[15px] text-[#161210] outline-none transition focus:border-[#161210]"
              aria-label="Search products"
            />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-[50px] cursor-pointer rounded-[12px] border border-[#B88616]/45 bg-white px-[16px] font-['Inter',sans-serif] text-[14px] font-medium text-[#161210] outline-none"
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-[20px] flex flex-wrap gap-[10px]">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`h-[40px] cursor-pointer rounded-full border px-[18px] font-['Inter',sans-serif] text-[14px] font-medium transition ${
                    isActive
                      ? "border-[#161210] bg-[#161210] text-white"
                      : "border-[#B88616]/45 bg-white text-[#6C6257] hover:border-[#161210] hover:text-[#161210]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== Product Grid ==================== */}
      <section className="py-[56px] max-[767px]:py-[38px]">
        <div className={containerClass}>
          <p className="mb-[24px] mt-0 font-['Inter',sans-serif] text-[14px] text-[#6C6257]">
            Showing <strong className="text-[#161210]">{filteredProducts.length}</strong>{" "}
            {filteredProducts.length === 1 ? "product" : "products"} — click any
            product to view full details
          </p>

          {filteredProducts.length === 0 ? (
            <div className="rounded-[20px] border border-[#B88616]/35 bg-white p-[48px] text-center">
              <p className="m-0 font-['Cormorant_Garamond',serif] text-[34px] font-light text-[#161210]">
                No matching products found
              </p>
              <p className="mb-0 mt-[10px] font-['Inter',sans-serif] text-[15px] text-[#6C6257]">
                Try clearing your search or switching to All Products.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("all-needs");
                }}
                className="mt-[20px] h-[44px] cursor-pointer rounded-[10px] border-0 bg-[#161210] px-[22px] font-['Inter',sans-serif] text-[13px] font-medium uppercase tracking-[0.12em] text-white"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-[28px] max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1">
              {filteredProducts.map((product) => {
                const isWishlisted = wishlistIds.includes(product.id);
                return (
                  <article
                    key={product.id}
                    onClick={() => setQuickViewProduct(product)}
                    className="group flex cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[#B88616]/30 bg-white p-[18px] shadow-[0_8px_24px_rgba(36,63,42,0.04)] transition-all duration-300 hover:-translate-y-[4px] hover:border-[#161210]/40 hover:shadow-[0_20px_44px_rgba(36,63,42,0.1)]"
                  >
                    {/* Clean Studio Stage */}
                    <div className="relative flex h-[270px] items-center justify-center overflow-hidden rounded-[14px] bg-[#FAF6EE] p-[16px]">
                      <img
                        src={product.image}
                        alt={product.fullName || product.name}
                        loading="lazy"
                        decoding="async"
                        className={`block transition-transform duration-500 group-hover:scale-[1.04] ${
                          product.id === "aarya-joint-pain-oil"
                            ? "h-full w-full rounded-[10px] object-cover"
                            : "h-full w-full object-contain mix-blend-multiply"
                        }`}
                      />

                      {/* Quick Actions */}
                      <div className="absolute right-[12px] top-[12px] z-20 flex flex-col gap-[8px]">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleWishlist(product);
                          }}
                          aria-label={`Wishlist ${product.name}`}
                          className={`flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[#B88616]/35 bg-white/95 shadow-sm transition hover:scale-105 ${
                            isWishlisted ? "text-[#161210]" : "text-[#6C6257]"
                          }`}
                        >
                          <HeartIcon filled={isWishlisted} />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setQuickViewProduct(product);
                          }}
                          aria-label={`Quick view ${product.name}`}
                          className="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[#B88616]/35 bg-white/95 text-[#161210] shadow-sm transition hover:scale-105"
                        >
                          <EyeIcon />
                        </button>
                      </div>

                      <span className="pointer-events-none absolute bottom-[10px] left-[10px] rounded-full bg-white/90 px-[10px] py-[4px] font-['Inter',sans-serif] text-[11px] font-medium text-[#161210] opacity-0 shadow-sm transition-opacity duration-300 group-hover:opacity-100">
                        Click for details
                      </span>
                    </div>

                    {/* Product Info */}
                    <div className="mt-[16px] flex flex-1 flex-col justify-between">
                      <div>
                        <p className="mb-[5px] mt-0 font-['Inter',sans-serif] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B88616]">
                          {product.brand} • {product.volume}
                        </p>
                        <h2 className="m-0 font-['Inter',sans-serif] text-[18px] font-semibold leading-snug tracking-[-0.02em] text-[#161210]">
                          {product.name}
                        </h2>
                        <p className="mb-0 mt-[6px] line-clamp-2 font-['Inter',sans-serif] text-[13.5px] leading-[1.45] text-[#6C6257]">
                          {product.description}
                        </p>
                      </div>

                      <div className="mt-[16px] flex items-center justify-between gap-[12px] border-t border-[#B88616]/20 pt-[14px]">
                        <span className="font-['Inter',sans-serif] text-[20px] font-bold text-[#161210]">
                          {formatLkr(product.price)}
                        </span>

                        <button
                          type="button"
                          disabled={!product.price}
                          onClick={(e) => {
                            e.stopPropagation();
                            addToBeautyCart(product, 1);
                          }}
                          className="h-[40px] cursor-pointer rounded-[10px] border-0 bg-[#161210] px-[16px] font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#4A0E12] disabled:cursor-not-allowed disabled:opacity-55"
                        >
                          {product.price ? "Add to Cart" : "Price to confirm"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(product, qty) => addToBeautyCart(product, qty)}
        onToggleWishlist={handleToggleWishlist}
        isWishlisted={
          quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false
        }
      />
    </div>
  );
};

export default ShopPage;

