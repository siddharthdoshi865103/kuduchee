import React, { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { AuthRedirectModal } from './AuthRedirectModal';
import { siteService, type SiteSettingsData } from '../../services/siteService';
import { motion, AnimatePresence } from 'framer-motion';
import { LUXURY_EASE } from '../ui/Motion';
import {
  ShoppingBag,
  Heart,
  Search,
  ChevronDown,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Home as HomeIcon,
  LayoutGrid,
  Info,
  PhoneCall,
} from 'lucide-react';

export const StorefrontLayout: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount, showAuthModal, setShowAuthModal } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [headerSearchQuery, setHeaderSearchQuery] = useState('');
  const [siteSettings, setSiteSettings] = useState<SiteSettingsData | null>(null);

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerSearchQuery.trim();
    setSearchOpen(false);
    setHeaderSearchQuery('');
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  useEffect(() => {
    siteService.getSiteSettings().then(setSiteSettings).catch(() => {});
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClick = () => setProfileDropdownOpen(false);
    if (profileDropdownOpen) {
      document.addEventListener('click', handleClick);
    }
    return () => document.removeEventListener('click', handleClick);
  }, [profileDropdownOpen]);

  const mobileNavItems = [
    { label: 'Home', path: '/', icon: HomeIcon, badge: 0, exact: true },
    { label: 'Shop', path: '/shop', icon: LayoutGrid, badge: 0, exact: false },
    { label: 'Cart', path: '/cart', icon: ShoppingBag, badge: cartCount, exact: false },
    { label: 'About', path: '/about', icon: Info, badge: 0, exact: false },
    { label: 'Contact', path: '/contact', icon: PhoneCall, badge: 0, exact: false },
  ];

  const isNavActive = (path: string, exact = false) => {
    const currentPath = location.pathname;
    const currentSearch = location.search;
    if (exact) {
      return currentPath === path && currentSearch === '';
    }
    if (path.includes('?')) {
      const [basePath, searchPart] = path.split('?');
      return currentPath === basePath && currentSearch.includes(searchPart);
    }
    return currentPath === path && (path === '/shop' ? currentSearch === '' : true);
  };

  const getNavLinkClass = (path: string, exact = false, activeStyle = 'bg-charcoal text-warm-white shadow-sm shadow-charcoal/20') => {
    const isActive = isNavActive(path, exact);
    return `relative px-3.5 py-1.5 rounded-full text-[11px] font-space uppercase tracking-[0.16em] transition-[background-color,color,transform,box-shadow] duration-200 flex items-center gap-1.5 font-semibold ${
      isActive
        ? `${activeStyle}`
        : 'text-charcoal/70 hover:text-charcoal hover:bg-charcoal/5'
    }`;
  };

  return (
    <div className="min-h-screen bg-[#EFE8E2] flex flex-col font-space text-charcoal selection:bg-brass selection:text-charcoal relative">

      {/* ─── TOP ANNOUNCEMENT TICKER BAR (Synced from Admin Settings) ─── */}
      <div className="bg-[#2D2D2D] text-[#EFE8E2] border-b border-brass/30 py-2 px-4 text-center relative z-50">
        <p className="text-[10px] md:text-[11px] font-medium tracking-[0.16em] uppercase flex items-center justify-center gap-2 truncate">
          <img src="/logos/logomark-brass.png" alt="" className="w-4 h-4 object-contain shrink-0" />
          <span className="truncate">
            {siteSettings?.ticker_text ||
              '100% Damage Replacement Guarantee · Handcrafted in Small Batches · 1280°C High-Fired Porcelain · Lead-Free & Food Safe'}
          </span>
        </p>
      </div>

      {/* ─── 3 FLOATING ISLANDS NAVBAR ─── */}
      <header className="sticky top-0 z-40 w-full px-3 md:px-8 py-3 md:py-4 pointer-events-none font-space bg-gradient-to-b from-[#EFE8E2]/95 via-[#EFE8E2]/80 to-transparent">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 md:gap-4 pointer-events-none">

            {/* 1. Left Island: Brand Logo */}
            <div className="pointer-events-auto shrink-0 bg-[#EFE8E2]/95 backdrop-blur-md border border-warm-gray shadow-[0_8px_24px_-6px_rgba(45,45,45,0.12)] rounded-full px-4 md:px-6 py-2 md:py-2.5 flex items-center transition-[transform,box-shadow,border-color] duration-300 hover:shadow-[0_12px_32px_-8px_rgba(45,45,45,0.18)] hover:border-brass hover:-translate-y-0.5">
              <Link
                to="/"
                className="group flex items-center"
              >
                <img
                  src="/logos/secondary-dark.png"
                  alt="Kuduchee"
                  className="h-6 md:h-8 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </Link>
            </div>

            {/* 2. Middle Island: Enhanced Navigation Links (Desktop) */}
            <nav className="hidden lg:flex pointer-events-auto items-center gap-1 bg-[#EFE8E2]/95 backdrop-blur-md border border-warm-gray shadow-[0_8px_24px_-6px_rgba(45,45,45,0.12)] rounded-full p-1.5 transition-[box-shadow,border-color] duration-300 hover:shadow-[0_12px_32px_-8px_rgba(45,45,45,0.18)] hover:border-brass">
              <Link to="/" className={getNavLinkClass('/', true)}>
                <span>Home</span>
              </Link>

              <Link to="/shop" className={getNavLinkClass('/shop')}>
                <span>Shop</span>
              </Link>

              <Link
                to="/shop?section=best-sellers"
                className={getNavLinkClass('/shop?section=best-sellers', false, 'bg-[#D69151] text-[#EFE8E2] shadow-sm shadow-[#D69151]/30')}
              >
                <span>Best Sellers</span>
              </Link>

              <Link
                to="/shop?section=new-arrivals"
                className={getNavLinkClass('/shop?section=new-arrivals', false, 'bg-[#A8BC8F] text-[#2D2D2D] shadow-sm shadow-[#A8BC8F]/35')}
              >
                <span>New Arrivals</span>
              </Link>

              <Link
                to="/shop?section=exclusive"
                className={getNavLinkClass('/shop?section=exclusive', false, 'bg-[#2D2D2D] text-[#EFE8E2] border border-[#C2B280]/60 shadow-sm shadow-charcoal/25')}
              >
                <Sparkles className="w-3.5 h-3.5 text-brass" />
                <span>Exclusive</span>
              </Link>

              <Link to="/contact" className={getNavLinkClass('/contact')}>
                <span>Contact</span>
              </Link>

              <Link to="/about" className={getNavLinkClass('/about')}>
                <span>About</span>
              </Link>
            </nav>

            {/* 3. Right Island: Actions (Search, Wishlist, Cart, Sign In / Profile) */}
            <div className="pointer-events-auto shrink-0 bg-[#EFE8E2]/95 backdrop-blur-md border border-warm-gray shadow-[0_8px_24px_-6px_rgba(45,45,45,0.12)] rounded-full px-3 md:px-4 py-1.5 md:py-2 flex items-center gap-1.5 md:gap-2.5 transition-[transform,box-shadow,border-color] duration-300 hover:shadow-[0_12px_32px_-8px_rgba(45,45,45,0.18)] hover:border-brass hover:-translate-y-0.5">

            {/* Search Toggle */}
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className={`p-2 rounded-full transition-all cursor-pointer ${
                searchOpen
                  ? 'bg-brass text-charcoal'
                  : 'text-charcoal/80 hover:text-brass hover:bg-charcoal/5'
              }`}
              title="Search catalog"
            >
              <Search className="w-4 h-4 md:w-5 md:h-5" />
            </button>

            {/* Wishlist Counter (Desktop only) */}
            <Link to="/wishlist" className="hidden md:flex relative p-2 text-charcoal/80 hover:text-brass hover:bg-charcoal/5 rounded-full transition-all" title="Saved Wishlist">
              <Heart className="w-4 h-4 md:w-5 md:h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-brass text-charcoal text-[9px] font-extrabold rounded-full flex items-center justify-center border border-warm-white shadow-sm animate-scaleIn">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping Cart Counter (Desktop) */}
            <Link to="/cart" className="hidden md:flex relative p-2 text-charcoal/80 hover:text-brass hover:bg-charcoal/5 rounded-full transition-all" title="Shopping Cart">
              <ShoppingBag className="w-4 h-4 md:w-5 md:h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-brass text-charcoal text-[9px] font-extrabold rounded-full flex items-center justify-center border border-warm-white shadow-sm animate-scaleIn">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Mobile: Cart icon with badge */}
            <Link to="/cart" className="md:hidden relative p-1.5 text-charcoal hover:text-brass transition-colors" title="Cart">
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-brass text-charcoal text-[8px] font-bold rounded-full flex items-center justify-center border border-warm-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Profile Dropdown / Sign In */}
            <div className="relative pl-1">
              {isAuthenticated ? (
                <button
                  onClick={(e) => { e.stopPropagation(); setProfileDropdownOpen(!profileDropdownOpen); }}
                  className="flex items-center gap-1 p-0.5 rounded-full hover:bg-charcoal/5 transition-colors text-xs font-semibold text-charcoal"
                >
                  <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-charcoal text-warm-white border border-brass/45 flex items-center justify-center font-bold text-xs shadow-md">
                    {user?.username?.[0]?.toUpperCase()}
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-charcoal/60 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
              ) : (
                <Link to="/login" className="text-[9px] md:text-[10px] py-1.5 md:py-2 px-3 md:px-4 bg-charcoal text-warm-white font-extrabold uppercase tracking-widest rounded-full hover:bg-brass hover:text-charcoal transition-all shadow-sm active:scale-95 block">
                  Sign In
                </Link>
              )}

              <AnimatePresence>
                {profileDropdownOpen && isAuthenticated && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.2, ease: LUXURY_EASE }}
                    className="absolute right-0 mt-3 w-52 bg-warm-white border border-warm-gray/60 rounded-2xl shadow-2xl py-2 z-50 text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-4 py-3 border-b border-warm-gray/30">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-charcoal text-warm-white border border-brass/35 flex items-center justify-center font-bold text-sm shrink-0">
                          {user?.username?.[0]?.toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-charcoal block truncate">{user?.username}</span>
                          <span className="text-[10px] text-mid-gray block truncate">{user?.email}</span>
                        </div>
                      </div>
                    </div>
                    <Link to="/orders" onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 hover:bg-porcelain text-charcoal font-medium transition-colors">
                      My Orders &amp; Track
                    </Link>
                    <Link to="/profile" onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 hover:bg-porcelain text-charcoal font-medium transition-colors">
                      Account Profile
                    </Link>
                    <button
                      onClick={() => { setProfileDropdownOpen(false); logout(); navigate('/'); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-error/10 text-error font-medium border-t border-warm-gray/30 mt-1 transition-colors cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>

        {/* Animated Quick-Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: LUXURY_EASE }}
              onSubmit={handleHeaderSearch}
              className="pointer-events-auto max-w-2xl mx-auto mt-3 bg-warm-white/95 backdrop-blur-xl border border-brass/40 rounded-full px-4 py-2 shadow-xl flex items-center gap-3"
            >
              <Search className="w-4 h-4 text-brass shrink-0" />
              <input
                type="text"
                autoFocus
                value={headerSearchQuery}
                onChange={(e) => setHeaderSearchQuery(e.target.value)}
                placeholder="Search dinner sets, porcelain bowls, mugs, vases…"
                className="flex-1 bg-transparent text-xs md:text-sm text-charcoal placeholder:text-mid-gray/60 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-1.5 bg-charcoal hover:bg-brass text-warm-white hover:text-charcoal text-[10px] font-bold uppercase tracking-widest rounded-full transition-colors cursor-pointer"
              >
                Search
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </header>

      {/* ─── MAIN PAGE OUTLET ─── */}
      <main className="flex-1 pb-32 md:pb-0 bg-[#EFE8E2]">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: LUXURY_EASE }}
        >
          <Outlet />
        </motion.div>
      </main>

      {/* ─── FLOATING WHATSAPP SUPPORT BUTTON ─── */}
      <a
        href={`https://wa.me/91${siteSettings?.contact_phone || '9599652190'}?text=Hello%20Kuduchee%20Studio!%20I%20have%20a%20question%20about%20your%20porcelain%20collection.`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-[110px] md:bottom-8 right-4 md:right-8 z-50 bg-[#2D2D2D] text-[#A8BC8F] border border-[#A8BC8F]/50 w-12 h-12 md:w-14 md:h-14 rounded-full shadow-lg shadow-charcoal/25 hover:scale-105 hover:bg-[#A8BC8F] hover:text-[#2D2D2D] active:scale-95 transition-[transform,background-color,color,box-shadow] duration-300 flex items-center justify-center group"
        title="Chat on WhatsApp with Kuduchee Studio"
      >
        {/* Centered WhatsApp icon */}
        <i className="fa-brands fa-whatsapp text-2xl md:text-3xl relative z-10" />

        {/* Premium desktop hover tooltip */}
        <span className="hidden md:block absolute right-full mr-3 bg-charcoal text-warm-white text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-lg shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
          Studio Assistance
        </span>
      </a>

      {/* ─── MOBILE SUB-DOCK COLLECTIONS NAVIGATION ─── */}
      <div className="md:hidden fixed bottom-16 left-0 right-0 z-40 bg-[#EFE8E2]/96 backdrop-blur-md border-t border-warm-gray shadow-[0_-2px_10px_rgba(45,45,45,0.06)] h-9 flex items-center justify-around px-2">
        <Link
          to="/shop"
          className={`text-[8.5px] font-bold uppercase tracking-wider relative py-1 transition-colors ${isNavActive('/shop') && !location.search.includes('section=') ? 'text-brass' : 'text-charcoal/60'
            }`}
        >
          <span>Shop All</span>
          {isNavActive('/shop') && !location.search.includes('section=') && (
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-brass" />
          )}
        </Link>
        <div className="w-[1px] h-3 bg-warm-gray" />
        <Link
          to="/shop?section=best-sellers"
          className={`text-[8.5px] font-bold uppercase tracking-wider relative py-1 transition-colors ${isNavActive('/shop?section=best-sellers') ? 'text-[#D69151]' : 'text-charcoal/60'
            }`}
        >
          <span>Best Sellers</span>
          {isNavActive('/shop?section=best-sellers') && (
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#D69151]" />
          )}
        </Link>
        <div className="w-[1px] h-3 bg-warm-gray" />
        <Link
          to="/shop?section=new-arrivals"
          className={`text-[8.5px] font-bold uppercase tracking-wider relative py-1 transition-colors ${isNavActive('/shop?section=new-arrivals') ? 'text-[#A8BC8F]' : 'text-charcoal/60'
            }`}
        >
          <span>New Arrivals</span>
          {isNavActive('/shop?section=new-arrivals') && (
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#A8BC8F]" />
          )}
        </Link>
        <div className="w-[1px] h-3 bg-warm-gray" />
        <Link
          to="/shop?section=exclusive"
          className={`text-[8.5px] font-bold uppercase tracking-wider relative py-1 transition-colors flex items-center gap-0.5 ${isNavActive('/shop?section=exclusive') ? 'text-brass' : 'text-charcoal/60'
            }`}
        >
          <Sparkles className="w-2.5 h-2.5 text-brass" />
          <span>Exclusive</span>
          {isNavActive('/shop?section=exclusive') && (
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-brass" />
          )}
        </Link>
      </div>

      {/* ─── MOBILE BOTTOM APP NAVIGATION ─── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#EFE8E2] border-t border-warm-gray shadow-[0_-4px_24px_rgba(45,45,45,0.1)]">
        <div className="grid grid-cols-5 h-16">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.path, item.exact);
            return (
              <Link
                key={item.path}
                to={item.path}
                className="flex flex-col items-center justify-center gap-1 relative"
              >
                {/* Active top indicator bar */}
                {active && (
                  <motion.span
                    layoutId="mobile-store-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] bg-brass rounded-b-full"
                  />
                )}

                {/* Icon with badge */}
                <div className={`relative transition-all duration-200 ${active ? 'scale-110 -translate-y-0.5' : ''}`}>
                  <Icon
                    className={`w-[22px] h-[22px] transition-colors ${active ? 'text-brass' : 'text-charcoal/40'}`}
                    strokeWidth={active ? 2.5 : 1.75}
                  />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] bg-brass text-charcoal text-[7px] font-extrabold rounded-full flex items-center justify-center px-[2px] border-[1.5px] border-warm-white shadow-sm">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </div>

                {/* Label */}
                <span className={`text-[9px] font-bold uppercase tracking-wide leading-none transition-colors ${active ? 'text-brass' : 'text-charcoal/35'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* ─── FOOTER ─── */}
      <footer className="bg-charcoal text-warm-white border-t border-brass/20 pt-12 md:pt-16 pb-12 font-sans">
        <div className="max-w-screen-xl mx-auto px-6 md:px-12 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 border-b border-warm-white/10 pb-10 md:pb-12">

          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1 space-y-4">
            <img src="/logos/primary-light.png" alt="Kuduchee" className="h-14 w-auto object-contain" />
            <p className="text-xs text-warm-white/70 leading-relaxed font-light">
              Designing Experiences Around Every Meal. Thoughtful homeware inspired by Indian traditions &amp; contemporary living.
            </p>
            <span className="text-[11px] text-brass italic font-brand block">
              "{siteSettings?.brand_quote || 'Serve What You Deserve.'}"
            </span>
            <div className="flex items-center gap-3 pt-1">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-warm-white/10 hover:bg-brass hover:text-charcoal flex items-center justify-center transition-all text-sm" title="Instagram">
                <i className="fa-brands fa-instagram" />
              </a>
              <a href={`https://wa.me/91${siteSettings?.contact_phone || '9599652190'}`} target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-warm-white/10 hover:bg-brass hover:text-charcoal flex items-center justify-center transition-all text-sm" title="WhatsApp">
                <i className="fa-brands fa-whatsapp" />
              </a>
              <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-warm-white/10 hover:bg-brass hover:text-charcoal flex items-center justify-center transition-all text-sm" title="Pinterest">
                <i className="fa-brands fa-pinterest" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-warm-white/10 hover:bg-brass hover:text-charcoal flex items-center justify-center transition-all text-sm" title="Facebook">
                <i className="fa-brands fa-facebook" />
              </a>
            </div>
          </div>

          {/* Studio Collections */}
          <div className="space-y-3 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-brass text-[11px]">Studio Collections</h4>
            <ul className="space-y-2 text-warm-white/70 font-light">
              <li><Link to="/shop" className="hover:text-warm-white transition-colors">All Products</Link></li>
              <li><Link to="/shop?section=best-sellers" className="hover:text-warm-white transition-colors">Best Seller Collection</Link></li>
              <li><Link to="/shop?section=new-arrivals" className="hover:text-warm-white transition-colors">New Studio Arrivals</Link></li>
              <li><Link to="/shop?section=exclusive" className="hover:text-warm-white transition-colors flex items-center gap-1.5">✦ Exclusive Store</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="space-y-3 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-brass text-[11px]">Customer Care &amp; Support</h4>
            <ul className="space-y-2 text-warm-white/70 font-light">
              <li><Link to="/about" className="hover:text-warm-white transition-colors">Our Brand Ideology</Link></li>
              <li><Link to="/contact" className="hover:text-warm-white transition-colors">Contact Us &amp; Maps</Link></li>
              <li><Link to="/orders" className="hover:text-warm-white transition-colors">Track Order Status</Link></li>
              <li><Link to="/cart" className="hover:text-warm-white transition-colors">Insured Shipping &amp; Delivery</Link></li>
              <li>
                <a href="https://wa.me/919599652190" target="_blank" rel="noopener noreferrer"
                  className="hover:text-warm-white transition-colors">WhatsApp Studio Representative</a>
              </li>
            </ul>
          </div>

          {/* Entity Info */}
          <div className="col-span-2 md:col-span-1 space-y-3 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-brass text-[11px]">Corporate Headquarters</h4>
            <div className="text-warm-white/70 leading-relaxed font-light space-y-1">
              <p className="font-medium text-warm-white">{siteSettings?.company_legal_name || 'Kaviz Creations Private Limited'}</p>
              <p className="flex items-start gap-1.5 pt-0.5">
                <MapPin className="w-3.5 h-3.5 text-brass shrink-0 mt-0.5" />
                <span>{siteSettings?.company_location || '510 A, Sun West Bank, Ashram Road, Ahmedabad, Gujarat 380009'}</span>
              </p>
              <p className="text-[10px] font-mono font-bold text-brass pt-0.5">GSTIN: 24AAICK1328G1ZT</p>
              <p className="flex items-center gap-1.5 pt-1">
                <Phone className="w-3 h-3 text-brass shrink-0" /><span>+91 {siteSettings?.contact_phone || '9599652190'}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Mail className="w-3 h-3 text-brass shrink-0" /><span>{siteSettings?.contact_email || 'info@kuduchee.in'}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-screen-xl mx-auto px-6 md:px-12 pt-6 md:pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-warm-white/55">
          <p>© {new Date().getFullYear()} Kuduchee (Kaviz Creations Private Limited). All rights reserved.</p>
          <div className="flex items-center gap-4 md:gap-5">
            <span>UPI / QR Code &amp; Razorpay Ready</span>
            <span>Made with Care in India</span>
            <img
              src="/logos/emblem-brass.png"
              alt="Kuduchee — Serve What You Deserve"
              className="h-11 w-auto object-contain opacity-90 hover:opacity-100 transition-opacity"
            />
          </div>
        </div>
      </footer>
      {showAuthModal && <AuthRedirectModal onClose={() => setShowAuthModal(false)} />}
    </div>
  );
};
export default StorefrontLayout;

