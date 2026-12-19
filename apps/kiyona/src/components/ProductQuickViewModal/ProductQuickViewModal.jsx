import { useEffect, useState } from "react";
import { BRAND_INFO, formatLkr } from "../../data/products";

const StarRating = ({ rating, uniqueId }) => (
  <div className="flex items-center gap-[4px]">
    {[1, 2, 3, 4, 5].map((star) => {
      const isFull = star <= Math.floor(rating);
      const isHalf = !isFull && star - rating <= 0.5;
      const gradientId = `quickViewStar-${uniqueId}-${star}`;

      return (
        <svg
          key={star}
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="h-[17px] w-[17px] text-[#B88616]"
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
            opacity={isFull || isHalf ? 1 : 0.4}
          />
        </svg>
      );
    })}
  </div>
);

const ProductQuickViewModal = ({
  product,
  onClose,
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
}) => {
  const [qtyState, setQtyState] = useState({ productId: null, value: 1 });
  const quantity =
    qtyState.productId === product?.id ? qtyState.value : 1;

  const setQuantity = (updater) => {
    setQtyState((prev) => {
      const current = prev.productId === product?.id ? prev.value : 1;
      const next = typeof updater === "function" ? updater(current) : updater;
      return { productId: product?.id ?? null, value: next };
    });
  };

  useEffect(() => {
    if (!product) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [product, onClose]);

  const handleAdd = () => {
    if (!product || Number(product.price) <= 0) return;
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-[140] bg-black/45 backdrop-blur-[3px] transition-all duration-300 ${
          product ? "visible opacity-100" : "invisible opacity-0"
        }`}
        onClick={onClose}
      />

      {/* Modal */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!product}
        className={`fixed left-1/2 top-1/2 z-[150] grid max-h-[90dvh] w-[min(calc(100%_-_28px),820px)] -translate-x-1/2 grid-cols-[44%_1fr] overflow-hidden rounded-[20px] border border-[#B88616]/35 bg-[#FAF6EE] shadow-[0_32px_90px_rgba(12,35,17,0.28)] transition-all duration-400 max-[767px]:grid-cols-1 max-[767px]:overflow-y-auto ${
          product
            ? "visible -translate-y-1/2 scale-100 opacity-100"
            : "invisible -translate-y-[46%] scale-[0.97] opacity-0"
        }`}
      >
        {product && (
          <>
            <div className="flex min-h-[360px] items-center justify-center bg-[#F5EFE4] p-[28px] max-[767px]:min-h-[240px] max-[767px]:p-[20px]">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[16px] bg-white p-[18px] shadow-[0_12px_32px_rgba(36,63,42,0.06)]">
                <img
                  src={product.image}
                  alt={product.fullName || product.name}
                  className={`block max-h-[280px] w-auto max-w-full transition-transform duration-300 max-[767px]:max-h-[200px] ${
                    product.id === "aarya-joint-pain-oil"
                      ? "h-full w-full rounded-[10px] object-cover"
                      : "object-contain"
                  }`}
                />
              </div>
            </div>

            <div className="relative flex flex-col justify-between overflow-y-auto p-[32px] max-[767px]:p-[22px]">
              <button
                type="button"
                onClick={onClose}
                className="absolute right-[18px] top-[18px] flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full border border-[#B88616]/35 bg-white p-0 text-[20px] leading-none text-[#161210] transition hover:bg-[#F5EFE4]"
                aria-label="Close product details"
              >
                ×
              </button>

              <div>
                <p className="mb-[8px] mt-0 font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.18em] text-[#6C6257]">
                  {product.brand || "AARYAN AYURVEDA"} • {product.volume}
                </p>

                <h3 className="m-0 pr-[40px] font-['Cormorant_Garamond',serif] text-[34px] font-normal leading-[1.08] tracking-[-0.03em] text-[#161210] max-[767px]:text-[28px]">
                  {product.fullName || product.name}
                </h3>

                <div className="mt-[14px] flex flex-wrap items-center justify-between gap-[12px]">
                  <p className="m-0 font-['Inter',sans-serif] text-[24px] font-bold text-[#161210]">
                    {Number(product.price) > 0 ? formatLkr(product.price) : "Price to confirm"}
                  </p>

                  {typeof product.rating === "number" && product.rating > 0 && (
                    <div className="flex items-center gap-[8px]">
                      <StarRating
                        rating={product.rating}
                        uniqueId={product.id}
                      />
                      <span className="font-['Inter',sans-serif] text-[15px] font-medium text-[#6C6257]">
                        {product.rating.toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>

                <p className="mb-0 mt-[18px] font-['Inter',sans-serif] text-[15px] leading-[1.6] text-[#6C6257]">
                  {product.description}
                </p>

                {product.benefits && product.benefits.length > 0 && (
                  <ul className="mb-0 mt-[14px] list-disc space-y-[5px] pl-[18px] font-['Inter',sans-serif] text-[13.5px] leading-[1.45] text-[#6C6257]">
                    {product.benefits.map((benefit) => (
                      <li key={benefit}>{benefit}</li>
                    ))}
                  </ul>
                )}

                {product.keyActives && (
                  <p className="mb-0 mt-[14px] rounded-[10px] bg-[#F5EFE4]/70 px-[12px] py-[10px] font-['Inter',sans-serif] text-[13px] leading-[1.45] text-[#6C6257]">
                    <strong className="text-[#161210]">Key Actives:</strong>{" "}
                    {product.keyActives}
                  </p>
                )}

                {product.howToUse && (
                  <p className="mb-0 mt-[10px] font-['Inter',sans-serif] text-[13px] leading-[1.45] text-[#6C6257]">
                    <strong className="text-[#161210]">How to use:</strong>{" "}
                    {product.howToUse}
                  </p>
                )}
              </div>

              <div className="mt-[22px] border-t border-[#B88616]/25 pt-[18px]">
                <div className="flex flex-wrap items-center gap-[12px]">
                  <div className="flex h-[46px] items-center rounded-[10px] border border-[#B88616]/40 bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="h-full w-[38px] cursor-pointer border-0 bg-transparent text-[18px] text-[#161210]"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="min-w-[28px] text-center font-['Inter',sans-serif] text-[14px] font-semibold text-[#161210]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="h-full w-[38px] cursor-pointer border-0 bg-transparent text-[18px] text-[#161210]"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!product.price}
                    onClick={handleAdd}
                    className="h-[46px] min-w-[160px] flex-1 cursor-pointer rounded-[10px] border-0 bg-[#161210] px-[20px] font-['Inter',sans-serif] text-[13px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#4A0E12] disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {product.price ? "Add to Cart" : "Price to confirm"}
                  </button>

                  {onToggleWishlist && (
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product)}
                      className={`h-[46px] cursor-pointer rounded-[10px] border px-[16px] font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.1em] transition ${
                        isWishlisted
                          ? "border-[#161210] bg-[#F5EFE4] text-[#161210]"
                          : "border-[#B88616]/45 bg-white text-[#161210] hover:bg-[#F5EFE4]"
                      }`}
                    >
                      {isWishlisted ? "Saved" : "Wishlist"}
                    </button>
                  )}
                </div>

                <p className="mb-0 mt-[10px] font-['Inter',sans-serif] text-[12px] text-[#6C6257]">
                  Cash on Delivery available • Hotline:{" "}
                  <a
                    href={`tel:${BRAND_INFO.hotlineRaw}`}
                    className="font-semibold text-[#161210] underline"
                  >
                    {BRAND_INFO.hotline}
                  </a>
                </p>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
};

export default ProductQuickViewModal;
