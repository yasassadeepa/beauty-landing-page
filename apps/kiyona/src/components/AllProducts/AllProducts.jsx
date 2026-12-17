import { useEffect, useMemo, useRef, useState } from "react";

import { ALL_PRODUCTS, formatLkr } from "../../data/products";
import {
  addToBeautyCart,
  getStoredWishlistIds,
  toggleBeautyWishlist,
} from "../../utils/shopStorage";
import ProductQuickViewModal from "../ProductQuickViewModal/ProductQuickViewModal";

const containerClass =
  "mx-auto w-[min(calc(100%_-_128px),1380px)] max-[1600px]:w-[min(calc(100%_-_112px),1320px)] max-[1440px]:w-[min(calc(100%_-_96px),1240px)] max-[1280px]:w-[min(calc(100%_-_96px),1180px)] max-[1024px]:w-[calc(100%_-_72px)] max-[880px]:w-[calc(100%_-_48px)] max-[767px]:w-[calc(100%_-_30px)] max-[360px]:w-[calc(100%_-_26px)]";

const sectionLabelClass =
  "mb-[22px] mt-0 font-['Inter',sans-serif] text-[clamp(22px,1.52vw,30px)] font-normal leading-none tracking-[-0.04em] text-[#8fa58d] transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-[1280px]:text-[25px] max-[767px]:mb-[16px] max-[767px]:text-[20px]";

const sectionHeadingClass =
  "m-0 max-w-[540px] font-['Cormorant_Garamond',serif] text-[clamp(56px,4.2vw,82px)] font-light leading-[1.08] tracking-[-0.056em] text-[#243f2a] max-[1440px]:text-[clamp(52px,4.25vw,72px)] max-[1280px]:text-[clamp(48px,4.9vw,64px)] max-[767px]:text-[clamp(38px,11vw,54px)] max-[430px]:text-[40px]";

const tabs = [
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

const CartIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]">
    <path
      d="M6 6H21L19 14H8L6 6Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6 6L5.3 3H2"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="9" cy="20" r="1.3" fill="currentColor" />
    <circle cx="18" cy="20" r="1.3" fill="currentColor" />
  </svg>
);

const StarRating = ({ rating, uniqueId }) => (
  <div className="flex items-center gap-[3px]">
    {[1, 2, 3, 4, 5].map((star) => {
      const isFull = star <= Math.floor(rating);
      const isHalf = !isFull && star - rating <= 0.5;
      const gradientId = `allProductStar-${uniqueId}-${star}`;

      return (
        <svg
          key={star}
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="h-[15px] w-[15px] text-[#2f6334]"
        >
          <defs>
            <linearGradient id={gradientId}>
              <stop offset={isHalf ? "50%" : "100%"} stopColor="currentColor" />
              <stop offset={isHalf ? "50%" : "100%"} stopColor="transparent" />
            </linearGradient>
          </defs>
          <path
            d="M10 1.4L12.64 6.75L18.55 7.61L14.28 11.77L15.29 17.65L10 14.87L4.71 17.65L5.72 11.77L1.45 7.61L7.36 6.75L10 1.4Z"
            fill={isFull || isHalf ? `url(#${gradientId})` : "none"}
            stroke="currentColor"
            strokeWidth="1.1"
            opacity={isFull || isHalf ? 1 : 0.45}
          />
        </svg>
      );
    })}
  </div>
);

const AllProducts = ({ onOpenShop }) => {
  const sectionRef = useRef(null);
  const [activeTab, setActiveTab] = useState("all-needs");
  const [isVisible, setIsVisible] = useState(false);
  const [wishlistIds, setWishlistIds] = useState(() => getStoredWishlistIds());
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const filteredProducts = useMemo(
    () => ALL_PRODUCTS.filter((product) => product.tags.includes(activeTab)),
    [activeTab]
  );

  useEffect(() => {
    const currentSection = sectionRef.current;
    if (!currentSection) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.14 }
    );

    observer.observe(currentSection);
    return () => observer.disconnect();
  }, []);

  const handleToggleWishlist = (product) => {
    setWishlistIds((prev) => toggleBeautyWishlist(product, prev));
  };

  return (
    <section
      ref={sectionRef}
      id="all-products"
      className="relative z-0 w-full overflow-hidden border-b border-[#8fa58d]/35 bg-[#f2f6ef]"
    >
      <div
        className={`${containerClass} grid grid-cols-[38%_1fr] gap-[clamp(48px,5vw,84px)] pb-[clamp(74px,5.65vw,96px)] pt-[clamp(82px,6.2vw,108px)] max-[1280px]:grid-cols-[40%_1fr] max-[1024px]:grid-cols-1 max-[1024px]:gap-[48px] max-[767px]:gap-[36px] max-[767px]:py-[56px]`}
      >
        {/* ==================== Left Content ==================== */}
        <div
          className={`max-w-[520px] transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-[1024px]:max-w-[680px] ${
            isVisible
              ? "translate-x-0 opacity-100 blur-0"
              : "-translate-x-[34px] opacity-0 blur-[8px]"
          }`}
        >
          <p className={sectionLabelClass}>All Products</p>

          <h2 className={sectionHeadingClass}>
            Complete Kiyoni &amp; Aarya Ayurveda range
          </h2>

          <p className="mb-0 mt-[20px] font-['Inter',sans-serif] text-[16px] leading-[1.55] text-[#5c7a5d]">
            Click any product card to view full ingredients, benefits, and usage
            instructions — or open our full Shop page to search and sort.
          </p>

          <div className="mt-[32px] flex flex-wrap gap-[10px]">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-[44px] cursor-pointer rounded-full border px-[20px] font-['Inter',sans-serif] text-[14px] font-medium transition duration-300 ${
                    isActive
                      ? "border-[#243f2a] bg-[#243f2a] text-white"
                      : "border-[#8fa58d]/45 bg-white text-[#4f744e] hover:border-[#243f2a] hover:text-[#243f2a]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {onOpenShop && (
            <button
              type="button"
              onClick={onOpenShop}
              className="mt-[32px] inline-flex h-[52px] cursor-pointer items-center justify-center gap-[12px] rounded-full border border-[#243f2a] bg-transparent px-[28px] font-['Inter',sans-serif] text-[14px] font-semibold uppercase tracking-[0.12em] text-[#243f2a] transition hover:bg-[#243f2a] hover:text-white"
            >
              <span>Open Full Shop Page</span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>

        {/* ==================== Right Products Grid ==================== */}
        <div
          className={`transition-all delay-[120ms] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isVisible
              ? "translate-x-0 opacity-100 blur-0"
              : "translate-x-[34px] opacity-0 blur-[8px]"
          }`}
        >
          <div className="grid grid-cols-2 gap-[24px] max-[680px]:grid-cols-1">
            {filteredProducts.map((product) => {
              const isWishlisted = wishlistIds.includes(product.id);
              return (
                <article
                  key={product.id}
                  onClick={() => setQuickViewProduct(product)}
                  className="group relative flex cursor-pointer flex-col rounded-[20px] border border-[#8fa58d]/30 bg-white p-[16px] shadow-[0_8px_24px_rgba(36,63,42,0.04)] transition-all duration-300 hover:-translate-y-[4px] hover:border-[#243f2a]/40 hover:shadow-[0_18px_40px_rgba(36,63,42,0.1)]"
                >
                  {/* Clean Studio Stage */}
                  <div className="relative flex h-[250px] items-center justify-center overflow-hidden rounded-[14px] bg-[#f7faf4] p-[16px] max-[767px]:h-[235px]">
                    <img
                      src={product.image}
                      alt={product.fullName || product.name}
                      className={`relative z-10 block transition-transform duration-500 group-hover:scale-[1.04] ${
                        product.id === "aarya-joint-pain-oil"
                          ? "h-full w-full rounded-[10px] object-cover"
                          : "h-full w-full object-contain mix-blend-multiply"
                      }`}
                    />

                    <div className="absolute right-[12px] top-[12px] z-20 flex flex-col gap-[8px]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleWishlist(product);
                        }}
                        aria-label={`Wishlist ${product.name}`}
                        className={`flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[#8fa58d]/40 bg-white/95 shadow-sm transition hover:scale-105 ${
                          isWishlisted ? "text-[#243f2a]" : "text-[#5c7a5d]"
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
                        aria-label={`View ${product.name}`}
                        className="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[#8fa58d]/40 bg-white/95 text-[#243f2a] shadow-sm transition hover:scale-105"
                      >
                        <EyeIcon />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          addToBeautyCart(product, 1);
                        }}
                        aria-label={`Add ${product.name} to cart`}
                        className="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[#8fa58d]/40 bg-white/95 text-[#243f2a] shadow-sm transition hover:scale-105"
                      >
                        <CartIcon />
                      </button>
                    </div>

                    <span className="pointer-events-none absolute bottom-[10px] left-[10px] rounded-full bg-white/95 px-[10px] py-[4px] font-['Inter',sans-serif] text-[11px] font-medium text-[#243f2a] opacity-0 shadow-sm transition-opacity duration-300 group-hover:opacity-100">
                      Click for details
                    </span>
                  </div>

                  {/* Product Info */}
                  <div className="mt-[14px] flex flex-1 flex-col justify-between">
                    <div>
                      <p className="mb-[4px] mt-0 font-['Inter',sans-serif] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8fa58d]">
                        {product.brand} • {product.volume}
                      </p>

                      <h3 className="m-0 font-['Inter',sans-serif] text-[18px] font-semibold uppercase leading-tight tracking-[-0.02em] text-[#243f2a]">
                        {product.name}
                      </h3>
                    </div>

                    <div className="mt-[12px] flex items-center justify-between gap-[10px] border-t border-[#8fa58d]/20 pt-[12px]">
                      <div>
                        <p className="m-0 font-['Inter',sans-serif] text-[19px] font-bold leading-none text-[#243f2a]">
                          {formatLkr(product.price)}
                        </p>
                        <div className="mt-[6px] flex items-center gap-[6px]">
                          <StarRating rating={product.rating} uniqueId={product.id} />
                          <span className="font-['Inter',sans-serif] text-[13px] text-[#4f744e]">
                            {product.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          addToBeautyCart(product, 1);
                        }}
                        className="h-[38px] cursor-pointer rounded-[10px] border-0 bg-[#243f2a] px-[14px] font-['Inter',sans-serif] text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#1a2f1f]"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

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

export default AllProducts;
