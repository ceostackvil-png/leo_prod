import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingBag,
  Zap,
  Truck,
  RotateCcw,
  ShieldCheck,
  Ruler,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Check,
  Tag,
  Share2,
  CheckCircle2,
  ThumbsUp,
  ShoppingCart,
  Copy
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import SizeGuideModal from '../components/SizeGuideModal';
import SelectSizeModal from '../components/SelectSizeModal';
import ProductCard from '../components/ProductCard';
import StorefrontContainer from '../components/StorefrontContainer';
import ProductTrustStrip from '../components/ProductTrustStrip';
import { api } from '../services/api';
import { getProductSizeOptions } from '../utils/sizeUtils';

const OFFERS = [
  { code: 'LEO100', desc: 'Flat ₹100 OFF on orders above ₹999' },
  { code: 'BUY2SAVE', desc: 'Buy 2 Get Extra 10% OFF automatically' },
  { code: 'FREESHIP', desc: 'Free Express Delivery across India' }
];

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, setIsDrawerOpen } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user, openAuthModal } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isSizeModalOpen, setIsSizeModalOpen] = useState(false);
  const [sizeModalMode, setSizeModalMode] = useState('buy');
  const [copiedLink, setCopiedLink] = useState(false);

  // Delivery Pincode state
  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState(null);
  const [isCheckingPincode, setIsCheckingPincode] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [openAccordion, setOpenAccordion] = useState('desc');

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const loadProduct = async () => {
      setLoading(true);
      try {
        const res = await api.getProductById(id);
        if (res.success) {
          setProduct(res.data);
          setRelated(res.related || []);
          setSelectedSize(null);
          setSelectedColorIdx(0);
          setSelectedImageIdx(0);
          setIsSizeModalOpen(false);

          const revRes = await api.getReviews({ productId: res.data.id });
          if (revRes.success) setReviews(revRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const currentColor = product?.colors?.[selectedColorIdx] || product?.colors?.[0] || {};

  const sizeOptions = useMemo(
    () => getProductSizeOptions(product, currentColor?.name),
    [product, currentColor?.name]
  );

  // Find exact matching variant for the selected color + size combination
  const currentVariant = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) return null;
    if (selectedSize) {
      const byColorAndSize = product.variants.find(v =>
        v.color?.toLowerCase() === currentColor.name?.toLowerCase() &&
        v.size?.toLowerCase() === selectedSize?.toLowerCase()
      );
      if (byColorAndSize) return byColorAndSize;
    }
    const byColor = product.variants.find(v => v.color?.toLowerCase() === currentColor.name?.toLowerCase());
    return byColor || product.variants[0];
  }, [product?.variants, currentColor, selectedSize]);

  const displayPrice = currentVariant?.price || product?.price;
  const displayMrp = currentVariant?.mrp || product?.mrp;
  const displayDiscount = currentVariant?.discount || product?.discount;

  // Build complete dynamic gallery for the selected color: Front face first, Back face second
  const gallery = useMemo(() => {
    if (!product) return ['/images/hero-1.jpg'];
    const list = [];

    // 1. Prioritize Front View of current selected color
    if (currentColor?.frontImage) {
      list.push(currentColor.frontImage);
    } else if (currentColor?.image) {
      list.push(currentColor.image);
    } else if (currentVariant?.image) {
      list.push(currentVariant.image);
    }

    // 2. Prioritize Back View of current selected color
    if (currentColor?.backImage && !list.includes(currentColor.backImage)) {
      list.push(currentColor.backImage);
    }

    // 3. Any additional color-specific views
    if (currentColor?.images && Array.isArray(currentColor.images)) {
      currentColor.images.forEach(img => {
        if (!list.includes(img)) list.push(img);
      });
    }

    // 4. Fallback if empty
    if (list.length === 0) {
      if (product.image) list.push(product.image);
    }

    const cleaned = list.filter(Boolean);
    return cleaned.length > 0 ? cleaned : ['/images/hero-1.jpg'];
  }, [product, currentColor, currentVariant]);

  const currentImage = gallery[selectedImageIdx] || gallery[0] || product?.image;
  const isWishlisted = isInWishlist(product?.id);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#282C3F] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-xl font-bold text-[#212121]">Product Not Found</h2>
        <Link to="/men" className="mt-4 bg-[#282C3F] text-white text-xs font-bold px-6 py-2.5 rounded-md">
          Explore LEO Men's Catalog
        </Link>
      </div>
    );
  }

  const executeCartAction = (sizeName, goToCheckout) => {
    const matchedVar = product?.variants?.find(
      (v) =>
        v.color?.toLowerCase() === currentColor.name?.toLowerCase() &&
        v.size?.toLowerCase() === sizeName?.toLowerCase()
    ) || currentVariant;

    addToCart(
      {
        ...product,
        price: matchedVar?.price || product.price,
        mrp: matchedVar?.mrp || product.mrp,
        discount: matchedVar?.discount || product.discount,
        sku: matchedVar?.sku || product.sku
      },
      currentColor.name || 'Standard',
      sizeName,
      1
    );

    if (goToCheckout) {
      setIsDrawerOpen(false);
      if (!user) {
        openAuthModal({
          step: 'login',
          message: 'Please log in or sign in to continue to Checkout.',
          onSuccess: () => navigate('/checkout')
        });
      } else {
        navigate('/checkout');
      }
    }
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeModalMode('cart');
      setIsSizeModalOpen(true);
      return;
    }
    executeCartAction(selectedSize, false);
  };

  const handleBuyNow = () => {
    setSizeModalMode('buy');
    setIsSizeModalOpen(true);
  };

  const handleCheckPincode = async (e) => {
    e.preventDefault();
    if (!pincode || pincode.length !== 6) return;
    setIsCheckingPincode(true);
    try {
      const res = await api.checkPincode(pincode);
      setPincodeResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCheckingPincode(false);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-20 lg:pb-0">
      {/* Breadcrumb Navigation */}
      <div className="border-b border-gray-100 bg-[#F7F8FA] py-2.5">
        <StorefrontContainer>
          <div className="flex items-center gap-1.5 text-xs text-[#666875] font-medium flex-wrap">
            <Link to="/" className="hover:text-[#282C3F]">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <Link to="/men" className="hover:text-[#282C3F]">Men's Wear</Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <Link to={`/${product.category}`} className="hover:text-[#282C3F] capitalize">
              {product.category.replace('-', ' ')}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-[#212121] font-bold truncate max-w-[200px] sm:max-w-none">
              {product.title}
            </span>
          </div>
        </StorefrontContainer>
      </div>

      {/* Main PDP Layout */}
      <div className="py-6 sm:py-10">
        <StorefrontContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

            {/* LEFT: Single Image Product Gallery Carousel */}
            <div className="lg:col-span-7 lg:sticky lg:top-24">

              <div
                className="w-full relative aspect-[3/4] sm:aspect-[4/5] rounded-none bg-[#F7F8FA] select-none overflow-hidden group"
                onTouchStart={(e) => {
                  window._pdpTouchX = e.touches[0].clientX;
                }}
                onTouchEnd={(e) => {
                  if (window._pdpTouchX) {
                    const diff = window._pdpTouchX - e.changedTouches[0].clientX;
                    if (Math.abs(diff) > 40) {
                      if (diff > 0) {
                        setSelectedImageIdx((prev) => (prev + 1) % gallery.length);
                      } else {
                        setSelectedImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
                      }
                    }
                    window._pdpTouchX = null;
                  }
                }}
              >
                <img
                  src={currentImage}
                  alt={`${product.title} - ${currentColor.name || ''} ${selectedImageIdx === 0 ? 'Front' : 'Back'}`}
                  className="w-full h-full object-cover object-center transition-all duration-200"
                />

                {/* Left Arrow */}
                {gallery.length > 1 && (
                  <button
                    onClick={() => setSelectedImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/95 rounded-full shadow flex items-center justify-center text-gray-700 hover:text-black z-10 hover:bg-white transition-all"
                    title="Previous View"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                )}

                {/* Right Arrow */}
                {gallery.length > 1 && (
                  <button
                    onClick={() => setSelectedImageIdx((prev) => (prev + 1) % gallery.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/95 rounded-full shadow flex items-center justify-center text-gray-700 hover:text-black z-10 hover:bg-white transition-all"
                    title="Next View"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                )}

                {/* LEO Official Luxury Brand Badge in Top-Left (Replacing color box with LEO symbol & name) */}
                <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full shadow-md border border-gray-100 select-none">
                  <div className="w-5 h-5 rounded-full p-[1px] bg-black border border-gray-400 overflow-hidden shrink-0">
                    <img src="/images/logo (1).png" alt="LEO" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[11px] font-bold tracking-[0.22em] text-[#181B2D] uppercase">LEO KING</span>
                </div>

                {/* Front / Back Interactive Floating Pill */}
                {gallery.length > 1 && (
                  <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center bg-black/85 backdrop-blur-md p-1 rounded-full shadow-lg">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImageIdx(0);
                      }}
                      className={`px-3.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase transition-all ${
                        selectedImageIdx === 0
                          ? 'bg-white text-black shadow-sm'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      Front View
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImageIdx(1);
                      }}
                      className={`px-3.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase transition-all ${
                        selectedImageIdx === 1
                          ? 'bg-white text-black shadow-sm'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      Back View
                    </button>
                  </div>
                )}

                {/* Bottom carousel dots indicator */}
                {gallery.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20 bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded-full">
                    {gallery.map((_, dotIdx) => (
                      <button
                        key={dotIdx}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImageIdx(dotIdx);
                        }}
                        className={`transition-all rounded-full ${
                          selectedImageIdx === dotIdx ? 'w-4 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/80'
                        }`}
                        title={dotIdx === 0 ? 'Front' : 'Back'}
                      />
                    ))}
                  </div>
                )}

                {/* Badges */}
                {product.isBestseller && (
                  <>
                    <span className="absolute top-4 left-4 z-10 bg-[#dec562] text-[#0f142b] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-none shadow-xs">
                      BESTSELLER
                    </span>
                    <span className="absolute top-4 right-4 bg-white/90 backdrop-blur text-[#282C3F] p-1.5 rounded-full shadow-sm">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    </span>
                  </>
                )}
              </div>

              {/* Front & Back View Interactive Switcher with Sharp Edges */}
              {gallery.length > 1 && (
                <div className="mt-3 flex items-center justify-between gap-2 bg-[#F7F8FA] p-1.5 rounded-none border border-gray-200/80">
                  <div className="flex items-center gap-2">
                    {gallery.map((imgUrl, gIdx) => (
                      <button
                        key={gIdx}
                        type="button"
                        onClick={() => setSelectedImageIdx(gIdx)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-none text-xs font-bold transition-all ${
                          selectedImageIdx === gIdx
                            ? 'bg-[#282C3F] text-white shadow-xs'
                            : 'bg-white text-[#535766] hover:bg-gray-50 border border-gray-200'
                        }`}
                      >
                        <div className="w-4 h-5 rounded-none overflow-hidden shrink-0 border border-black/10 bg-gray-100">
                          <img src={imgUrl} alt="" className="w-full h-full object-cover rounded-none" />
                        </div>
                        <span>{gIdx === 0 ? 'Front View' : (gIdx === 1 ? 'Back View' : `View ${gIdx + 1}`)}</span>
                      </button>
                    ))}
                  </div>

                  <span className="text-[11px] font-medium text-[#7E818C] pr-2 hidden sm:inline">
                    {currentColor.name} • {selectedImageIdx === 0 ? 'Front' : 'Back'}
                  </span>
                </div>
              )}
            </div>

            {/* RIGHT: Product Buy Box & Information */}
            <div className="lg:col-span-5 space-y-5">

              {/* Product Header */}
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-[22px] sm:text-2xl font-normal text-[#282C3F] leading-tight">
                    {product.title}
                  </h1>

                  {/* Price Breakdown Card */}
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xl sm:text-[22px] font-bold text-[#121212]">
                        ₹{displayPrice}
                      </span>
                      {displayDiscount && (
                        <span className="text-[15px] font-bold text-[#008C2D]">
                          {displayDiscount}
                        </span>
                      )}
                    </div>

                    <div className="text-[13px] text-[#7E818C]">
                      <span>MRP: <span className="line-through">₹{displayMrp}</span> Inclusive of all Taxes</span>
                    </div>

                    {product.lowestPrice30Days && (
                      <div className="text-[13px] text-[#8941E8] mt-1.5 font-medium">
                        Lowest price in last 30 days
                      </div>
                    )}

                    <div className="text-[13px] text-[#242F66] font-semibold flex items-center gap-1.5 mt-2">
                      <ShoppingCart className="w-4 h-4 text-[#242F66]" />
                      {product.recentlyBought || 541} people bought this in last 7 days
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleShare}
                  className="w-9 h-9 flex items-center justify-center text-[#535766] hover:bg-gray-50 rounded-full shrink-0"
                  title="Share"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>

              {/* Offers Section */}
              <div className="mt-5 space-y-3">
                <h3 className="text-[14px] font-bold text-[#282C3F]">Save extra with these offers</h3>
                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                  {[
                    { price: '₹1,530', original: '₹1799', code: 'B3G15', desc: 'Shop any 3 Get Extra 15% Off' },
                    { price: '₹1,620', original: '₹1799', code: 'B2G10', desc: 'Shop any 2 Get Extra 10% Off' }
                  ].map((offer, idx) => (
                    <div key={idx} className="min-w-[260px] flex-shrink-0 bg-[#FBF9F2] border border-dashed border-[#D4C3A3] rounded-none p-3 relative">
                      <div className="flex items-start gap-2.5">
                        <Tag className="w-4 h-4 text-[#C19B5E] mt-0.5 shrink-0" />
                        <div className="space-y-1 w-full">
                          <div className="text-[13px] font-bold text-[#121212]">
                            Get it for as low as {offer.price} <span className="line-through font-normal text-[#7E818C] text-[11px] ml-1">{offer.original}</span>
                          </div>
                          <div className="text-[11px] text-[#535766]">
                            {offer.desc} Use Code: {offer.code}
                          </div>
                          <div className="flex items-center justify-between pt-1.5 w-full">
                            <div className="text-[11px] font-bold text-[#242F66] flex items-center gap-1 cursor-pointer">
                              Code: {offer.code} <Copy className="w-3 h-3 text-[#7E818C]" />
                            </div>
                            <span className="text-[10px] text-[#242F66] font-medium cursor-pointer">Offer T&C</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Color Swatches with Sharp Edges */}
              {product.colors && product.colors.length > 0 && (
                <div className="space-y-3 mt-6">
                  <span className="text-[14px] font-bold text-[#282C3F] block">
                    Select Color - <span className="font-normal text-[#535766]">{currentColor.name}</span>
                  </span>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {product.colors.map((c, idx) => (
                      <button
                        key={c.name}
                        onClick={() => {
                          setSelectedColorIdx(idx);
                          setSelectedImageIdx(0);
                          const nextOptions = getProductSizeOptions(product, c.name);
                          if (selectedSize && !nextOptions.some((o) => o.name === selectedSize && o.available)) {
                            setSelectedSize(null);
                          }
                        }}
                        className={`w-[52px] h-[68px] rounded-none overflow-hidden relative transition-all ${idx === selectedColorIdx
                            ? 'border-[1.5px] border-[#282C3F] p-[1.5px]'
                            : 'border-[1.5px] border-transparent hover:border-gray-200'
                          }`}
                        title={c.name}
                      >
                        <img
                          src={c.frontImage || c.image || product.image}
                          className="w-full h-full object-cover rounded-none"
                          alt={c.name}
                        />
                        {idx === selectedColorIdx && (
                          <div className="absolute bottom-1 right-1 bg-white rounded-none p-[2px] shadow-xs">
                            <Check className="w-2.5 h-2.5 text-[#00B852]" strokeWidth={3} />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Product Size Selection Options */}
              <div className="space-y-3 mt-6">
                <div className="flex justify-between items-center text-[14px]">
                  <span className="font-bold text-[#121212]">
                    Select Size
                  </span>
                  <button
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-[#242F66] font-bold text-[13px] underline hover:text-[#1a234f] cursor-pointer"
                  >
                    Size Guide
                  </button>
                </div>

                <div className="grid grid-cols-5 sm:flex sm:flex-wrap items-start gap-[10px] sm:gap-[12px]">
                  {sizeOptions.map((opt) => (
                    <div key={opt.name} className="flex flex-col items-center">
                      {!opt.available ? (
                        <>
                          <button
                            type="button"
                            disabled
                            aria-disabled="true"
                            className="relative w-full sm:w-[64px] h-[40px] flex items-center justify-center text-[14px] text-[#A8ACB8] border border-[#D8DAE0] bg-white rounded-none cursor-not-allowed select-none"
                          >
                            <span>{opt.name}</span>
                            <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#9CA3AF]" />
                          </button>
                          <span className="text-[11px] font-medium text-[#D32F2F] mt-1 leading-tight">
                            Sold Out
                          </span>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setSelectedSize(opt.name)}
                            className={`w-full sm:w-[64px] h-[40px] flex items-center justify-center text-[14px] rounded-none transition-all select-none cursor-pointer ${
                              selectedSize === opt.name
                                ? 'border-2 border-[#242f66] text-[#242f66] font-bold bg-[#F5F7FF] shadow-xs'
                                : 'border border-[#b8b9bf] text-[#242f66] bg-white hover:border-[#242f66] font-medium'
                            }`}
                          >
                            {opt.name}
                          </button>
                          {opt.stockLeft && (
                            <span className="text-[11px] font-medium text-[#D32F2F] mt-1 leading-tight">
                              {opt.stockLeft} left
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons: Add to Cart & Buy Now with Sharp Edges */}
              <div className="space-y-[14px] pt-4">
                {/* 1. Add to Cart Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full h-[52px] sm:h-[54px] bg-white hover:bg-[#f7f8fd] text-[#242f66] rounded-none border-[1.5px] border-[#242f66] font-bold text-[15px] sm:text-[16px] tracking-normal flex items-center justify-center transition-colors shadow-xs active:scale-[0.99] select-none uppercase tracking-wider"
                >
                  Add to Cart
                </button>

                {/* 2. Buy Now Button */}
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full h-[52px] sm:h-[54px] bg-[#242f66] hover:bg-[#1a234f] text-white rounded-none border border-[#242f66] flex flex-col items-center justify-center transition-colors shadow-xs active:scale-[0.99] select-none uppercase tracking-wider"
                >
                  <span className="font-bold text-[16px] leading-tight">
                    Buy Now
                  </span>
                  <span className="text-[11.5px] font-medium text-white flex items-center justify-center gap-1 leading-tight mt-[2px]">
                    <span>Faster Checkout</span>
                    <svg viewBox="0 0 24 24" className="w-3 h-3 fill-[#ff8a2c] text-[#ff8a2c] inline-block" stroke="currentColor" strokeWidth="0.5">
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                    </svg>
                  </span>
                </button>
              </div>

              {/* Mandatory 3 Features Box: Cash on Delivery, Free Shipping, Easy Returns */}
              <div className="pt-2">
                <ProductTrustStrip />
              </div>

              {/* Delivery Pincode Checker */}
              <div className="p-4 bg-[#FBF9F2] rounded-none border border-[#D4C3A3] space-y-3 mt-5">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#121212]">
                  <Truck className="w-4 h-4 text-[#C19B5E]" /> Estimated Delivery
                </div>

                <form onSubmit={handleCheckPincode} className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-digit Pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    className="flex-1 px-3 py-2.5 bg-white border border-[#D4C3A3] rounded-none text-sm font-medium focus:outline-none focus:border-[#242F66]"
                  />
                  <button
                    type="submit"
                    disabled={isCheckingPincode || pincode.length !== 6}
                    className="bg-[#242F66] text-white text-sm font-bold px-5 py-2.5 rounded-none hover:bg-[#1a234f] disabled:opacity-50 transition-colors uppercase tracking-wider"
                  >
                    {isCheckingPincode ? 'Checking...' : 'Check'}
                  </button>
                </form>

                {pincodeResult && (
                  <div className="text-sm text-[#008C2D] font-medium pt-1">
                    <p>Estimated Delivery: {pincodeResult.estimatedDate}</p>
                  </div>
                )}
              </div>

              {/* Accordion Details */}
              <div className="border-t border-gray-200 divide-y divide-gray-200 text-xs">

                {/* 1. Description */}
                <div className="py-3">
                  <button
                    onClick={() => setOpenAccordion(openAccordion === 'desc' ? '' : 'desc')}
                    className="w-full flex items-center justify-between font-bold uppercase text-[#212121]"
                  >
                    <span>Product Description</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'desc' ? 'rotate-180' : ''}`} />
                  </button>
                  {openAccordion === 'desc' && (
                    <div className="pt-2.5 text-[#4A4D5E] leading-relaxed space-y-2">
                      <p>{product.description}</p>
                      <ul className="list-disc pl-5 space-y-1">
                        <li>Engineered boxy drop shoulder silhouette</li>
                        <li>High-density 240 GSM bio-washed combed cotton</li>
                        <li>Reinforced ribbed neck collar that does not fray or stretch</li>
                        <li>Pre-shrunk to retain shape and fit wash after wash</li>
                      </ul>
                    </div>
                  )}
                </div>

                {/* 2. Fabric & Specifications */}
                <div className="py-3">
                  <button
                    onClick={() => setOpenAccordion(openAccordion === 'fabric' ? '' : 'fabric')}
                    className="w-full flex items-center justify-between font-bold uppercase text-[#212121]"
                  >
                    <span>Fabric & Material Specifications</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'fabric' ? 'rotate-180' : ''}`} />
                  </button>
                  {openAccordion === 'fabric' && (
                    <div className="pt-2.5 space-y-1.5 text-[#4A4D5E]">
                      <p>• <strong>Material:</strong> {product.fabric || '100% Super Combed French Terry Cotton'}</p>
                      <p>• <strong>Weight:</strong> 240 GSM Heavyweight Fabric</p>
                      <p>• <strong>Finish:</strong> Soft Silicone Bio-Washed</p>
                      <p>• <strong>Country of Origin:</strong> Proudly Made in India</p>
                    </div>
                  )}
                </div>

                {/* 3. Wash Care */}
                <div className="py-3">
                  <button
                    onClick={() => setOpenAccordion(openAccordion === 'care' ? '' : 'care')}
                    className="w-full flex items-center justify-between font-bold uppercase text-[#212121]"
                  >
                    <span>Garment Wash Care</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${openAccordion === 'care' ? 'rotate-180' : ''}`} />
                  </button>
                  {openAccordion === 'care' && (
                    <div className="pt-2.5 space-y-1 text-[#4A4D5E]">
                      <p>• Machine wash cold, inside-out with similar colors.</p>
                      <p>• Do not bleach or use fabric softeners.</p>
                      <p>• Tumble dry low or line dry in shade.</p>
                      <p>• Warm iron if needed; do not iron directly on graphics.</p>
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>

          {/* Customer Reviews Section */}
          <div className="mt-16 pt-10 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
              <div>
                <h3 className="text-lg sm:text-xl font-bold uppercase text-[#212121]">
                  Verified Customer Reviews
                </h3>
                <p className="text-xs text-[#666875] mt-0.5">
                  Over 1,400+ men have rated this style 4.9 out of 5.0 stars
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-2xl font-black text-[#282C3F]">4.9</span>
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
              </div>
            </div>

            {/* Reviews Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reviews.slice(0, 3).map((rev) => (
                <div key={rev.id} className="p-4 bg-[#F7F8FA] rounded-xl border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex text-amber-400">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] text-[#666875]">{rev.date || 'Recent'}</span>
                  </div>
                  <p className="text-xs text-[#212121] font-medium leading-relaxed">
                    "{rev.comment}"
                  </p>
                  <div className="pt-2 flex items-center justify-between text-[11px] text-[#666875]">
                    <span className="font-bold text-[#212121] flex items-center gap-1">
                      {rev.userName} <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    </span>
                    <span>Verified Buyer</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* You May Also Like */}
          {related.length > 0 && (
            <section className="mt-16 pt-10 border-t border-gray-200">
              <h3 className="text-lg lg:text-xl font-bold text-[#212121] mb-6 text-center uppercase">
                Pair It With / You May Also Like
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

        </StorefrontContainer>
      </div>

      <SelectSizeModal
        isOpen={isSizeModalOpen}
        onClose={() => setIsSizeModalOpen(false)}
        product={product}
        selectedColor={currentColor?.name}
        initialSize={selectedSize}
        mode={sizeModalMode}
        onConfirm={(chosenSize) => {
          setSelectedSize(chosenSize);
          setIsSizeModalOpen(false);
          executeCartAction(chosenSize, sizeModalMode === 'buy');
        }}
        onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
      />

      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        categoryType={product.category}
      />

      {/* Sticky Mobile Bottom Buy Bar (Nobero Exact Experience) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
        <div className="flex flex-col shrink-0">
          <div className="flex items-baseline gap-1">
            <span className="text-base font-bold text-[#212121]">₹{displayPrice}</span>
            {displayMrp && <span className="text-[11px] text-[#666875] line-through">₹{displayMrp}</span>}
          </div>
          <span className="text-[10px] text-[#00B852] font-semibold">
            {selectedSize ? `Size: ${selectedSize}` : 'Free Delivery'}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-1">
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 bg-white active:bg-gray-50 text-[#242f66] border border-[#242f66] py-2.5 rounded-[2px] text-xs font-bold tracking-normal flex items-center justify-center transition-transform active:scale-95 shadow-xs"
          >
            Add to Cart
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="flex-1 bg-[#242f66] active:bg-[#1a234f] text-white py-1.5 rounded-[2px] text-xs font-bold flex flex-col items-center justify-center transition-transform active:scale-95 shadow-xs"
          >
            <span className="leading-tight">Buy Now</span>
            <span className="text-[9.5px] font-medium text-white flex items-center justify-center gap-0.5 leading-tight">
              <span>Faster Checkout</span>
              <svg viewBox="0 0 24 24" className="w-2.5 h-2.5 fill-[#ff8a2c] text-[#ff8a2c]" stroke="currentColor" strokeWidth="0.5">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
