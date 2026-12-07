import { useEffect, useRef, useState } from "react";

import { FEATURED_PRODUCTS, formatLkr } from "../../data/products";
import {
  addToBeautyCart,
  getStoredWishlistIds,
  toggleBeautyWishlist,
} from "../../utils/shopStorage";
import ProductQuickViewModal from "../ProductQuickViewModal/ProductQuickViewModal";

import starIcon from "../../assets/images/star.svg";

const HeartIcon = ({ filled = false }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[19px] w-[19px]">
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
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[19px] w-[19px]">
    <path
      d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CartIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[19px] w-[19px]">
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

const containerClass =
  "mx-auto w-[min(calc(100%_-_128px),1380px)] max-[1600px]:w-[min(calc(100%_-_112px),1320px)] max-[1440px]:w-[min(calc(100%_-_96px),1240px)] max-[1280px]:w-[min(calc(100%_-_96px),1180px)] max-[1024px]:w-[calc(100%_-_72px)] max-[880px]:w-[calc(100%_-_48px)] max-[767px]:w-[calc(100%_-_30px)] max-[360px]:w-[calc(100%_-_26px)]";

const FeaturedProducts = ({ onOpenShop }) => {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [wishlistIds, setWishlistIds] = useState(() => getStoredWishlistIds());

  useEffect(() => {
    const currentSection = sectionRef.current;
    if (!currentSection) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.16 }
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
      id="shop"
      className="relative w-full overflow-hidden border-b border-[#8fa58d]/35 bg-[#f2f6ef]"
    >
      {/* ==================== Section Heading ==================== */}
      <div className={`${containerClass} text-center`}>
        <div className="mx-auto max-w-[1120px] pb-[clamp(52px,4vw,68px)] pt-[clamp(66px,5.05vw,86px)] max-[1280px]:pb-[48px] max-[1280px]:pt-[64px] max-[767px]:pb-[36px] max-[767px]:pt-[54px]">
          <p
            className={`mb-[22px] mt-0 font-['Inter',sans-serif] text-[clamp(22px,1.52vw,30px)] font-normal leading-none tracking-[-0.04em] text-[#8fa58d] transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-[1280px]:text-[25px] max-[767px]:mb-[16px] max-[767px]:text-[20px] ${
              isVisible
                ? "translate-y-0 opacity-100 blur-none"
                : "translate-y-[24px] opacity-0 blur-[8px]"
            }`}
          >
            Our main products
          </p>

          <h2
            className={`m-0 font-['Cormorant_Garamond',serif] text-[clamp(56px,4.2vw,82px)] font-light leading-[1.08] tracking-[-0.056em] text-[#243f2a] transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-[1440px]:text-[clamp(52px,4.25vw,72px)] max-[1280px]:text-[clamp(48px,4.9vw,64px)] max-[767px]:text-[clamp(38px,11vw,54px)] max-[430px]:text-[40px] ${
              isVisible
                ? "translate-y-0 opacity-100 blur-none"
                : "translate-y-[34px] opacity-0 blur-[8px]"
            }`}
          >
            Kiyoni signature skin &amp;
            <span className="block">hair care essentials</span>
          </h2>
        </div>
      </div>

      {/* ==================== Product Grid ==================== */}
      <div className={`${containerClass} pb-[clamp(66px,5vw,92px)]`}>
        <div className="grid grid-cols-3 gap-[28px] max-[1024px]:grid-cols-2 max-[680px]:grid-cols-1">
          {FEATURED_PRODUCTS.map((product, index) => {
            const isWishlisted = wishlistIds.includes(product.id);
            return (
              <article
                key={product.id}
                onClick={() => setQuickViewProduct(product)}
                className={`group flex cursor-pointer flex-col rounded-[22px] border border-[#8fa58d]/30 bg-white p-[20px] shadow-[0_10px_30px_rgba(36,63,42,0.05)] transition-all duration-500 hover:-translate-y-[5px] hover:border-[#243f2a]/40 hover:shadow-[0_22px_48px_rgba(36,63,42,0.12)] ${
                  isVisible
                    ? "translate-y-0 opacity-100 blur-none"
                    : "translate-y-[40px] opacity-0 blur-[8px]"
                }`}
                style={{
                  transitionDelay: isVisible ? `${index * 0.12}s` : "0s",
                }}
              >
                {/* Clean Studio Image Stage */}
                <div className="relative flex h-[360px] items-center justify-center overflow-hidden rounded-[16px] bg-[#f7faf4] p-[22px] max-[1280px]:h-[320px] max-[767px]:h-[290px]">
                  <img
                    src={product.image}
                    alt={product.fullName || product.name}
                    className="relative z-10 block h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04]"
                  />

                  {/* Top-Left Main Product Pill */}
                  <span className="absolute left-[14px] top-[14px] rounded-full bg-[#e6eee2] px-[12px] py-[5px] font-['Inter',sans-serif] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#243f2a]">
                    {product.badge}
                  </span>

                  {/* Hover Action Icons */}
                  <div className="absolute right-[14px] top-[14px] z-20 flex flex-col gap-[8px]">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleWishlist(product);
                      }}
                      aria-label={`Wishlist ${product.name}`}
                      className={`flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border border-[#8fa58d]/40 bg-white/95 shadow-sm transition hover:scale-105 ${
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
                      aria-label={`View ${product.name} details`}
                      className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border border-[#8fa58d]/40 bg-white/95 text-[#243f2a] shadow-sm transition hover:scale-105"
                    >
                      <EyeIcon />
                    </button>

                    <button
                      type="button"
                      aria-label={`Add ${product.name} to cart`}
                      onClick={(e) => {
                        e.stopPropagation();
                        addToBeautyCart(product, 1);
                      }}
                      className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border border-[#8fa58d]/40 bg-white/95 text-[#243f2a] shadow-sm transition hover:scale-105"
                    >
                      <CartIcon />
                    </button>
                  </div>

                  <span className="pointer-events-none absolute bottom-[12px] left-[14px] rounded-full bg-white/95 px-[12px] py-[5px] font-['Inter',sans-serif] text-[11px] font-medium text-[#243f2a] opacity-0 shadow-sm transition-opacity duration-300 group-hover:opacity-100">
                    Click to view details
                  </span>
                </div>

                {/* Product Info */}
                <div className="mt-[20px] flex flex-1 flex-col justify-between">
                  <div>
                    <p className="mb-[5px] mt-0 font-['Inter',sans-serif] text-[12px] font-medium uppercase tracking-[0.14em] text-[#8fa58d]">
                      {product.brand} • {product.volume}
                    </p>

                    <h3 className="m-0 font-['Inter',sans-serif] text-[22px] font-semibold uppercase leading-tight tracking-[-0.03em] text-[#243f2a] max-[767px]:text-[20px]">
                      {product.name}
                    </h3>

                    <p className="mb-0 mt-[8px] line-clamp-2 font-['Inter',sans-serif] text-[14px] leading-[1.5] text-[#5c7a5d]">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-[18px] flex items-center justify-between gap-[12px] border-t border-[#8fa58d]/20 pt-[16px]">
                    <div>
                      <p className="m-0 font-['Inter',sans-serif] text-[22px] font-bold leading-none text-[#243f2a]">
                        {formatLkr(product.price)}
                      </p>
                      <div className="mt-[6px] flex items-center gap-[5px]">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <img
                            key={star}
                            src={starIcon}
                            alt=""
                            className={`h-[14px] w-[14px] object-contain ${
                              star <= Math.floor(product.rating)
                                ? "opacity-100"
                                : "opacity-35"
                            }`}
                          />
                        ))}
                        <span className="ml-[3px] font-['Inter',sans-serif] text-[13px] text-[#5c7a5d]">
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
                      className="h-[44px] cursor-pointer rounded-[12px] border-0 bg-[#243f2a] px-[18px] font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#1a2f1f]"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {onOpenShop && (
          <div className="mt-[44px] text-center">
            <button
              type="button"
              onClick={onOpenShop}
              className="inline-flex h-[54px] cursor-pointer items-center justify-center gap-[12px] rounded-full border border-[#243f2a] bg-transparent px-[32px] font-['Inter',sans-serif] text-[14px] font-semibold uppercase tracking-[0.12em] text-[#243f2a] transition hover:bg-[#243f2a] hover:text-white"
            >
              <span>Browse All 11 Products in Shop</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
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

export default FeaturedProducts;
