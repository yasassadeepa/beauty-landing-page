import { useEffect, useRef, useState } from "react";
import { BRAND_INFO, formatLkr } from "../../data/products";
import { getCustomerProfile, getCustomerToken, getStoredReferralId, placeOrder } from "../../utils/referralTracker";

const getStoredCartSummary = () => {
  if (typeof window === "undefined") {
    return { items: [], count: 0, total: 0 };
  }

  try {
    const items =
      JSON.parse(window.localStorage.getItem("beautyCartItems")) || [];
    const count = items.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0
    );
    const total = items.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
      0
    );
    return { items, count, total };
  } catch {
    return { items: [], count: 0, total: 0 };
  }
};

const saveCartSummary = (items) => {
  const count = items.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );
  const total = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  localStorage.setItem("beautyCartItems", JSON.stringify(items));
  localStorage.setItem("beautyCartCount", String(count));
  localStorage.setItem("beautyCartTotal", String(total));

  return { items, count, total };
};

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

const StarIcon = ({ isActive = true }) => (
  <svg
    viewBox="0 0 20 20"
    aria-hidden="true"
    className={`h-[12px] w-[12px] ${
      isActive ? "text-[#243f2a]" : "text-[#8fa58d]/30"
    }`}
  >
    <path
      d="M10 1.4L12.64 6.75L18.55 7.61L14.28 11.77L15.29 17.65L10 14.87L4.71 17.65L5.72 11.77L1.45 7.61L7.36 6.75L10 1.4Z"
      fill="currentColor"
    />
  </svg>
);

const CartDrawer = () => {
  const initialCart = getStoredCartSummary();
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState(initialCart.items);
  const [cartTotal, setCartTotal] = useState(initialCart.total);
  const [checkoutNotice, setCheckoutNotice] = useState(false);
  const [codForm, setCodForm] = useState({ name: "", phone: "", address: "", email: "" });
  const [codSubmitting, setCodSubmitting] = useState(false);
  const [codResult, setCodResult] = useState(null);
  const [codError, setCodError] = useState("");
  const referredBy = getStoredReferralId();
  const [toast, setToast] = useState({
    isOpen: false,
    productName: "",
    productImage: "",
    productRating: 5,
    productPrice: 0,
  });

  const toastTimerRef = useRef(null);

  const syncCartState = (summary = getStoredCartSummary()) => {
    setCartItems(summary.items);
    setCartTotal(summary.total);
  };

  const showCartToast = (product = {}) => {
    setToast({
      isOpen: true,
      productName: product.name || product.productName || "Product",
      productImage: product.image || product.productImage || "",
      productRating: Number(product.rating || product.productRating || 5),
      productPrice: Number(product.price || product.productPrice || 0),
    });

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, isOpen: false }));
    }, 2600);
  };

  const updateCartItems = (nextItems) => {
    const summary = saveCartSummary(nextItems);
    syncCartState(summary);

    window.dispatchEvent(
      new CustomEvent("beauty-cart-updated", {
        detail: { ...summary, silent: true },
      })
    );
  };

  const increaseQuantity = (productId) => {
    updateCartItems(
      cartItems.map((item) =>
        item.id === productId
          ? { ...item, quantity: Number(item.quantity || 0) + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (productId) => {
    updateCartItems(
      cartItems
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.max(Number(item.quantity || 0) - 1, 0) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (productId) => {
    updateCartItems(cartItems.filter((item) => item.id !== productId));
  };

  useEffect(() => {
    const handleOpenCart = () => {
      syncCartState();
      setCartOpen(true);
    };

    const handleCartUpdated = (event) => {
      syncCartState(getStoredCartSummary());
      if (event.detail?.silent) return;

      const addedProduct =
        event.detail?.product ||
        event.detail?.addedItem ||
        event.detail?.item ||
        event.detail?.items?.[event.detail.items.length - 1] ||
        {};
      showCartToast(addedProduct);
    };

    const handleStorageChange = (event) => {
      if (
        event.key === "beautyCartItems" ||
        event.key === "beautyCartCount" ||
        event.key === "beautyCartTotal"
      ) {
        syncCartState();
      }
    };

    const handleCustomerUpdated = (e) => {
      const u = e.detail?.user;
      if (u) {
        setCodForm((prev) => ({
          name: prev.name || u.fullName || "",
          phone: prev.phone || u.phone || "",
          address: prev.address || u.address || "",
          email: prev.email || u.email || "",
        }));
      }
    };

    if (getCustomerToken()) {
      getCustomerProfile()
        .then((res) => {
          const u = res.user;
          if (u) {
            setCodForm((prev) => ({
              name: prev.name || u.fullName || "",
              phone: prev.phone || u.phone || "",
              address: prev.address || u.address || "",
              email: prev.email || u.email || "",
            }));
          }
        })
        .catch(() => {});
    }

    window.addEventListener("beauty-open-cart", handleOpenCart);
    window.addEventListener("beauty-cart-updated", handleCartUpdated);
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("kiyoni-customer-updated", handleCustomerUpdated);

    return () => {
      window.removeEventListener("beauty-open-cart", handleOpenCart);
      window.removeEventListener("beauty-cart-updated", handleCartUpdated);
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("kiyoni-customer-updated", handleCustomerUpdated);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  return (
    <>
      {/* ==================== Add To Cart Toast ==================== */}
      <div
        className={`fixed bottom-[24px] left-[24px] z-[160] w-[min(calc(100%_-_32px),345px)] overflow-hidden rounded-[14px] border border-[#8fa58d]/35 bg-[#f7faf4]/95 shadow-[0_18px_46px_rgba(12,35,17,0.18)] backdrop-blur-md transition-all duration-500 max-[767px]:bottom-[16px] max-[767px]:left-[16px] max-[767px]:w-[min(calc(100%_-_32px),320px)] ${
          toast.isOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-5 opacity-0"
        }`}
        role="status"
        aria-live="polite"
      >
        <div className="grid grid-cols-[64px_1fr_78px] items-center gap-[12px] px-[14px] py-[12px]">
          <div className="flex h-[64px] w-[64px] items-center justify-center overflow-hidden rounded-[10px] bg-white p-[6px]">
            {toast.productImage ? (
              <img
                src={toast.productImage}
                alt={toast.productName}
                className="block h-full w-full object-contain"
              />
            ) : (
              <span className="font-['Cormorant_Garamond',serif] text-[28px] text-[#8fa58d]">
                K
              </span>
            )}
          </div>

          <div className="min-w-0">
            <p className="mb-[5px] mt-0 font-['Inter',sans-serif] text-[10px] font-medium uppercase leading-none tracking-[0.18em] text-[#8fa58d]">
              Added to cart
            </p>
            <h3 className="m-0 truncate font-['Inter',sans-serif] text-[15px] font-medium uppercase leading-none tracking-[-0.02em] text-[#243f2a]">
              {toast.productName}
            </h3>
            <div className="mt-[8px] flex items-center gap-[8px]">
              <div className="flex items-center gap-[2px]">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon
                    key={star}
                    isActive={star <= Math.floor(toast.productRating)}
                  />
                ))}
              </div>
              <span className="font-['Inter',sans-serif] text-[12px] leading-none text-[#5c7a5d]">
                {toast.productRating.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="flex h-full items-center justify-end border-l border-[#8fa58d]/20 pl-[10px]">
            {toast.productPrice > 0 && (
              <span className="font-['Inter',sans-serif] text-[14px] font-bold leading-none text-[#243f2a]">
                {formatLkr(toast.productPrice)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ==================== Cart Overlay ==================== */}
      <div
        className={`fixed inset-0 z-[155] bg-black/35 backdrop-blur-[2px] transition-all duration-300 ${
          cartOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
        onClick={() => setCartOpen(false)}
      />

      {/* ==================== Cart Drawer ==================== */}
      <aside
        id="cart"
        className={`fixed right-0 top-0 z-[165] flex h-[100dvh] w-[min(calc(100%_-_24px),400px)] flex-col overflow-hidden border-l border-[#8fa58d]/35 bg-[#f7faf4] shadow-[-22px_0_80px_rgba(12,35,17,0.22)] transition-all duration-500 max-[767px]:w-[min(calc(100%_-_18px),360px)] ${
          cartOpen
            ? "visible translate-x-0 opacity-100"
            : "invisible translate-x-full opacity-0"
        }`}
        aria-hidden={!cartOpen}
      >
        <div className="flex items-start justify-between gap-[16px] border-b border-[#8fa58d]/25 px-[20px] py-[20px]">
          <div>
            <p className="mb-[6px] mt-0 font-['Inter',sans-serif] text-[11px] font-medium uppercase tracking-[0.22em] text-[#8fa58d]">
              Shopping cart
            </p>
            <h2 className="m-0 font-['Cormorant_Garamond',serif] text-[34px] font-light leading-none tracking-[-0.045em] text-[#243f2a]">
              Your items
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#8fa58d]/35 bg-transparent p-0 text-[#243f2a] transition hover:bg-[#e6eee2]"
            aria-label="Close cart"
          >
            <CloseIcon className="h-[17px] w-[17px]" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-[20px] py-[20px]">
          {cartItems.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center py-[34px] text-center">
              <p className="m-0 font-['Cormorant_Garamond',serif] text-[31px] font-light leading-[1.08] tracking-[-0.04em] text-[#243f2a]">
                Your cart is empty
              </p>
              <p className="mx-auto mb-0 mt-[10px] max-w-[260px] font-['Inter',sans-serif] text-[14px] leading-[1.55] text-[#5c7a5d]">
                Add your favorite Kiyoni &amp; Aarya Ayurveda products and they
                will appear here.
              </p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-[22px] h-[46px] cursor-pointer rounded-[10px] border-0 bg-[#243f2a] px-[22px] font-['Inter',sans-serif] text-[13px] font-medium uppercase tracking-[0.12em] text-white"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-[16px]">
              {cartItems.map((item) => (
                <article
                  key={item.id}
                  className="grid grid-cols-[76px_1fr] gap-[14px] border-b border-[#8fa58d]/20 pb-[16px]"
                >
                  <div className="flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-[12px] bg-white p-[6px]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="block h-full w-full object-contain"
                    />
                  </div>

                  <div>
                    <div className="flex items-start justify-between gap-[10px]">
                      <div>
                        <h3 className="m-0 font-['Inter',sans-serif] text-[15px] font-medium uppercase leading-tight tracking-[-0.02em] text-[#243f2a]">
                          {item.name}
                        </h3>
                        <p className="mb-0 mt-[6px] font-['Inter',sans-serif] text-[14px] font-medium text-[#5c7a5d]">
                          {formatLkr(item.price)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeCartItem(item.id)}
                        className="cursor-pointer border-0 bg-transparent p-0 font-['Inter',sans-serif] text-[11px] uppercase tracking-[0.1em] text-[#8fa58d] transition hover:text-[#243f2a]"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mt-[12px] flex items-center justify-between gap-[12px]">
                      <div className="flex h-[32px] items-center rounded-[8px] border border-[#8fa58d]/35 bg-white">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item.id)}
                          className="h-full w-[32px] cursor-pointer border-0 bg-transparent text-[17px] text-[#243f2a]"
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          −
                        </button>
                        <span className="min-w-[30px] text-center font-['Inter',sans-serif] text-[13px] text-[#243f2a]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => increaseQuantity(item.id)}
                          className="h-full w-[32px] cursor-pointer border-0 bg-transparent text-[17px] text-[#243f2a]"
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          +
                        </button>
                      </div>

                      <p className="m-0 font-['Inter',sans-serif] text-[15px] font-bold text-[#243f2a]">
                        {formatLkr(Number(item.price) * Number(item.quantity))}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="border-t border-[#8fa58d]/25 px-[20px] py-[20px]">
            <div className="mb-[16px] flex items-center justify-between">
              <span className="font-['Inter',sans-serif] text-[14px] uppercase tracking-[0.12em] text-[#5c7a5d]">
                Subtotal
              </span>
              <strong className="font-['Inter',sans-serif] text-[21px] text-[#243f2a]">
                {formatLkr(cartTotal)}
              </strong>
            </div>

            {checkoutNotice && (
              <div className="mb-[14px] rounded-[10px] border border-[#8fa58d]/40 bg-[#e6eee2] p-[12px] text-left">
                <p className="m-0 font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.08em] text-[#243f2a]">
                  Cash on Delivery Order
                </p>
                {referredBy && (
                  <p className="mb-0 mt-[4px] font-['Inter',sans-serif] text-[12px] font-medium text-[#243f2a]">
                    Referral ID: <strong>{referredBy}</strong>
                  </p>
                )}
                {codResult ? (
                  <div className="mt-[8px] rounded-[8px] bg-white p-[10px] text-[12px] text-[#243f2a]">
                    <p className="m-0 font-semibold">
                      Order Confirmed: {codResult.orderNumber}
                    </p>
                    <p className="mb-0 mt-[4px] text-[#4f744e]">
                      Our team will call {codResult.customerPhone} shortly to confirm delivery.
                    </p>
                  </div>
                ) : (
                  <div className="mt-[8px] flex flex-col gap-[8px]">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={codForm.name}
                      onChange={(e) => setCodForm((p) => ({ ...p, name: e.target.value }))}
                      className="h-[36px] w-full rounded-[8px] border border-[#8fa58d]/45 bg-white px-[10px] text-[13px] text-[#243f2a] outline-none"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number (e.g. 0771234567)"
                      value={codForm.phone}
                      onChange={(e) => setCodForm((p) => ({ ...p, phone: e.target.value }))}
                      className="h-[36px] w-full rounded-[8px] border border-[#8fa58d]/45 bg-white px-[10px] text-[13px] text-[#243f2a] outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Delivery Address"
                      value={codForm.address}
                      onChange={(e) => setCodForm((p) => ({ ...p, address: e.target.value }))}
                      className="h-[36px] w-full rounded-[8px] border border-[#8fa58d]/45 bg-white px-[10px] text-[13px] text-[#243f2a] outline-none"
                    />
                    {codError && (
                      <p className="m-0 text-[12px] text-red-700">{codError}</p>
                    )}
                    <button
                      type="button"
                      disabled={codSubmitting}
                      onClick={async () => {
                        setCodError("");
                        if (!codForm.name.trim() || !codForm.phone.trim() || !codForm.address.trim()) {
                          setCodError("Please enter your name, phone, and address.");
                          return;
                        }
                        setCodSubmitting(true);
                        try {
                          const order = await placeOrder({
                            idempotencyKey: `cod_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                            customerName: codForm.name.trim(),
                            customerPhone: codForm.phone.trim(),
                            customerEmail: codForm.email?.trim() || "",
                            shippingAddress: codForm.address.trim(),
                            paymentMethod: "COD",
                            referredByCode: referredBy || "",
                            items: cartItems.map((i) => ({
                              sku: i.id,
                              quantity: Number(i.quantity || 1),
                            })),
                          });
                          setCodResult(order);
                          updateCartItems([]);
                        } catch (err) {
                          setCodError(err?.message || "Failed to place order. Call " + BRAND_INFO.hotline);
                        } finally {
                          setCodSubmitting(false);
                        }
                      }}
                      className="h-[38px] w-full cursor-pointer rounded-[8px] border-0 bg-[#243f2a] text-[12px] font-semibold uppercase tracking-[0.1em] text-white disabled:opacity-60"
                    >
                      {codSubmitting ? "Submitting..." : "Confirm COD Order"}
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setCodResult(null);
                setCodError("");
                setCheckoutNotice((prev) => !prev);
              }}
              className="h-[50px] w-full cursor-pointer rounded-[10px] border-0 bg-[#243f2a] font-['Inter',sans-serif] text-[13px] font-medium uppercase tracking-[0.14em] text-white transition hover:bg-[#1a2f1f]"
            >
              Order (Cash on Delivery)
            </button>

            <button
              type="button"
              onClick={() => updateCartItems([])}
              className="mt-[10px] h-[42px] w-full cursor-pointer rounded-[10px] border border-[#8fa58d]/35 bg-transparent font-['Inter',sans-serif] text-[12px] font-medium uppercase tracking-[0.14em] text-[#243f2a] transition hover:bg-[#e6eee2]"
            >
              Clear cart
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default CartDrawer;

