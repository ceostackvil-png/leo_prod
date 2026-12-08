import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Sparkles, User, Wand2, Zap } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const BottomNav = ({ onOpenSearch }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { wishlistCount } = useWishlist();
  const { user, setIsAuthModalOpen } = useAuth();

  // Hide bottom navigation on Product Detail Page (which has its own Sticky Buy Bar) and on Checkout
  if (location.pathname.startsWith('/product/') || location.pathname === '/checkout') {
    return null;
  }

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]">
      <div className="grid grid-cols-3 h-14 items-center">
        {/* 1. Home */}
        <Link
          to="/"
          className={`flex flex-col items-center justify-center h-full transition-colors ${isActive('/') ? 'text-[#242F66]' : 'text-[#757575] hover:text-[#121212]'
            }`}
        >
          <Home className={`w-5 h-5 ${isActive('/') ? 'stroke-[2.5] text-[#242F66]' : 'stroke-[1.8] text-[#757575]'}`} />
          <span className={`text-[11px] font-medium mt-0.5 ${isActive('/') ? 'text-[#242F66] font-semibold' : 'text-[#757575]'}`}>
            Home
          </span>
        </Link>

        {/* 2. Category */}
        <Link
          to="/shop"
          className={`flex flex-col items-center justify-center h-full transition-colors ${isActive('/shop') || isActive('/men') ? 'text-[#242F66]' : 'text-[#757575] hover:text-[#121212]'
            }`}
        >
          <Sparkles className={`w-5 h-5 ${isActive('/shop') || isActive('/men') ? 'stroke-[2.5] text-[#242F66]' : 'stroke-[1.8] text-[#757575]'}`} />
          <span className={`text-[11px] font-medium mt-0.5 ${isActive('/shop') || isActive('/men') ? 'text-[#242F66] font-semibold' : 'text-[#757575]'}`}>
            Category
          </span>
        </Link>

        {/* 3. My Account with New Badge */}
        <button
          onClick={() => {
            if (!user) setIsAuthModalOpen(true);
            else navigate('/account');
          }}
          className={`flex flex-col items-center justify-center h-full transition-colors relative ${isActive('/account') ? 'text-[#242F66]' : 'text-[#757575] hover:text-[#121212]'
            }`}
        >
          <div className="relative flex items-center justify-center">
            <User className={`w-5 h-5 ${isActive('/account') ? 'stroke-[2.5] text-[#242F66]' : 'stroke-[1.8] text-[#757575]'}`} />
            <Zap className="w-2.5 h-2.5 fill-amber-400 text-amber-500 absolute -top-1 -left-1" />
            <span className="absolute -top-2.5 -right-6 bg-[#1A1E31] text-white text-[7.5px] font-bold px-1.5 py-[1px] rounded-full uppercase tracking-tight leading-none shadow-xs">
              New
            </span>
          </div>
          <span className={`text-[11px] font-medium mt-0.5 ${isActive('/account') ? 'text-[#242F66] font-semibold' : 'text-[#757575]'}`}>
            My Account
          </span>
        </button>
      </div>
    </nav>
  );
};

export default BottomNav;