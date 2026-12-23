import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { catalogService, type ProductData, type CategoryData } from '../../../services/catalogService';
import { useCart } from '../../../context/CartContext';
import { useWishlist } from '../../../context/WishlistContext';
import { SEO } from '../../../components/SEO';
import { StaggerGrid, StaggerItem } from '../../../components/ui/Motion';
import { safeImageUrl, handleImageError } from '../../../utils/imageFallback';
import {
  Filter,
  Grid,
  List,
  Search,
  Heart,
  ShoppingCart,
  Star,
  SlidersHorizontal,
  TrendingUp,
  Clock,
  Crown,
  Sparkles,
  Award,
  Flame,
  Gem,
  ShieldCheck,
} from 'lucide-react';

interface SectionTheme {
  heroTag: string;
  heroTitle: string;
  heroSubtitle: string;
  heroBg: string;
  heroOverlay: string;
  heroImage: string;
  heroIcon: React.ReactNode;
  heroBadge: string;
  heroBadgeClass: string;
  cardBorder: string;
  cardHover: string;
  cardBadge: string;
  cardBadgeClass: string;
  btnClass: string;
  accentColor: string;
  pillActive: string;
  pillInactive: string;
  toolbarClass: string;
  gridBg: string;
}

const SECTION_THEMES: Record<string, SectionTheme> = {
  '': {
    heroTag: 'EXPLORE COLLECTION',
    heroTitle: 'All Studio Ceramics',
    heroSubtitle: 'Browse our complete range of handcrafted porcelain, tableware, and artisan pottery pieces.',
    heroBg: 'bg-white',
    heroOverlay: '',
    heroImage: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80',
    heroIcon: <Search className="w-5 h-5" />,
    heroBadge: 'FULL CATALOG',
    heroBadgeClass: 'bg-[#F5F0E3] text-[#8E7B47] border-[#C2B280]/40',
    cardBorder: 'border-[#EAE1D7] shadow-sm hover:shadow-xl',
    cardHover: 'hover:border-[#C2B280]',
    cardBadge: '',
    cardBadgeClass: 'bg-[#C2B280] text-[#2D2D2D]',
    btnClass: 'bg-[#2D2D2D] text-white hover:bg-[#C2B280] hover:text-[#2D2D2D]',
    accentColor: 'text-[#9C8951]',
    pillActive: 'bg-[#2D2D2D] text-white border-[#2D2D2D] shadow-xs',
    pillInactive: 'bg-white text-[#6B645C] border-[#E7DFD6] hover:border-[#C2B280] hover:text-[#2D2D2D]',
    toolbarClass: 'bg-white border-[#E7DFD6]',
    gridBg: '',
  },

  'best-sellers': {
    heroTag: 'MOST LOVED BY COLLECTORS',
    heroTitle: 'Best Seller Collection',
    heroSubtitle: 'The pieces our customers keep coming back for. Handpicked favorites rated 5-stars by over 500+ collectors across India.',
    heroBg: 'bg-[#2D2D2D]',
    heroOverlay: 'bg-gradient-to-r from-[#D69151]/22 via-transparent to-[#C2B280]/12',
    heroImage: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800&q=80',
    heroIcon: <TrendingUp className="w-5 h-5 text-[#D69151]" />,
    heroBadge: '500+ HAPPY COLLECTORS',
    heroBadgeClass: 'bg-[#D69151]/20 text-white border-[#D69151]/55',
    cardBorder: 'border-[#D69151]/35 shadow-sm',
    cardHover: 'hover:shadow-[0_14px_34px_-10px_rgba(214,145,81,0.3)] hover:border-[#D69151]',
    cardBadge: 'BEST SELLER',
    cardBadgeClass: 'bg-[#D69151] text-white',
    btnClass: 'btn-terracotta',
    accentColor: 'text-[#BA6F2F]',
    pillActive: 'bg-[#D69151] text-white border-[#D69151] shadow-xs',
    pillInactive: 'bg-white text-[#6B645C] border-[#E7DFD6] hover:border-[#D69151] hover:text-[#BA6F2F]',
    toolbarClass: 'bg-white border-[#E7DFD6]',
    gridBg: 'bg-gradient-to-b from-[#FCF3EB]/80 to-transparent rounded-3xl p-4 md:p-6 border border-[#D69151]/15',
  },

  'new-arrivals': {
    heroTag: 'FRESH FROM THE KILN',
    heroTitle: 'New Studio Arrivals',
    heroSubtitle: 'Freshly glazed pieces straight from the 1280°C Ahmedabad kiln. Be the first to own these new creations.',
    heroBg: 'bg-[#2D2D2D]',
    heroOverlay: 'bg-gradient-to-r from-[#A8BC8F]/22 via-transparent to-[#C2B280]/12',
    heroImage: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80',
    heroIcon: <Clock className="w-5 h-5 text-[#A8BC8F]" />,
    heroBadge: 'JUST LAUNCHED',
    heroBadgeClass: 'bg-[#A8BC8F]/20 text-white border-[#A8BC8F]/55',
    cardBorder: 'border-[#A8BC8F]/45 shadow-sm',
    cardHover: 'hover:shadow-[0_14px_34px_-10px_rgba(168,188,143,0.32)] hover:border-[#A8BC8F]',
    cardBadge: 'NEW ARRIVAL',
    cardBadgeClass: 'bg-[#A8BC8F] text-[#2D2D2D]',
    btnClass: 'btn-sage',
    accentColor: 'text-[#526A3E]',
    pillActive: 'bg-[#A8BC8F] text-[#2D2D2D] border-[#A8BC8F] shadow-xs',
    pillInactive: 'bg-white text-[#6B645C] border-[#E7DFD6] hover:border-[#A8BC8F] hover:text-[#526A3E]',
    toolbarClass: 'bg-white border-[#E7DFD6]',
    gridBg: 'bg-gradient-to-b from-[#EFF4E8]/80 to-transparent rounded-3xl p-4 md:p-6 border border-[#A8BC8F]/20',
  },

  'exclusive': {
    heroTag: 'LIMITED EDITION MASTERPIECES',
    heroTitle: 'The Exclusive Store',
    heroSubtitle: 'Bespoke, limited-run clay masterpieces for the discerning collector. Each piece is numbered and comes with a certificate of authenticity.',
    heroBg: 'bg-[#2D2D2D]',
    heroOverlay: 'bg-gradient-to-r from-[#C2B280]/18 via-transparent to-[#CEAA9D]/12',
    heroImage: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=800&q=80',
    heroIcon: <Crown className="w-5 h-5 text-[#C2B280]" />,
    heroBadge: "COLLECTOR'S EDITION",
    heroBadgeClass: 'bg-[#C2B280]/20 text-white border-[#C2B280]/50',
    cardBorder: 'border-[#C2B280]/35 shadow-brass-glow',
    cardHover: 'hover:shadow-[0_14px_45px_-8px_rgba(194,178,128,0.38)] hover:border-[#C2B280]',
    cardBadge: 'EXCLUSIVE BATCH',
    cardBadgeClass: 'bg-[#C2B280] text-[#2D2D2D]',
    btnClass: 'btn-primary',
    accentColor: 'text-[#C2B280]',
    pillActive: 'bg-[#C2B280] text-[#2D2D2D] border-[#C2B280]',
    pillInactive: 'bg-[#363432] text-[#EFE8E2]/85 border-[#C2B280]/25 hover:border-[#C2B280] hover:text-[#C2B280]',
    toolbarClass: 'bg-[#363432] border-[#C2B280]/25 text-[#EFE8E2]',
    gridBg: 'bg-gradient-to-b from-[#363432]/45 to-transparent rounded-3xl p-4 md:p-6',
  },
};

export const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategorySlug = searchParams.get('category') || '';
  const selectedSubCategorySlug = searchParams.get('subcategory') || '';
  const initialSearch = searchParams.get('search') || searchParams.get('q') || '';
  const section = searchParams.get('section') || '';

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [products, setProducts] = useState<ProductData[]>([]);
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [ordering, setOrdering] = useState('-created_at');
  const [viewMode, setViewMode] = useState<'GRID' | 'LIST'>('GRID');
  const [addingId, setAddingId] = useState<number | null>(null);

  const theme = SECTION_THEMES[section] || SECTION_THEMES[''];

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 280);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        const [cats, prods] = await Promise.all([
          catalogService.getCategories(),
          catalogService.getProducts({
            category__slug: selectedCategorySlug || undefined,
            sub_category__slug: selectedSubCategorySlug || undefined,
            search: debouncedSearch || undefined,
            ordering: section === 'new-arrivals' ? '-created_at' : (ordering || undefined),
            badge: section === 'best-sellers' ? 'Best Seller' :
              section === 'new-arrivals' ? 'New Arrival' :
                section === 'exclusive' ? 'Exclusive' : undefined,
          }),
        ]);
        setCategories(cats);
        setProducts(prods);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, [selectedCategorySlug, selectedSubCategorySlug, debouncedSearch, ordering, section]);

  const handleCategorySelect = (slug: string) => {
    searchParams.delete('subcategory');
    if (slug === selectedCategorySlug) {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams);
  };

  const handleSubCategorySelect = (subSlug: string) => {
    if (subSlug === selectedSubCategorySlug) {
      searchParams.delete('subcategory');
    } else {
      searchParams.set('subcategory', subSlug);
    }
    setSearchParams(searchParams);
  };

  const handleQuickAdd = async (e: React.MouseEvent, prodId: number) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      setAddingId(prodId);
      await addToCart(prodId, null, 1);
    } finally {
      setAddingId(null);
    }
  };

  const isExclusive = section === 'exclusive';
  const isBestSeller = section === 'best-sellers';
  const isNewArrivals = section === 'new-arrivals';
  const isSpecialSection = isExclusive || isBestSeller || isNewArrivals;

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${
      isExclusive ? 'bg-[#2D2D2D] text-[#EFE8E2]' : 'bg-[#FAF8F5] text-[#2D2D2D]'
    }`}>
      <SEO
        title={
          isExclusive ? '✦ Exclusive Studio Collection — Kuduchee (Kudu Chee)' :
            isBestSeller ? 'Best Sellers Crockery & Porcelain — Kuduchee (Kudu Chee)' :
              isNewArrivals ? 'New Studio Arrivals — Kuduchee (Kudu Chee)' :
                'Shop Artisan Porcelain & Ceramic Tableware — Kuduchee (Kudu Chee)'
        }
        description="Explore Kuduchee (Kudu Chee) studio collection. Handcrafted 1280°C high-fired porcelain dinner sets, quarter plates, serving bowls & ceramic coffee mugs by Anil Panda."
        canonicalUrl="https://kuduchee.in/shop"
      />

      {isSpecialSection ? (
        <div className={`relative overflow-hidden ${theme.heroBg}`}>
          <div className="absolute inset-0 z-0">
            <img
              src={theme.heroImage}
              alt={theme.heroTitle}
              className="w-full h-full object-cover opacity-20 mix-blend-luminosity"
            />
            <div className={`absolute inset-0 ${theme.heroOverlay}`} />
          </div>

          {isBestSeller && (
            <>
              <div className="absolute top-0 right-1/4 w-72 h-72 rounded-full bg-[#D69151]/14 blur-[90px] pointer-events-none" />
              <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full bg-[#C2B280]/10 blur-[100px] pointer-events-none" />
            </>
          )}
          {isNewArrivals && (
            <>
              <div className="absolute top-0 left-1/3 w-72 h-72 rounded-full bg-[#A8BC8F]/14 blur-[90px] pointer-events-none" />
              <div className="absolute bottom-0 right-1/3 w-96 h-96 rounded-full bg-[#C2B280]/10 blur-[100px] pointer-events-none" />
            </>
          )}
          {isExclusive && (
            <>
              <div className="absolute top-0 right-1/4 w-80 h-80 rounded-full bg-[#C2B280]/14 blur-[90px] pointer-events-none" />
              <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full bg-[#CEAA9D]/10 blur-[100px] pointer-events-none" />
            </>
          )}

          <div className="relative z-10 max-w-screen-xl mx-auto px-4 md:px-8 lg:px-16 py-12 md:py-16 flex items-center justify-between gap-8">
            <div className="max-w-2xl space-y-5">
              <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[9px] font-extrabold uppercase tracking-[0.2em] border ${theme.heroBadgeClass}`}>
                {theme.heroIcon}
                <span>{theme.heroBadge}</span>
              </div>

              <span className={`block text-[10px] font-bold uppercase tracking-[0.3em] ${
                isBestSeller ? 'text-[#D69151]' :
                isNewArrivals ? 'text-[#A8BC8F]' :
                'text-[#C2B280]'
              }`}>
                {theme.heroTag}
              </span>

              <h1 className="font-brand text-4xl md:text-5xl lg:text-6xl tracking-tight leading-[1.1] text-white">
                {theme.heroTitle}
              </h1>

              <p className="text-sm md:text-base leading-relaxed font-light max-w-lg text-[#EFE8E2]/80">
                {theme.heroSubtitle}
              </p>

              <div className={`flex flex-wrap items-center gap-4 pt-2 text-[10px] font-semibold uppercase tracking-wider ${
                isBestSeller ? 'text-[#D69151]' :
                isNewArrivals ? 'text-[#A8BC8F]' :
                'text-[#CEAA9D]'
              }`}>
                {isBestSeller && (
                  <>
                    <span className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5" /> Top Rated</span>
                    <span className="flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5" /> Trending Now</span>
                    <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Studio Verified</span>
                  </>
                )}
                {isNewArrivals && (
                  <>
                    <span className="flex items-center gap-1.5"><Flame className="w-3.5 h-3.5" /> 1280°C Fired</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> This Week</span>
                    <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5" /> First Batch</span>
                  </>
                )}
                {isExclusive && (
                  <>
                    <span className="flex items-center gap-1.5"><Gem className="w-3.5 h-3.5" /> Numbered Pieces</span>
                    <span className="flex items-center gap-1.5"><Crown className="w-3.5 h-3.5" /> Certificate of Authenticity</span>
                    <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Limited Run</span>
                  </>
                )}
              </div>
            </div>

            <img
              src={isExclusive ? '/logos/emblem-brass.png' : '/logos/emblem-light.png'}
              alt="Kuduchee Studio Seal"
              className="hidden md:block h-36 lg:h-40 w-auto object-contain opacity-85 shrink-0"
            />
          </div>

          <div className={`absolute bottom-0 left-0 right-0 h-14 pointer-events-none ${
            isExclusive ? 'bg-gradient-to-t from-[#2D2D2D] to-transparent' : 'bg-gradient-to-t from-[#FAF8F5] to-transparent'
          }`} />
        </div>
      ) : (
        <div className="bg-[#EFE8E2]/65 border-b border-[#E7DFD6]">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 lg:px-16 py-8 md:py-12 flex items-end justify-between gap-4">
            <div>
              <span className="text-label block mb-1">Explore Studio Ceramics</span>
              <h1 className="font-brand text-3xl md:text-4xl lg:text-5xl text-[#2D2D2D]">{theme.heroTitle}</h1>
              <p className="text-xs md:text-sm text-[#6B645C] mt-1.5 font-light max-w-xl">{theme.heroSubtitle}</p>
            </div>
            <img
              src="/logos/secondary-brass.png"
              alt="Kuduchee"
              className="hidden sm:block h-8 w-auto object-contain opacity-90 shrink-0"
            />
          </div>
        </div>
      )}

      <div className={`max-w-screen-xl mx-auto px-4 md:px-8 lg:px-16 py-6 md:py-10 space-y-6 md:space-y-8 ${
        isExclusive ? 'text-[#EFE8E2]' : ''
      }`}>
        {/* ─── FACETED CATEGORIES & SUB-CATEGORIES FILTER ─── */}
        <div className="space-y-3">
          <div className="-mx-4 px-4 md:mx-0 md:px-0 overflow-x-auto scrollbar-hide">
            <div className="flex items-center gap-2 md:flex-wrap pb-1 md:pb-0 min-w-max md:min-w-0">
              <button
                onClick={() => handleCategorySelect('')}
                className={`px-4 md:px-5 py-2 md:py-2.5 rounded-full text-[11px] md:text-xs font-bold uppercase tracking-wider transition-all border whitespace-nowrap cursor-pointer ${
                  !selectedCategorySlug ? theme.pillActive : theme.pillInactive
                }`}
              >
                All Items
              </button>

              {categories.map((cat) => {
                const isSelected = selectedCategorySlug === cat.slug;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.slug)}
                    className={`px-4 md:px-5 py-2 md:py-2.5 rounded-full text-[11px] md:text-xs font-bold uppercase tracking-wider transition-all border whitespace-nowrap cursor-pointer ${
                      isSelected ? theme.pillActive : theme.pillInactive
                    }`}
                  >
                    {cat.name} ({cat.product_count})
                  </button>
                );
              })}
            </div>
          </div>

          {selectedCategorySlug && (() => {
            const activeCatObj = categories.find((c) => c.slug === selectedCategorySlug);
            const activeSubs = activeCatObj?.sub_categories || [];
            if (activeSubs.length === 0) return null;

            return (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 pl-3 border-l-2 border-[#C2B280]">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#6B645C] shrink-0">Series:</span>
                <button
                  onClick={() => handleSubCategorySelect('')}
                  className={`px-3 py-1 rounded-full text-[10px] font-semibold transition-all border whitespace-nowrap cursor-pointer ${
                    !selectedSubCategorySlug
                      ? 'bg-[#2D2D2D] text-white border-[#2D2D2D]'
                      : 'bg-white text-[#6B645C] border-[#E7DFD6] hover:border-[#2D2D2D] hover:text-[#2D2D2D]'
                  }`}
                >
                  All {activeCatObj?.name}
                </button>
                {activeSubs.map((sub) => {
                  const isSubSelected = selectedSubCategorySlug === sub.slug;
                  return (
                    <button
                      key={sub.id}
                      onClick={() => handleSubCategorySelect(sub.slug)}
                      className={`px-3 py-1 rounded-full text-[10px] font-semibold transition-all border whitespace-nowrap cursor-pointer ${
                        isSubSelected
                          ? 'bg-[#C2B280] text-[#2D2D2D] font-bold border-[#C2B280] shadow-xs'
                          : 'bg-white text-[#6B645C] border-[#E7DFD6] hover:border-[#C2B280] hover:text-[#2D2D2D]'
                      }`}
                    >
                      {sub.name}
                    </button>
                  );
                })}
              </div>
            );
          })()}
        </div>

        {/* ─── TOOLBAR ─── */}
        <div className={`flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 md:p-4 rounded-2xl border shadow-sm ${theme.toolbarClass}`}>
          <div className="relative flex-1">
            <Search className={`w-4 h-4 absolute left-3.5 top-3 ${isExclusive ? 'text-[#C2B280]' : 'text-[#6B645C]'}`} />
            <input
              type="text"
              placeholder="Search porcelain, ceramic mugs, vases…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full border rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none transition-colors ${
                isExclusive
                  ? 'bg-[#2D2D2D] border-[#C2B280]/30 text-[#EFE8E2] placeholder-[#EFE8E2]/45 focus:border-[#C2B280]'
                  : 'bg-[#FAF8F5] border-[#E7DFD6] text-[#2D2D2D] placeholder-[#6B645C]/65 focus:bg-white focus:border-[#C2B280]'
              }`}
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 flex-1 sm:flex-none">
              <SlidersHorizontal className={`w-4 h-4 shrink-0 ${isExclusive ? 'text-[#C2B280]' : 'text-[#6B645C]'}`} />
              <select
                value={ordering}
                onChange={(e) => setOrdering(e.target.value)}
                className={`border rounded-xl px-3 py-2 text-xs focus:outline-none flex-1 sm:flex-none cursor-pointer ${
                  isExclusive
                    ? 'bg-[#2D2D2D] border-[#C2B280]/30 text-[#EFE8E2] focus:border-[#C2B280]'
                    : 'bg-[#FAF8F5] border-[#E7DFD6] text-[#2D2D2D] focus:bg-white focus:border-[#C2B280]'
                }`}
              >
                <option value="-created_at">Newest Arrivals</option>
                <option value="offer_price">Price: Low to High</option>
                <option value="-offer_price">Price: High to Low</option>
              </select>
            </div>

            <div className={`hidden sm:flex border rounded-xl p-1 ${
              isExclusive ? 'border-[#C2B280]/30 bg-[#2D2D2D]' : 'border-[#E7DFD6] bg-[#FAF8F5]'
            }`}>
              <button
                onClick={() => setViewMode('GRID')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'GRID'
                    ? (isExclusive ? 'bg-[#C2B280] text-[#2D2D2D]' : 'bg-[#2D2D2D] text-white')
                    : (isExclusive ? 'text-[#EFE8E2]/55' : 'text-[#6B645C]')
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('LIST')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'LIST'
                    ? (isExclusive ? 'bg-[#C2B280] text-[#2D2D2D]' : 'bg-[#2D2D2D] text-white')
                    : (isExclusive ? 'text-[#EFE8E2]/55' : 'text-[#6B645C]')
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ─── PRODUCTS ─── */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 lg:gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className={`rounded-2xl p-3 md:p-4 border ${
                isExclusive ? 'bg-[#363432] border-[#C2B280]/20' : 'bg-white border-[#EAE1D7]'
              }`}>
                <div className="aspect-square w-full rounded-xl skeleton-shimmer mb-4" />
                <div className="h-4 w-3/4 rounded skeleton-shimmer mb-2.5" />
                <div className="h-3.5 w-1/3 rounded skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className={`border border-dashed rounded-2xl p-16 text-center shadow-sm ${
            isExclusive ? 'bg-[#363432] border-[#C2B280]/30' : 'bg-white border-[#D8CEC4]'
          }`}>
            <Filter className={`w-10 h-10 mx-auto mb-3 ${isExclusive ? 'text-[#C2B280]/50' : 'text-[#6B645C]/40'}`} />
            <h3 className={`font-brand text-2xl mb-1 ${isExclusive ? 'text-[#EFE8E2]' : 'text-[#2D2D2D]'}`}>No Ceramics Found</h3>
            <p className={`text-[13px] font-light ${isExclusive ? 'text-[#EFE8E2]/65' : 'text-[#6B645C]'}`}>
              Try adjusting your category filter or search query.
            </p>
          </div>
        ) : (
          <div className={theme.gridBg}>
            <StaggerGrid immediate className={viewMode === 'GRID' ? 'grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 lg:gap-8' : 'space-y-6'}>
              {products.map((prod) => {
                const inWish = isInWishlist(prod.id);
                const isAdding = addingId === prod.id;

                if (viewMode === 'LIST') {
                  return (
                    <StaggerItem
                      key={prod.id}
                      className={`border rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6 transition-[border-color,box-shadow] ${
                        isExclusive
                          ? 'bg-[#363432] border-[#C2B280]/35 hover:border-[#C2B280]'
                          : 'card-luxury'
                      }`}
                    >
                      <div className={`w-36 h-36 rounded-xl overflow-hidden shrink-0 ${isExclusive ? 'bg-[#2D2D2D]' : 'bg-[#EFE8E2]'}`}>
                        <img
                          src={safeImageUrl(prod.primary_image_url)}
                          onError={handleImageError}
                          alt={prod.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className={`flex-1 space-y-2 text-center sm:text-left ${isExclusive ? 'text-[#EFE8E2]' : ''}`}>
                        <span className={`text-[10px] font-bold uppercase tracking-widest block ${isExclusive ? 'text-[#CEAA9D]' : 'text-[#9C8951]'}`}>
                          {prod.category_name}
                        </span>
                        <Link
                          to={`/product/${prod.slug}`}
                          className={`font-brand text-xl transition-colors block ${
                            isExclusive ? 'text-white hover:text-[#C2B280]' : 'text-[#2D2D2D] hover:text-[#9C8951]'
                          }`}
                        >
                          {prod.name}
                        </Link>
                        <p className={`text-xs font-light line-clamp-2 ${isExclusive ? 'text-[#EFE8E2]/70' : 'text-[#6B645C]'}`}>
                          {prod.description}
                        </p>
                        <div className="flex items-center justify-center sm:justify-start gap-3 pt-1">
                          <span className={`text-lg font-bold ${isExclusive ? 'text-white' : 'text-[#2D2D2D]'}`}>₹{prod.offer_price}</span>
                          {prod.mrp !== prod.offer_price && (
                            <span className={`text-xs line-through ${isExclusive ? 'text-[#EFE8E2]/45' : 'text-[#6B645C]/65'}`}>₹{prod.mrp}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex sm:flex-col gap-3 shrink-0">
                        <button
                          onClick={(e) => handleQuickAdd(e, prod.id)}
                          disabled={isAdding}
                          className={`text-xs flex items-center gap-2 py-3 px-6 rounded-xl font-bold uppercase tracking-wider transition-colors cursor-pointer ${theme.btnClass}`}
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>{isAdding ? 'Adding…' : 'Quick Add +'}</span>
                        </button>
                        <button
                          onClick={() => toggleWishlist(prod.id)}
                          className={`p-3 border rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                            inWish
                              ? 'border-[#C2B280] text-[#9C8951] bg-[#F5F0E3]'
                              : (isExclusive ? 'border-[#C2B280]/30 text-[#EFE8E2]/65 hover:text-[#C2B280]' : 'border-[#E7DFD6] text-[#6B645C] hover:border-[#C2B280] hover:text-[#9C8951]')
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${inWish ? 'fill-[#C2B280] text-[#C2B280]' : ''}`} />
                        </button>
                      </div>
                    </StaggerItem>
                  );
                }

                return (
                  <StaggerItem
                    key={prod.id}
                    className={`group border rounded-2xl overflow-hidden transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 flex flex-col justify-between ${theme.cardBorder} ${theme.cardHover} ${
                      isExclusive ? 'bg-[#363432]' : 'bg-white'
                    }`}
                  >
                    <div className="relative">
                      <div className={`relative aspect-[4/5] overflow-hidden rounded-t-2xl ${isExclusive ? 'bg-[#2D2D2D]' : 'bg-[#EFE8E2]/60'}`}>
                        {(prod.badge || isSpecialSection) && (
                          <span className={`absolute top-3 left-3 z-10 text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-sm ${theme.cardBadgeClass}`}>
                            {prod.badge || theme.cardBadge}
                          </span>
                        )}

                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleWishlist(prod.id);
                          }}
                          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-sm cursor-pointer ${
                            inWish
                              ? (isExclusive ? 'bg-[#C2B280]/25 text-[#C2B280]' : 'bg-white text-[#9C8951]')
                              : (isExclusive ? 'bg-[#2D2D2D]/75 hover:bg-[#2D2D2D] text-[#EFE8E2]/80 hover:text-[#C2B280]' : 'bg-white/90 hover:bg-white text-[#6B645C] hover:text-[#9C8951]')
                          }`}
                          title={inWish ? 'Remove from Wishlist' : 'Save to Wishlist'}
                        >
                          <Heart className={`w-3.5 h-3.5 ${inWish ? 'fill-[#C2B280] text-[#C2B280]' : ''}`} />
                        </button>

                        <button
                          onClick={(e) => handleQuickAdd(e, prod.id)}
                          disabled={isAdding}
                          className={`absolute bottom-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-[transform,background-color] duration-200 shadow-md hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer ${
                            isExclusive
                              ? 'bg-[#C2B280] hover:bg-[#D69151] text-[#2D2D2D] hover:text-white'
                              : 'bg-[#2D2D2D] hover:bg-[#C2B280] text-white hover:text-[#2D2D2D]'
                          }`}
                          title="Quick Add to Cart"
                        >
                          {isAdding ? (
                            <div className={`w-3.5 h-3.5 border-2 rounded-full animate-spin ${isExclusive ? 'border-[#2D2D2D] border-t-transparent' : 'border-white border-t-transparent'}`} />
                          ) : (
                            <ShoppingCart className="w-4 h-4" />
                          )}
                        </button>

                        <Link to={`/product/${prod.slug}`}>
                          <img
                            src={safeImageUrl(prod.primary_image_url)}
                            alt={prod.name}
                            onError={handleImageError}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                          />
                        </Link>
                      </div>

                      <div className="p-3.5 md:p-5 space-y-1.5">
                        <span className={`text-[9px] font-bold uppercase tracking-widest block ${isExclusive ? 'text-[#CEAA9D]' : 'text-[#9C8951]'}`}>
                          {prod.category_name}
                        </span>
                        <Link
                          to={`/product/${prod.slug}`}
                          className={`font-brand text-xs md:text-sm transition-colors line-clamp-1 block leading-tight font-medium ${
                            isExclusive ? 'text-white hover:text-[#C2B280]' : 'text-[#2D2D2D] hover:text-[#9C8951]'
                          }`}
                        >
                          {prod.name}
                        </Link>

                        <div className={`flex items-center gap-1 text-[9px] ${theme.accentColor}`}>
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-2.5 h-2.5 ${
                                i < Math.round(prod.avg_rating || 5)
                                  ? (isBestSeller ? 'fill-[#D69151] text-[#D69151]' : isNewArrivals ? 'fill-[#A8BC8F] text-[#A8BC8F]' : 'fill-[#C2B280] text-[#C2B280]')
                                  : (isExclusive ? 'text-[#EFE8E2]/25' : 'text-[#E7DFD6]')
                              }`}
                            />
                          ))}
                          <span className={`text-[9px] font-semibold ml-1 ${isExclusive ? 'text-[#EFE8E2]/60' : 'text-[#6B645C]'}`}>
                            {prod.reviews_count ? `(${prod.reviews_count})` : 'Studio Craft'}
                          </span>
                        </div>

                        <div className="flex items-baseline gap-1.5 pt-0.5">
                          <span className={`text-sm md:text-base font-extrabold ${isExclusive ? 'text-white' : 'text-[#2D2D2D]'}`}>
                            ₹{prod.offer_price}
                          </span>
                          {prod.mrp !== prod.offer_price && (
                            <span className={`text-[10px] md:text-xs line-through ${isExclusive ? 'text-[#EFE8E2]/45' : 'text-[#6B645C]/65'}`}>
                              ₹{prod.mrp}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>
        )}
      </div>
    </div>
  );
};

export default Shop;
