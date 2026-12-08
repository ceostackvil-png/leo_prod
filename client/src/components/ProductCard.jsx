import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingBag, Check, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { getProductSizeOptions } from '../utils/sizeUtils';

const ProductCard = ({ product }) => {
  if (!product) return null;

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [showQuickSizes, setShowQuickSizes] = useState(false);
  const [addedSize, setAddedSize] = useState(null);

  const currentColor = product.colors?.[activeColorIdx] || product.colors?.[0] || {};
  const sizeOptions = getProductSizeOptions(product, currentColor?.name);
  const isWishlisted = isInWishlist(product.id);

  // Flip to secondary image on hover
  const displayImage = isHovered && (currentColor.secondaryImage || product.secondaryImage)
    ? (currentColor.secondaryImage || product.secondaryImage)
    : (currentColor.image || product.image);

  const handleQuickAdd = (e, sizeOption) => {
    e.preventDefault();
    e.stopPropagation();
    const sizeName = typeof sizeOption === 'string' ? sizeOption : sizeOption?.name;
    if (!sizeName || sizeOption?.available === false) return;
    addToCart(product, currentColor.name || 'Standard', sizeName, 1);
    setAddedSize(sizeName);
    setTimeout(() => {
      setAddedSize(null);
      setShowQuickSizes(false);
    }, 1200);
  };

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <div
      className="group relative flex flex-col bg-white select-none product-card sharp-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowQuickSizes(false);
      }}
    >
      {/* Product Image Container (Exact Nobero 2:3 / 3:4 Aspect Ratio with Signature Sharp Edges) */}
      <div className="relative aspect-[3/4] rounded-none overflow-hidden bg-[#F7F8FA] border border-gray-100 mb-2">
        <Link to={`/product/${product.slug || product.id}`} className="block w-full h-full">
          <img
            src={displayImage}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out"
            onError={(e) => {
              const src = e.currentTarget.src || "";
              const match = src.match(/.*?_\d+_(.+\.(?:jpg|jpeg|png|webp|avif))/i);
              if (match && match[1]) {
                e.currentTarget.src = `/images/products/${match[1]}`;
              } else {
                e.currentTarget.src = "/images/products/POLOPDP-5_5c355606-1884-4943-b73a-f1503bc04014.jpg";
              }
            }}
          />
        </Link>

        {/* Bestseller Badge with Sharp Edges - Exact Nobero Styling */}
        {product.isBestseller && (
          <span className="absolute top-2 left-2 bg-[#dec562] text-[#0f142b] text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none shadow-xs">
            BESTSELLER
          </span>
        )}

        {/* Wishlist Heart Button */}
        <button
          onClick={handleWishlistClick}
          className={`absolute top-2 right-2 z-10 w-7 h-7 rounded-none flex items-center justify-center transition-all ${
            isWishlisted
              ? 'bg-white text-rose-600 shadow-sm'
              : 'bg-white/90 hover:bg-white text-[#212121] hover:text-rose-600 shadow-xs'
          }`}
          aria-label="Wishlist"
        >
          <Heart
            className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-600' : ''}`}
          />
        </button>

        {/* On Mobile: Bottom Bar with Rating & Quick Add matching reference screenshot */}
        {!showQuickSizes && (
          <div className="lg:hidden absolute inset-x-0 bottom-0 z-10 bg-[#1D2132]/90 backdrop-blur-[2px] text-white h-7 px-2 flex items-center justify-between">
            {product.rating ? (
              <div className="flex items-center gap-1 text-[10px] font-semibold text-gray-200">
                <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-300">{product.reviewCount || 1}</span>
              </div>
            ) : <div />}

            <button
              type="button"
              onClick={() => setShowQuickSizes(true)}
              className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white active:scale-95 transition-transform"
            >
              <ShoppingBag className="w-3 h-3" /> Quick Add
            </button>

            <div className="w-5 h-5 rounded-full bg-black/60 flex items-center justify-center">
              <Sparkles className="w-2.5 h-2.5 text-white" />
            </div>
          </div>
        )}

        {/* On Desktop: Standard Rating Badge on Image */}
        {product.rating && (
          <div className="hidden lg:flex absolute bottom-1.5 left-1.5 z-10 bg-white/80 backdrop-blur-[2px] px-1.5 py-0.5 rounded-none text-[11px] font-semibold text-[#242F66] items-center gap-1 border border-white/60">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-[#666875] font-normal">|</span>
            <span className="text-[#666875] font-normal">{product.reviewCount || 1}</span>
          </div>
        )}

        {/* Quick Add Size Overlay on Card Hover */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 bg-white/95 p-2 transition-transform duration-200 border-t border-gray-200 ${
            showQuickSizes ? 'translate-y-0' : 'translate-y-full'
          }`}
        >
          <div className="flex items-center justify-between mb-1 text-[10px] font-bold text-gray-500 uppercase">
            <span>Select Size:</span>
            <button onClick={() => setShowQuickSizes(false)} className="text-gray-400 hover:text-black">✕</button>
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {sizeOptions.map((opt) => {
              return (
                <button
                  key={opt.name}
                  type="button"
                  disabled={!opt.available}
                  onClick={(e) => handleQuickAdd(e, opt)}
                  title={!opt.available ? `${opt.name} - Sold Out` : `Add size ${opt.name}`}
                  className={`relative flex-1 min-w-[28px] py-1 text-[10px] font-bold rounded-none border transition-all ${
                    !opt.available
                      ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                      : addedSize === opt.name
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white hover:bg-[#282C3F] hover:text-white border-gray-300 text-[#212121] cursor-pointer'
                  }`}
                >
                  {addedSize === opt.name ? <Check className="w-3 h-3 mx-auto" /> : opt.name}
                  {!opt.available && (
                    <span className="absolute inset-x-0.5 top-1/2 h-[1px] bg-gray-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Quick Add Hover Trigger with Sharp Edges */}
        {!showQuickSizes && (
          <button
            onClick={() => setShowQuickSizes(true)}
            className="absolute inset-x-0 bottom-0 z-10 bg-[#282C3F]/90 hover:bg-[#282C3F] text-white py-2 text-[11px] font-bold uppercase tracking-wider hidden lg:flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity rounded-none"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Quick Add
          </button>
        )}
      </div>

      {/* Product Details Beneath Image */}
      <div className="flex flex-col space-y-0.5">
        
        {/* Color Swatch Dots */}
        {product.colors && product.colors.length > 1 && (
          <div className="flex items-center gap-1 mb-1">
            {product.colors.slice(0, 5).map((c, idx) => (
              <button
                key={c.name}
                onClick={() => setActiveColorIdx(idx)}
                onMouseEnter={() => setActiveColorIdx(idx)}
                className={`w-3 h-3 rounded-full border transition-all ${
                  idx === activeColorIdx
                    ? 'ring-1.5 ring-black ring-offset-1 scale-110'
                    : 'border-gray-300 hover:scale-105'
                }`}
                style={{ backgroundColor: c.code || c.hex || '#111827' }}
                title={c.name}
              />
            ))}
            {product.colors.length > 5 && (
              <span className="text-[10px] text-gray-500 font-medium pl-0.5">
                +{product.colors.length - 5}
              </span>
            )}
          </div>
        )}

        {/* Product Title */}
        <Link
          to={`/product/${product.slug || product.id}`}
          className="text-[13px] sm:text-[14px] font-normal text-[#121212] hover:text-[#242F66] truncate transition-colors block mt-1"
        >
          {product.title}
        </Link>

        {/* Price Breakdown */}
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-sm sm:text-base font-bold text-[#121212]">
            ₹{product.price?.toLocaleString('en-IN') || product.price}
          </span>
          {product.mrp && Number(product.mrp) > Number(product.price) && (
            <span className="text-xs text-[#666875] line-through">
              ₹{product.mrp?.toLocaleString('en-IN') || product.mrp}
            </span>
          )}
          {product.discount && (
            <span className="text-[11px] sm:text-xs font-bold text-[#008C2D]">
              {product.discount}
            </span>
          )}
        </div>

        {/* Lowest price note matching Nobero exact purple pill */}
        {product.lowestPrice30Days ? (
          <p className="text-[11px] text-[#8941E8] font-medium leading-tight mt-0.5">
            Lowest price in last 30 days
          </p>
        ) : (
          <p className="text-[11px] text-[#8941E8] font-medium leading-tight mt-0.5">
            Lowest price in last 30 days
          </p>
        )}

      </div>
    </div>
  );
};

export default ProductCard;
