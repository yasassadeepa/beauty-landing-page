export const addToBeautyCart = (product, quantity = 1) => {
  if (!product || Number(product.price) <= 0) return;

  const savedCart = JSON.parse(localStorage.getItem("beautyCartItems")) || [];
  const existingProduct = savedCart.find((item) => item.id === product.id);
  const addQty = Math.max(1, Number(quantity || 1));

  const updatedCart = existingProduct
    ? savedCart.map((item) =>
        item.id === product.id
          ? {
              ...item,
              quantity: Number(item.quantity || 0) + addQty,
            }
          : item
      )
    : [
        ...savedCart,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          rating: product.rating || 5,
          image: product.image,
          quantity: addQty,
        },
      ];

  const cartCount = updatedCart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const cartTotal = updatedCart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  localStorage.setItem("beautyCartItems", JSON.stringify(updatedCart));
  localStorage.setItem("beautyCartCount", String(cartCount));
  localStorage.setItem("beautyCartTotal", String(cartTotal));

  window.dispatchEvent(
    new CustomEvent("beauty-cart-updated", {
      detail: {
        count: cartCount,
        total: cartTotal,
        items: updatedCart,
        productName: product.name,
        product,
      },
    })
  );
};

export const getStoredWishlistIds = () => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("beautyWishlistIds")) || [];
  } catch {
    return [];
  }
};

export const toggleBeautyWishlist = (product, currentWishlistIds) => {
  const savedWishlistItems =
    JSON.parse(localStorage.getItem("beautyWishlistItems")) || [];
  const exists = currentWishlistIds.includes(product.id);

  const updatedWishlistIds = exists
    ? currentWishlistIds.filter((id) => id !== product.id)
    : [...currentWishlistIds, product.id];

  const updatedWishlistItems = exists
    ? savedWishlistItems.filter((item) => item.id !== product.id)
    : [
        ...savedWishlistItems,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          rating: product.rating || 5,
          image: product.image,
        },
      ];

  localStorage.setItem("beautyWishlistIds", JSON.stringify(updatedWishlistIds));
  localStorage.setItem(
    "beautyWishlistItems",
    JSON.stringify(updatedWishlistItems)
  );
  localStorage.setItem("beautyWishlistCount", String(updatedWishlistIds.length));

  window.dispatchEvent(
    new CustomEvent("beauty-wishlist-updated", {
      detail: {
        count: updatedWishlistIds.length,
        items: updatedWishlistItems,
        product,
        active: !exists,
      },
    })
  );

  return updatedWishlistIds;
};

