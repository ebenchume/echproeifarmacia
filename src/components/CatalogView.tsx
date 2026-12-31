import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORY_LABELS, TRANSLATIONS } from '../i18n';
import { formatMzn, getEffectivePrice } from '../services/storage';
import type { Language, Product, ProductCategory } from '../types';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  language: Language;
  products: Product[];
  favoriteIds: string[];
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onRequestSpecialOrder: (prefillName: string) => void;
}

const CATEGORIES: ProductCategory[] = [
  'medicamentos_otc',
  'medicamentos_receita',
  'higiene_cosmetica',
  'suplementos',
  'primeiros_socorros',
  'materno_infantil',
];

export function CatalogView({
  language,
  products,
  favoriteIds,
  onToggleFavorite,
  onAddToCart,
  onViewDetails,
  onRequestSpecialOrder,
}: CatalogViewProps) {
  const t = TRANSLATIONS[language];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ProductCategory>('all');
  const [rxFilter, setRxFilter] = useState<'all' | 'otc' | 'rx'>('all');
  const [symptom, setSymptom] = useState('all');
  const [brand, setBrand] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(1200);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'name'>('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const allSymptoms = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.symptoms.forEach((s) => set.add(s)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt'));
  }, [products]);

  const allBrands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.brand));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt'));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (rxFilter === 'otc' && p.requiresPrescription) return false;
      if (rxFilter === 'rx' && !p.requiresPrescription) return false;
      if (symptom !== 'all' && !p.symptoms.includes(symptom)) return false;
      if (brand !== 'all' && p.brand !== brand) return false;
      if (inStockOnly && p.stock <= 0) return false;
      const effectivePrice = getEffectivePrice(p.priceMzn, p.promoPriceMzn);
      if (effectivePrice > maxPrice) return false;
      if (q) {
        const haystack = [
          p.name,
          p.brand,
          p.activeIngredient,
          p.description,
          p.symptoms.join(' '),
          CATEGORY_LABELS[language][p.category],
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') {
        return (
          getEffectivePrice(a.priceMzn, a.promoPriceMzn) -
          getEffectivePrice(b.priceMzn, b.promoPriceMzn)
        );
      }
      if (sortBy === 'price_desc') {
        return (
          getEffectivePrice(b.priceMzn, b.promoPriceMzn) -
          getEffectivePrice(a.priceMzn, a.promoPriceMzn)
        );
      }
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name, 'pt');
      }
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [products, query, category, rxFilter, symptom, brand, inStockOnly, maxPrice, sortBy, language]);

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setRxFilter('all');
    setSymptom('all');
    setBrand('all');
    setInStockOnly(false);
    setMaxPrice(1200);
    setSortBy('featured');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#102438] tracking-tight">
          {t.catalog.title}
        </h1>
        <p className="text-sm sm:text-base text-[#516274]">{t.catalog.subtitle}</p>
      </div>

      {/* Smart search + sort + filter toggle */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#516274] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.catalog.searchPlaceholder}
              aria-label="Pesquisar medicamentos e produtos"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F7F9FB] focus:bg-white text-sm text-[#102438]"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label={t.catalog.sortLabel}
              className="px-3 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#102438]"
            >
              <option value="featured">{t.catalog.sortFeatured}</option>
              <option value="price_asc">{t.catalog.sortPriceAsc}</option>
              <option value="price_desc">{t.catalog.sortPriceDesc}</option>
              <option value="name">{t.catalog.sortName}</option>
            </select>

            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filtersOpen
                  ? 'border-[#0A4D8C] bg-[#EAF2FA] text-[#0A4D8C]'
                  : 'border-[#E2E8F0] text-[#102438] hover:bg-[#F7F9FB]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filtros
            </button>
          </div>
        </div>

        {/* Category segmented buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === 'all'
                ? 'bg-[#0A4D8C] text-white'
                : 'bg-[#F1F5F9] text-[#516274] hover:text-[#102438]'
            }`}
          >
            {t.catalog.allCategories}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[#0A4D8C] text-white'
                  : 'bg-[#F1F5F9] text-[#516274] hover:text-[#102438]'
              }`}
            >
              {CATEGORY_LABELS[language][cat]}
            </button>
          ))}
        </div>

        {/* Advanced filter controls */}
        {filtersOpen && (
          <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label htmlFor="flt-symptom" className="block text-xs font-medium text-[#516274] mb-1">
                {t.catalog.symptomFilter}
              </label>
              <select
                id="flt-symptom"
                value={symptom}
                onChange={(e) => setSymptom(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              >
                <option value="all">{t.catalog.allSymptoms}</option>
                {allSymptoms.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="flt-brand" className="block text-xs font-medium text-[#516274] mb-1">
                Marca
              </label>
              <select
                id="flt-brand"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              >
                <option value="all">Todas as marcas</option>
                {allBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="flt-rx" className="block text-xs font-medium text-[#516274] mb-1">
                Tipo de dispensa
              </label>
              <select
                id="flt-rx"
                value={rxFilter}
                onChange={(e) => setRxFilter(e.target.value as typeof rxFilter)}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
              >
                <option value="all">{t.catalog.allRx}</option>
                <option value="otc">{t.catalog.onlyOtc}</option>
                <option value="rx">{t.catalog.onlyRx}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#516274]">
                <label htmlFor="flt-price">{t.catalog.maxPrice}</label>
                <span className="font-mono tabular-nums font-medium text-[#102438]">
                  {formatMzn(maxPrice)}
                </span>
              </div>
              <input
                id="flt-price"
                type="range"
                min={100}
                max={1200}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#0A4D8C]"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-sm text-[#102438] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#0A4D8C]"
                />
                {t.catalog.onlyInStock}
              </label>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#516274] hover:text-[#102438] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Limpar filtros
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-[#516274]">
        <p className="tabular-nums">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
        </p>
      </div>

      {/* Grid or empty state */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-10 text-center space-y-4">
          <h2 className="font-display text-xl font-bold text-[#102438]">
            {t.catalog.emptyTitle}
          </h2>
          <p className="text-sm text-[#516274] max-w-md mx-auto leading-relaxed">
            {t.catalog.emptyBody}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={resetFilters}
              className="py-2.5 px-5 rounded-lg border border-[#E2E8F0] text-sm font-semibold text-[#102438] hover:bg-[#F7F9FB] cursor-pointer"
            >
              Ver todos os produtos
            </button>
            <button
              type="button"
              onClick={() => onRequestSpecialOrder(query.trim())}
              className="py-2.5 px-5 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold cursor-pointer"
            >
              {t.catalog.specialOrderCta}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              language={language}
              isFavorite={favoriteIds.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      )}
    </div>
  );
}
