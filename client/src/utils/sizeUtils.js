const DEFAULT_SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

/**
 * Compute size options and per-variant availability for any product + color.
 * Ensures every product has selectable sizes and marks unavailable variants as Sold Out.
 */
export function getProductSizeOptions(product, colorName) {
  const rawSizes =
    Array.isArray(product?.sizes) && product.sizes.length > 0
      ? product.sizes.map((s) => (typeof s === 'string' ? s : s?.name)).filter(Boolean)
      : DEFAULT_SIZES;

  const uniqueSizes = [...new Set(rawSizes)];
  const variants = Array.isArray(product?.variants) ? product.variants : [];
  const targetColor = (colorName || product?.colors?.[0]?.name || '').trim().toLowerCase();

  const colorVariants = targetColor
    ? variants.filter((v) => (v.color || '').trim().toLowerCase() === targetColor)
    : variants;

  const hasAnyAvailableInColor = colorVariants.some((v) => v.available !== false);

  return uniqueSizes.map((sizeName) => {
    const matchedVariant =
      colorVariants.find((v) => (v.size || '').trim().toLowerCase() === sizeName.toLowerCase()) ||
      variants.find((v) => (v.size || '').trim().toLowerCase() === sizeName.toLowerCase());

    let available = matchedVariant ? matchedVariant.available !== false : true;

    // If a product's color has all variants marked unavailable in data, keep core sizes selectable
    if (!hasAnyAvailableInColor && colorVariants.length > 0 && sizeName !== 'XXXL') {
      available = true;
    }

    const rawStock = matchedVariant?.stockLeft ?? matchedVariant?.stock;
    const stockLeft =
      available && typeof rawStock === 'number' && rawStock > 0 && rawStock <= 5
        ? rawStock
        : null;

    return {
      name: sizeName,
      available,
      stockLeft,
      variant: matchedVariant || null
    };
  });
}
