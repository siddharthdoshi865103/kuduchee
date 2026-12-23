import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { DJANGO_ADMIN_URL } from '../../utils/api';
import { LUXURY_EASE } from '../ui/Motion';

export const AdminLayout: React.FC = () => {
  const { user, logout, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!loading && (!user || !user.is_staff)) {
    return <Navigate to="/admin/login" replace />;
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#EFE8E2]">
        <div className="w-8 h-8 border-2 border-brass border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const navGroups = [
    {
      title: 'Overview & Catalog',
      items: [
        { label: 'Dashboard',  path: '/admin/dashboard',  faIcon: 'fa-solid fa-chart-line' },
        { label: 'Products',   path: '/admin/products',   faIcon: 'fa-solid fa-box' },
        { label: 'Categories', path: '/admin/categories', faIcon: 'fa-solid fa-folder-tree' },
      ],
    },
    {
      title: 'Orders & Support',
      items: [
        { label: 'Orders Workflow',         path: '/admin/orders',        faIcon: 'fa-solid fa-receipt' },
        { label: 'Cancellations & Refunds', path: '/admin/cancellations', faIcon: 'fa-solid fa-rotate-left' },
        { label: 'Reviews',                 path: '/admin/reviews',       faIcon: 'fa-solid fa-star' },
        { label: 'Customer Inquiries',      path: '/admin/inquiries',     faIcon: 'fa-solid fa-envelope-open-text' },
      ],
    },
    {
      title: 'Brand & Access',
      items: [
        { label: 'User Accounts',         path: '/admin/users',    faIcon: 'fa-solid fa-users' },
        { label: 'Hero & Store Settings', path: '/admin/settings', faIcon: 'fa-solid fa-sliders' },
      ],
    },
  ];

  const mobileTabItems = [
    { label: 'Home',     path: '/admin/dashboard', faIcon: 'fa-solid fa-chart-line' },
    { label: 'Products', path: '/admin/products',  faIcon: 'fa-solid fa-box' },
    { label: 'Orders',   path: '/admin/orders',    faIcon: 'fa-solid fa-receipt' },
    { label: 'Settings', path: '/admin/settings',  faIcon: 'fa-solid fa-sliders' },
  ];

  const currentPageLabel = location.pathname.replace('/admin/', '').replace(/-/g, ' ') || 'Dashboard';

  const renderSidebarContent = () => (
    <>
      {/* Brand Header */}
      <div className="px-6 py-5 border-b border-warm-gray/30">
        <Link to="/admin/dashboard" className="block" onClick={() => setSidebarOpen(false)}>
          <img src="/logos/secondary-dark.png" alt="Kuduchee Admin" className="h-8 w-auto object-contain mb-1.5" />
          <span className="text-[9px] uppercase tracking-[0.3em] text-brass font-bold block">Studio Admin Console</span>
        </Link>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto scrollbar-hide">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <span className="px-4 text-[9px] font-bold uppercase tracking-[0.22em] text-mid-gray/60 block pb-0.5">
              {group.title}
            </span>
            {group.items.map((item) => {
              const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-colors relative overflow-hidden ${
                    isActive
                      ? 'text-charcoal font-bold'
                      : 'text-charcoal/65 hover:text-charcoal hover:bg-charcoal/5'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-brass rounded-xl shadow-sm z-0"
                    />
                  )}
                  {isActive && (
                    <span className="relative z-10 w-[3px] h-5 bg-charcoal/35 rounded-r-full -ml-4 mr-1" />
                  )}
                  <i className={`${item.faIcon} relative z-10 w-4 shrink-0 text-center text-[12px] ${isActive ? 'text-charcoal' : 'text-charcoal/40 group-hover:text-charcoal'}`} />
                  <span className="relative z-10">{item.label}</span>
                  {isActive && <span className="relative z-10 ml-auto w-1.5 h-1.5 rounded-full bg-charcoal/25" />}
                </Link>
              );
            })}
          </div>
        ))}

        {/* Divider */}
        <div className="pt-3 border-t border-warm-gray/30 mt-3 space-y-0.5">
          <a
            href={DJANGO_ADMIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-brass hover:bg-brass/10 transition-all"
          >
            <i className="fa-solid fa-database w-4 text-brass/75 text-center" />
            <span>Django Native Admin</span>
            <i className="fa-solid fa-arrow-up-right-from-square text-[9px] ml-auto opacity-60" />
          </a>

          <Link
            to="/"
            target="_blank"
            onClick={() => setSidebarOpen(false)}
            className="group flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-charcoal/50 hover:text-charcoal hover:bg-charcoal/5 transition-all"
          >
            <i className="fa-solid fa-store w-4 text-charcoal/40 group-hover:text-charcoal text-center" />
            <span>View Customer Store</span>
            <i className="fa-solid fa-arrow-up-right-from-square text-[9px] ml-auto opacity-40" />
          </Link>
        </div>
      </nav>

      {/* Footer Admin Profile */}
      <div className="p-4 border-t border-warm-gray bg-[#CEAA9D]/12">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-charcoal text-warm-white flex items-center justify-center font-bold text-sm shrink-0 shadow-sm">
            {user?.username?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs font-bold text-charcoal block truncate">{user?.username}</span>
            <span className="text-[10px] text-brass uppercase tracking-wider block font-semibold">Administrator</span>
          </div>
          <button
            onClick={() => { logout(); navigate('/admin/login'); }}
            className="p-2 text-charcoal/50 hover:text-[#D69151] transition-colors rounded-lg hover:bg-charcoal/5 shrink-0 cursor-pointer"
            title="Sign Out"
          >
            <i className="fa-solid fa-right-from-bracket" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="h-screen overflow-hidden bg-[#EFE8E2] flex font-sans text-charcoal">

      {/* ─── DESKTOP SIDEBAR ─── */}
      <aside className="hidden lg:flex w-64 bg-[#EFE8E2] text-charcoal flex-col shrink-0 border-r border-warm-gray shadow-sm h-full">
        {renderSidebarContent()}
      </aside>

      {/* ─── MOBILE SIDEBAR DRAWER & BACKDROP ─── */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-40 bg-charcoal/55 backdrop-blur-[2px] lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: LUXURY_EASE }}
              className="fixed top-0 left-0 z-50 h-full w-72 bg-[#EFE8E2] border-r border-brass/30 flex flex-col shadow-2xl lg:hidden"
            >
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute top-4 right-4 p-2 text-charcoal/50 hover:text-charcoal rounded-lg hover:bg-charcoal/5 z-10 cursor-pointer"
              >
                <i className="fa-solid fa-xmark text-lg" />
              </button>
              {renderSidebarContent()}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ─── MAIN CONTENT AREA ─── */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#EFE8E2] h-full overflow-hidden">

        {/* Top Header */}
        <header className="h-14 bg-[#EFE8E2]/95 backdrop-blur-md border-b border-warm-gray px-4 md:px-8 flex items-center justify-between shadow-2xs shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-charcoal/5 text-charcoal/60 hover:text-charcoal transition-colors cursor-pointer"
            >
              <i className="fa-solid fa-bars text-base" />
            </button>

            <div className="flex items-center gap-2">
              <span className="hidden sm:block text-[11px] uppercase tracking-widest text-mid-gray font-bold">Kuduchee 2.0</span>
              <span className="hidden sm:block text-warm-gray">/</span>
              <span className="text-xs font-semibold text-charcoal capitalize">{currentPageLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <a
              href={DJANGO_ADMIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-brass/15 border border-brass/40 text-charcoal rounded-xl text-[11px] font-bold hover:bg-brass transition-colors"
            >
              <i className="fa-solid fa-database text-brass" />
              <span>Django Admin</span>
            </a>

            <div className="flex items-center gap-2 bg-charcoal/[0.04] px-3 py-1.5 rounded-full border border-warm-gray">
              <div className="w-2 h-2 rounded-full bg-[#A8BC8F]" />
              <span className="text-[11px] font-bold text-charcoal hidden xs:block">{user?.username}</span>
            </div>

            <button
              onClick={() => { logout(); navigate('/admin/login'); }}
              className="lg:hidden p-2 text-charcoal/45 hover:text-[#D69151] transition-colors rounded-lg hover:bg-charcoal/5 cursor-pointer"
              title="Sign Out"
            >
              <i className="fa-solid fa-right-from-bracket" />
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto pb-24 lg:pb-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
          >
            <Outlet />
          </motion.div>
        </main>

        {/* ─── MOBILE BOTTOM TAB BAR ─── */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#EFE8E2]/96 backdrop-blur-md border-t border-warm-gray flex items-stretch shadow-[0_-4px_20px_rgba(45,45,45,0.08)]">
          {mobileTabItems.map((item) => {
            const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative flex-1 flex flex-col items-center justify-center py-2.5 gap-1 text-center transition-colors ${
                  isActive ? 'text-brass' : 'text-charcoal/40 hover:text-charcoal'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="admin-mobile-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute top-0 w-8 h-[2.5px] bg-brass rounded-b-full"
                  />
                )}
                <i className={`${item.faIcon} text-base`} />
                <span className="text-[9px] font-bold uppercase tracking-wider">{item.label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex-1 flex flex-col items-center justify-center py-2.5 gap-1 text-charcoal/40 hover:text-charcoal transition-colors cursor-pointer"
          >
            <i className="fa-solid fa-ellipsis text-base" />
            <span className="text-[9px] font-bold uppercase tracking-wider">More</span>
          </button>
        </nav>

      </div>
    </div>
  );
};

export default AdminLayout;
