import React from 'react';
import { Link } from 'react-router-dom';

export const MOBILE_TOP_CATEGORIES = [
  { name: 'Travel', image: '/images/collections/cat_pill_travel.png', link: '/travel' },
  { name: 'Polos', image: '/images/collections/cat_pill_polos.png', link: '/polos' },
  { name: 'Shirts', image: '/images/collections/cat_pill_shirts.png', link: '/shirts' },
  { name: 'Co-ords', image: '/images/collections/cat_pill_coords.png', link: '/co-ords' },
  { name: 'HD Tees', image: '/images/collections/cat_pill_hd_tees.png', link: '/shop?category=premium-hd-tees' },
  { name: 'T-Shirts', image: '/images/collections/cat_pill_t_shirts.png', link: '/t-shirts' },
  { name: 'Joggers', image: '/images/collections/cat_pill_joggers.png', link: '/joggers' },
  { name: 'Cargo Pants', image: '/images/collections/cat_pill_cargo_pants.png', link: '/joggers?sub=cargo' },
  { name: 'Shorts', image: '/images/collections/cat_pill_shorts.png', link: '/shorts' },
  { name: 'Oversized Tees', image: '/images/collections/cat_pill_oversized_tees.png', link: '/oversized-tees' }
];

const MobileCategoryStrip = () => {
  return (
    <div className="lg:hidden w-full overflow-x-auto no-scrollbar bg-white border-b border-[#F0F0F0] py-2.5 px-3 select-none">
      <div className="flex items-center gap-4 sm:gap-5 min-w-max">
        {MOBILE_TOP_CATEGORIES.map((cat, i) => (
          <Link
            key={i}
            to={cat.link}
            className="flex flex-col items-center shrink-0 w-[64px] text-center group cursor-pointer active:scale-95 transition-transform"
          >
            <div className="h-[52px] w-full flex items-center justify-center bg-transparent border-none">
              <img
                src={cat.image}
                alt={cat.name}
                loading="eager"
                className="h-[50px] w-auto max-w-[46px] object-contain group-hover:scale-105 transition-transform"
              />
            </div>
            <span className="text-[12px] font-medium text-[#2B2627] mt-1 leading-tight truncate w-full">
              {cat.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MobileCategoryStrip;

