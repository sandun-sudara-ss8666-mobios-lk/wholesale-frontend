const GUEST_CART_KEY = "guest_cart";

const isBrowser = () => typeof window !== "undefined";

export const extractMediaFilename = (val) => {
  if (!val || typeof val !== "string") return val || null;
  const trimmed = val.trim();
  const mediaMatch = trimmed.match(/(?:^|\/)media\/([^?#]+)/);
  if (mediaMatch && mediaMatch[1]) {
    return mediaMatch[1];
  }
  return trimmed;
};

const createStockError = (message) => {
  const error = new Error(message);
  error.status = 400;
  error.response = { data: { message } };
  return error;
};

export const isTruthyDeliveryFlag = (val) => {
  if (val === true || val === 1) return true;
  if (val === false || val === 0 || val === null || val === undefined) return false;
  if (typeof val === "string") {
    const s = val.trim().toLowerCase();
    return s === "1" || s === "true" || s === "y" || s === "yes";
  }
  return Boolean(val);
};

export const isItemEligibleForDeliveryType = (item, type) => {
  if (!type) return true;
  const prod = item?.product || item || {};

  if (type === "pickup") {
    return isTruthyDeliveryFlag(
      prod?.is_pickup_available ??
      item?.is_pickup_available ??
      prod?.isPickupAvailable
    );
  }

  if (type === "delivery") {
    const rawShipping =
      prod?.is_shipping_available ??
      item?.is_shipping_available ??
      prod?.isShippingAvailable;

    const isFreeShipping =
      isTruthyDeliveryFlag(prod?.free_shipping) ||
      isTruthyDeliveryFlag(prod?.freeShiping) ||
      isTruthyDeliveryFlag(prod?.is_free_delivery) ||
      isTruthyDeliveryFlag(prod?.isFreeShipping) ||
      isTruthyDeliveryFlag(item?.free_shipping) ||
      isTruthyDeliveryFlag(item?.is_free_delivery);

    if (
      rawShipping === false ||
      rawShipping === 0 ||
      rawShipping === "0" ||
      String(rawShipping).toLowerCase() === "false" ||
      String(rawShipping).toLowerCase() === "n"
    ) {
      return isFreeShipping;
    }

    if (rawShipping !== undefined && rawShipping !== null) {
      return isTruthyDeliveryFlag(rawShipping) || isFreeShipping;
    }

    // Default to true if not specified for standard products
    return true;
  }

  if (type === "contactVendor") {
    return isTruthyDeliveryFlag(
      prod?.is_contact_delivery_available ??
      item?.is_contact_delivery_available ??
      prod?.isContactDeliveryAvailable
    );
  }

  return false;
};

export const getGuestCart = () => {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => {
      const prod = item.product || {};
      const rawThumb = prod.thumbnail || prod.imageSrc || prod.image || prod.productImg;
      const cleanThumb = extractMediaFilename(rawThumb);
      const combo = item.productAttributeCombination;
      const comboImg = combo?.image ? extractMediaFilename(combo.image) : cleanThumb;

      const isShippingAvail =
        prod.is_shipping_available !== undefined
          ? isTruthyDeliveryFlag(prod.is_shipping_available)
          : item.is_shipping_available !== undefined
            ? isTruthyDeliveryFlag(item.is_shipping_available)
            : prod.isShippingAvailable !== undefined
              ? isTruthyDeliveryFlag(prod.isShippingAvailable)
              : true;

      const isPickupAvail =
        prod.is_pickup_available !== undefined
          ? isTruthyDeliveryFlag(prod.is_pickup_available)
          : item.is_pickup_available !== undefined
            ? isTruthyDeliveryFlag(item.is_pickup_available)
            : prod.isPickupAvailable !== undefined
              ? isTruthyDeliveryFlag(prod.isPickupAvailable)
              : false;

      const isContactAvail =
        prod.is_contact_delivery_available !== undefined
          ? isTruthyDeliveryFlag(prod.is_contact_delivery_available)
          : item.is_contact_delivery_available !== undefined
            ? isTruthyDeliveryFlag(item.is_contact_delivery_available)
            : prod.isContactDeliveryAvailable !== undefined
              ? isTruthyDeliveryFlag(prod.isContactDeliveryAvailable)
              : false;

      const isFreeDelivery =
        isTruthyDeliveryFlag(prod.is_free_delivery) ||
        isTruthyDeliveryFlag(prod.free_shipping) ||
        isTruthyDeliveryFlag(prod.freeShiping) ||
        isTruthyDeliveryFlag(prod.isFreeShipping) ||
        isTruthyDeliveryFlag(item.is_free_delivery) ||
        isTruthyDeliveryFlag(item.free_shipping);

      return {
        ...item,
        is_shipping_available: isShippingAvail,
        is_pickup_available: isPickupAvail,
        is_contact_delivery_available: isContactAvail,
        free_shipping: isFreeDelivery,
        is_free_delivery: isFreeDelivery,
        product: {
          ...prod,
          thumbnail: cleanThumb || prod.thumbnail || null,
          image: cleanThumb || prod.image || null,
          is_shipping_available: isShippingAvail,
          is_pickup_available: isPickupAvail,
          is_contact_delivery_available: isContactAvail,
          free_shipping: isFreeDelivery,
          is_free_delivery: isFreeDelivery,
        },
        productAttributeCombination: combo
          ? {
              ...combo,
              image: comboImg || combo.image || null,
            }
          : null,
      };
    });
  } catch (err) {
    console.error("Failed to parse guest cart from localStorage:", err);
    return [];
  }
};

export const saveGuestCart = (cartItems) => {
  if (!isBrowser()) return;
  try {
    const safeCart = Array.isArray(cartItems) ? cartItems : [];
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(safeCart));
    window.dispatchEvent(new Event("cart-updated"));
  } catch (err) {
    console.error("Failed to save guest cart to localStorage:", err);
  }
};

export const clearGuestCart = () => {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(GUEST_CART_KEY);
    window.dispatchEvent(new Event("cart-updated"));
  } catch (err) {
    console.error("Failed to clear guest cart from localStorage:", err);
  }
};

const buildGuestItemId = (productId, variationId) => {
  const normVar =
    variationId !== null && variationId !== undefined && variationId !== 0 && variationId !== "0"
      ? String(variationId)
      : "default";
  return `guest_${productId}_${normVar}`;
};

export const resolveProductStock = (product = {}, combination = null) => {
  // If a variation/combination is selected and has stock defined, variant stock takes precedence
  if (combination && combination.stock !== undefined && combination.stock !== null) {
    return Number(combination.stock);
  }

  // Otherwise check base product stock
  const rawStock =
    product?.current_stock ??
    product?.stockCount ??
    product?.stock ??
    product?.total_stock;

  if (rawStock !== undefined && rawStock !== null && !isNaN(Number(rawStock))) {
    return Number(rawStock);
  }

  return Infinity;
};

export const checkProductAvailability = (product = {}) => {
  const isDeleted =
    product?.is_deleted === true ||
    product?.is_deleted === 1 ||
    String(product?.is_deleted).toLowerCase() === "y" ||
    String(product?.is_deleted).toLowerCase() === "yes";

  if (isDeleted) {
    throw createStockError("This product is no longer available.");
  }

  const isInactive =
    product?.status !== undefined &&
    product?.status !== null &&
    (product?.status === 0 ||
      product?.status === "0" ||
      String(product?.status).toLowerCase() === "inactive" ||
      String(product?.status).toLowerCase() === "disabled");

  if (isInactive) {
    throw createStockError("This product is currently inactive.");
  }

  const isDisapproved =
    product?.is_approved !== undefined &&
    product?.is_approved !== null &&
    (product?.is_approved === 0 ||
      product?.is_approved === "0" ||
      String(product?.is_approved).toLowerCase() === "n" ||
      product?.is_approved === false);

  if (isDisapproved) {
    throw createStockError("This product is currently not available for purchase.");
  }
};

export const addToGuestCart = ({
  product_id,
  variation_id = null,
  qty = 1,
  product = {},
  productAttributeCombination = null,
}) => {
  if (!product_id) {
    throw createStockError("Product ID is required to add to cart.");
  }

  // 1. Check Product Availability (status, is_deleted, approval)
  checkProductAvailability(product);

  const currentCart = getGuestCart();
  const normVarId =
    variation_id !== null && variation_id !== undefined && variation_id !== 0 && variation_id !== "0"
      ? String(variation_id)
      : null;

  // Resolve combination from product list if not directly passed
  let combination = productAttributeCombination;
  if (!combination && normVarId) {
    const comboList = product?.combinations ?? product?.combination;
    if (Array.isArray(comboList)) {
      combination = comboList.find((c) => String(c.id) === normVarId) || null;
    }
  }

  // 2. Check Available Stock (variant stock or product stock)
  const availableStock = resolveProductStock(product, combination);

  // If stock is 0 or less, reject as out of stock
  if (availableStock <= 0) {
    throw createStockError("Product is currently out of stock.");
  }

  const parsedQty = Math.max(1, Number(qty) || 1);

  // Check MOQ if configured
  const moq = Number(product?.minimum_order_qty ?? product?.moq ?? 1);
  if (moq > 1 && parsedQty < moq) {
    throw createStockError(`Minimum order quantity for this item is ${moq}.`);
  }

  const existingIndex = currentCart.findIndex((item) => {
    const itemPid = String(item.product_id ?? item.product?.id ?? "");
    const itemVarId =
      item.variation_id !== null && item.variation_id !== undefined && item.variation_id !== 0 && item.variation_id !== "0"
        ? String(item.variation_id)
        : null;
    return itemPid === String(product_id) && itemVarId === normVarId;
  });

  if (existingIndex > -1) {
    const existingItem = currentCart[existingIndex];
    const newQuantity = Number(existingItem.quantity || 1) + parsedQty;

    const itemCombination = combination || existingItem.productAttributeCombination;
    const itemProduct = { ...existingItem.product, ...(product || {}) };
    const stockLimit = resolveProductStock(itemProduct, itemCombination);

    if (stockLimit <= 0) {
      throw createStockError("Product is currently out of stock.");
    }

    if (stockLimit !== Infinity && newQuantity > stockLimit) {
      throw createStockError("Total quantity exceeds available stock.");
    }

    const rawImage =
      product?.thumbnail ??
      product?.imageSrc ??
      product?.image ??
      product?.productImg ??
      product?.hoverImage ??
      product?.images?.[0] ??
      null;
    const cleanThumbnail = extractMediaFilename(rawImage);

    const existingThumbnail =
      cleanThumbnail ||
      existingItem.product?.thumbnail ||
      extractMediaFilename(existingItem.product?.imageSrc || existingItem.product?.image);

    const isExistingShippingAvail =
      product?.is_shipping_available !== undefined
        ? isTruthyDeliveryFlag(product.is_shipping_available)
        : existingItem.product?.is_shipping_available !== undefined
          ? isTruthyDeliveryFlag(existingItem.product.is_shipping_available)
          : true;

    const isExistingPickupAvail =
      product?.is_pickup_available !== undefined
        ? isTruthyDeliveryFlag(product.is_pickup_available)
        : existingItem.product?.is_pickup_available !== undefined
          ? isTruthyDeliveryFlag(existingItem.product.is_pickup_available)
          : false;

    const isExistingContactAvail =
      product?.is_contact_delivery_available !== undefined
        ? isTruthyDeliveryFlag(product.is_contact_delivery_available)
        : existingItem.product?.is_contact_delivery_available !== undefined
          ? isTruthyDeliveryFlag(existingItem.product.is_contact_delivery_available)
          : false;

    const isExistingFreeDelivery =
      isTruthyDeliveryFlag(product?.is_free_delivery) ||
      isTruthyDeliveryFlag(product?.free_shipping) ||
      isTruthyDeliveryFlag(product?.freeShiping) ||
      isTruthyDeliveryFlag(existingItem.product?.is_free_delivery) ||
      isTruthyDeliveryFlag(existingItem.product?.free_shipping);

    currentCart[existingIndex] = {
      ...existingItem,
      quantity: newQuantity,
      is_shipping_available: isExistingShippingAvail,
      is_pickup_available: isExistingPickupAvail,
      is_contact_delivery_available: isExistingContactAvail,
      free_shipping: isExistingFreeDelivery,
      is_free_delivery: isExistingFreeDelivery,
      product: {
        ...existingItem.product,
        ...(product || {}),
        thumbnail: existingThumbnail,
        image: existingThumbnail,
        imageSrc: rawImage || existingItem.product?.imageSrc,
        current_stock: stockLimit !== Infinity ? stockLimit : existingItem.product?.current_stock,
        quantity: newQuantity,
        is_shipping_available: isExistingShippingAvail,
        is_pickup_available: isExistingPickupAvail,
        is_contact_delivery_available: isExistingContactAvail,
        free_shipping: isExistingFreeDelivery,
        is_free_delivery: isExistingFreeDelivery,
      },
      productAttributeCombination: itemCombination
        ? {
            ...existingItem.productAttributeCombination,
            ...itemCombination,
            stock: stockLimit !== Infinity ? stockLimit : existingItem.productAttributeCombination?.stock,
          }
        : null,
    };
  } else {
    if (availableStock !== Infinity && parsedQty > availableStock) {
      throw createStockError("Total quantity exceeds available stock.");
    }

    const isShippingAvail =
      product?.is_shipping_available !== undefined
        ? isTruthyDeliveryFlag(product.is_shipping_available)
        : product?.isShippingAvailable !== undefined
          ? isTruthyDeliveryFlag(product.isShippingAvailable)
          : true;

    const isPickupAvail =
      product?.is_pickup_available !== undefined
        ? isTruthyDeliveryFlag(product.is_pickup_available)
        : product?.isPickupAvailable !== undefined
          ? isTruthyDeliveryFlag(product.isPickupAvailable)
          : false;

    const isContactAvail =
      product?.is_contact_delivery_available !== undefined
        ? isTruthyDeliveryFlag(product.is_contact_delivery_available)
        : product?.isContactDeliveryAvailable !== undefined
          ? isTruthyDeliveryFlag(product.isContactDeliveryAvailable)
          : false;

    const isFreeDelivery =
      isTruthyDeliveryFlag(product?.is_free_delivery) ||
      isTruthyDeliveryFlag(product?.free_shipping) ||
      isTruthyDeliveryFlag(product?.freeShiping) ||
      isTruthyDeliveryFlag(product?.isFreeShipping);

    const rawImage =
      product?.thumbnail ??
      product?.imageSrc ??
      product?.image ??
      product?.productImg ??
      product?.hoverImage ??
      product?.images?.[0] ??
      null;
    const cleanThumbnail = extractMediaFilename(rawImage);

    const rawComboImage = combination?.image ?? combination?.combinationImage ?? cleanThumbnail;
    const cleanComboImage = extractMediaFilename(rawComboImage);

    const cartItemId = buildGuestItemId(product_id, variation_id);
    const normalizedProduct = {
      ...(product || {}),
      id: product_id,
      name: product?.name ?? product?.title ?? product?.productTitle ?? "Product",
      thumbnail: cleanThumbnail,
      image: cleanThumbnail,
      imageSrc: rawImage,
      unit_price: Number(product?.unit_price ?? product?.price ?? 0),
      discount: Number(product?.discount ?? 0),
      discount_type: product?.discount_type ?? product?.discountType ?? null,
      current_stock: availableStock !== Infinity ? availableStock : Number(product?.current_stock ?? product?.stockCount ?? 999),
      minimum_order_qty: moq,
      slug: product?.slug ?? product?.productSlug ?? "",
      is_deleted: product?.is_deleted ?? false,
      is_free_delivery: isFreeDelivery,
      free_shipping: isFreeDelivery,
      is_shipping_available: isShippingAvail,
      is_pickup_available: isPickupAvail,
      is_contact_delivery_available: isContactAvail,
      shipping_cost: Number(product?.shipping_cost ?? product?.shippingCost ?? 0),
      is_multiply_qty: product?.is_multiply_qty ?? false,
      tax: product?.tax ?? 0,
      tax_type: product?.tax_type ?? null,
      tax_model: product?.tax_model ?? null,
      shop: product?.shop ?? null,
      quantity: parsedQty,
    };

    const normalizedCombination = combination
      ? {
          ...combination,
          id: variation_id || combination.id,
          price: combination.price ?? normalizedProduct.unit_price,
          image: cleanComboImage,
          variation: combination.variation ?? null,
          stock: combination.stock ?? normalizedProduct.current_stock,
        }
      : null;

    const newItem = {
      id: cartItemId,
      cart_product_id: cartItemId,
      product_id: product_id,
      variation_id: normVarId,
      quantity: parsedQty,
      is_shipping_available: isShippingAvail,
      is_pickup_available: isPickupAvail,
      is_contact_delivery_available: isContactAvail,
      free_shipping: isFreeDelivery,
      is_free_delivery: isFreeDelivery,
      product: normalizedProduct,
      productAttributeCombination: normalizedCombination,
    };

    currentCart.push(newItem);
  }

  saveGuestCart(currentCart);
  return {
    status: 200,
    message: "Product added to cart successfully",
    data: currentCart,
  };
};

export const updateGuestCartQuantity = (productIdOrOptions, variationIdOrQty = null, qtyParam = null) => {
  let productId = productIdOrOptions;
  let rawVarId = variationIdOrQty;
  let newQty = qtyParam;

  if (typeof productIdOrOptions === "object" && productIdOrOptions !== null) {
    productId = productIdOrOptions.product_id ?? productIdOrOptions.productId ?? productIdOrOptions.id;
    rawVarId = productIdOrOptions.variation_id ?? productIdOrOptions.variationId ?? null;
    newQty = productIdOrOptions.qty ?? productIdOrOptions.quantity ?? null;
  } else if (qtyParam === null && typeof variationIdOrQty === "number") {
    rawVarId = null;
    newQty = variationIdOrQty;
  }

  const currentCart = getGuestCart();
  const normVarId =
    rawVarId !== null && rawVarId !== undefined && rawVarId !== 0 && rawVarId !== "0"
      ? String(rawVarId)
      : null;

  const targetIndex = currentCart.findIndex((item) => {
    return (
      String(item.id) === String(productId) ||
      String(item.cart_product_id) === String(productId) ||
      (String(item.product_id ?? item.product?.id ?? "") === String(productId) &&
        (normVarId ? String(item.variation_id) === normVarId : true))
    );
  });

  if (targetIndex === -1) {
    return { status: 404, message: "Item not found in cart", data: currentCart };
  }

  const numericQty = Number(newQty);
  if (numericQty <= 0) {
    currentCart.splice(targetIndex, 1);
  } else {
    const item = currentCart[targetIndex];
    checkProductAvailability(item.product);

    const availableStock = resolveProductStock(item.product, item.productAttributeCombination);

    if (availableStock <= 0) {
      throw createStockError("Product is currently out of stock.");
    }

    if (availableStock !== Infinity && numericQty > availableStock) {
      throw createStockError("Total quantity exceeds available stock.");
    }

    currentCart[targetIndex] = {
      ...item,
      quantity: numericQty,
      product: {
        ...item.product,
        quantity: numericQty,
      },
    };
  }

  saveGuestCart(currentCart);
  return {
    status: 200,
    message: "Cart updated successfully",
    data: currentCart,
  };
};

export const removeFromGuestCart = (productIdOrOptions, variationId = null) => {
  let productId = productIdOrOptions;
  let rawVarId = variationId;

  if (typeof productIdOrOptions === "object" && productIdOrOptions !== null) {
    productId = productIdOrOptions.product_id ?? productIdOrOptions.productId ?? productIdOrOptions.id;
    rawVarId = productIdOrOptions.variation_id ?? productIdOrOptions.variationId ?? null;
  }

  const currentCart = getGuestCart();
  const normVarId =
    rawVarId !== null && rawVarId !== undefined && rawVarId !== 0 && rawVarId !== "0"
      ? String(rawVarId)
      : null;

  const updatedCart = currentCart.filter((item) => {
    if (String(item.id) === String(productId) || String(item.cart_product_id) === String(productId)) {
      return false;
    }
    const isMatchingPid = String(item.product_id ?? item.product?.id ?? "") === String(productId);
    if (!isMatchingPid) return true;

    if (normVarId !== null) {
      const itemVarId =
        item.variation_id !== null && item.variation_id !== undefined && item.variation_id !== 0 && item.variation_id !== "0"
          ? String(item.variation_id)
          : null;
      return itemVarId !== normVarId;
    }
    return false;
  });

  saveGuestCart(updatedCart);
  return {
    status: 200,
    message: "Product removed from cart successfully",
    data: updatedCart,
  };
};

export function removeOrderedGuestItems(products) {
  const purchased = new Map(products.map(row => [buildGuestItemId(row.product_id, row.variation_id), Number(row.qty)]));
  const remaining = getGuestCart().flatMap(row => {
    const count = purchased.get(buildGuestItemId(row.product_id ?? row.product?.id, row.variation_id ?? row.productAttributeCombination?.id));
    if (!count) return [row];
    const quantity = Number(row.quantity ?? row.qty) - count;
    return quantity > 0 ? [{ ...row, quantity, product: { ...row.product, quantity } }] : [];
  });
  saveGuestCart(remaining);
}
