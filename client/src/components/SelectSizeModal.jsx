import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { getProductSizeOptions } from '../utils/sizeUtils';

const SelectSizeModal = ({
  isOpen,
  onClose,
  product,
  selectedColor,
  initialSize = null,
  mode = 'buy', // 'buy' | 'cart'
  onConfirm,
  onOpenSizeGuide
}) => {
  const [chosenSize, setChosenSize] = useState(initialSize);

  const sizeOptions = getProductSizeOptions(product, selectedColor);

  useEffect(() => {
    if (isOpen) {
      const validInitial =
        initialSize &&
        sizeOptions.some((opt) => opt.name === initialSize && opt.available)
          ? initialSize
          : null;
      setChosenSize(validInitial);
    }
  }, [isOpen, initialSize, selectedColor, product?.id]);

  if (!isOpen || !product) return null;

  const handleConfirmClick = () => {
    if (!chosenSize) return;
    onConfirm?.(chosenSize);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px] flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="select-size-modal-title"
    >
      <div
        className="bg-white w-full sm:max-w-[520px] rounded-t-2xl sm:rounded-md px-5 pt-5 pb-6 shadow-2xl relative animate-slide-up sm:animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header: Select Size + Dark Circular Close Button */}
        <div className="flex items-center justify-between mb-3">
          <h3
            id="select-size-modal-title"
            className="text-[18px] sm:text-[20px] font-bold text-[#121212] tracking-tight"
          >
            Select Size
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size selector"
            className="w-8 h-8 rounded-full bg-[#1D2132] hover:bg-black text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </div>

        {/* Size Guide link aligned right */}
        <div className="flex justify-end mb-2.5">
          <button
            type="button"
            onClick={() => {
              onOpenSizeGuide?.();
            }}
            className="text-[13px] font-semibold text-[#242F66] underline hover:text-[#1a234f] cursor-pointer"
          >
            Size Guide
          </button>
        </div>

        {/* 5-Column Size Grid */}
        <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
          {sizeOptions.map((opt) => {
            const isSelected = chosenSize === opt.name;
            if (!opt.available) {
              return (
                <div key={opt.name} className="flex flex-col items-center">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="relative w-full h-[42px] flex items-center justify-center text-[14px] sm:text-[15px] text-[#A8ACB8] border border-[#D8DAE0] bg-white rounded-none cursor-not-allowed select-none"
                  >
                    <span>{opt.name}</span>
                    <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-[#9CA3AF]" />
                  </button>
                  <span className="text-[11px] font-medium text-[#D32F2F] mt-1 leading-tight text-center">
                    Sold Out
                  </span>
                </div>
              );
            }

            return (
              <div key={opt.name} className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setChosenSize(opt.name)}
                  className={`w-full h-[42px] flex items-center justify-center text-[14px] sm:text-[15px] rounded-none transition-all select-none cursor-pointer ${
                    isSelected
                      ? 'border-2 border-[#242F66] bg-[#F5F7FF] text-[#242F66] font-bold shadow-xs'
                      : 'border border-[#C4C7D0] bg-white text-[#121212] font-normal hover:border-[#242F66]'
                  }`}
                >
                  {opt.name}
                </button>
                {opt.stockLeft && (
                  <span className="text-[11px] font-medium text-[#D32F2F] mt-1 leading-tight text-center">
                    {opt.stockLeft} left
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Button: Buy Now (Faster Checkout) or Add to Cart */}
        <div className="mt-6">
          {mode === 'buy' ? (
            <button
              type="button"
              disabled={!chosenSize}
              onClick={handleConfirmClick}
              className={`w-full h-[52px] rounded-none flex flex-col items-center justify-center transition-all select-none ${
                chosenSize
                  ? 'bg-[#242F66] hover:bg-[#1a234f] text-white cursor-pointer active:scale-[0.99] shadow-xs'
                  : 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
              }`}
            >
              <span className="font-bold text-[15px] sm:text-[16px] leading-tight">
                Buy Now
              </span>
              <span
                className={`text-[11px] font-medium flex items-center justify-center gap-1 leading-tight mt-[2px] ${
                  chosenSize ? 'text-white' : 'text-[#8C909C]'
                }`}
              >
                <span>Faster Checkout</span>
                <svg
                  viewBox="0 0 24 24"
                  className={`w-3 h-3 inline-block ${
                    chosenSize
                      ? 'fill-[#ff8a2c] text-[#ff8a2c]'
                      : 'fill-[#ff8a2c]/70 text-[#ff8a2c]/70'
                  }`}
                  stroke="currentColor"
                  strokeWidth="0.5"
                >
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!chosenSize}
              onClick={handleConfirmClick}
              className={`w-full h-[50px] rounded-none font-bold text-[15px] uppercase tracking-wider flex items-center justify-center transition-all select-none ${
                chosenSize
                  ? 'bg-[#242F66] hover:bg-[#1a234f] text-white cursor-pointer active:scale-[0.99] shadow-xs'
                  : 'bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'
              }`}
            >
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SelectSizeModal;
