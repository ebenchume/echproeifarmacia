import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { DELIVERY_ZONES, IMG_COMMUNITY, IMG_HERO } from '../data/seed';
import { PHARMACY_INFO, TRANSLATIONS } from '../i18n';
import { buildWhatsAppUrl, formatMzn } from '../services/storage';
import type { Language, PageView, Product } from '../types';
import { ImageWithFallback } from './ImageWithFallback';
import { MassingaMap } from './MassingaMap';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  language: Language;
  products: Product[];
  favoriteIds: string[];
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onNavigate: (view: PageView) => void;
}

export function HomeView({
  language,
  products,
  favoriteIds,
  onToggleFavorite,
  onAddToCart,
  onViewDetails,
  onNavigate,
}: HomeViewProps) {
  const t = TRANSLATIONS[language];
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const displayProducts =
    featuredProducts.length >= 3 ? featuredProducts : products.slice(0, 6);

  const waUrl = buildWhatsAppUrl(
    'Olá Farmácia ECHPRO! Gostaria de encomendar medicamentos em Massinga.',
  );

  return (
    <div className="space-y-20">
      {/* Section 1: Hero split + 4-column summary strip */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6 py-2 lg:py-8">
            <p className="text-xs font-semibold text-[#1B7F5C] tracking-[0.02em]">
              {t.hero.kicker}
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4.2vw,3.5rem)] font-bold text-[#102438] leading-[1.08] tracking-tight text-balance">
              {t.hero.title}
            </h1>
            <p className="text-base text-[#516274] leading-relaxed max-w-[54ch]">
              {t.hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center gap-2 py-3 px-6 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.hero.primaryCta}
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 py-3 px-5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#EBF6F1] hover:border-[#1B7F5C] text-[#102438] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-[#1B7F5C]" />
                {t.hero.secondaryCta}
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] bg-white h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[420px]">
              <ImageWithFallback
                src={IMG_HERO}
                alt="Interior moderno e acolhedor da Farmácia ECHPRO na Vila de Massinga"
                fallbackTitle="Farmácia ECHPRO · Vila de Massinga"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column info strip */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 bg-white rounded-xl border border-[#E2E8F0] divide-y lg:divide-y-0 lg:divide-x divide-[#E2E8F0]">
          <div className="p-5 sm:p-6">
            <p className="text-xs text-[#516274]">{t.hero.stat1Label}</p>
            <p className="font-display text-lg font-bold text-[#102438] mt-1 tabular-nums">
              {t.hero.stat1Value}
            </p>
          </div>
          <div className="p-5 sm:p-6 border-l border-[#E2E8F0] lg:border-l-0">
            <p className="text-xs text-[#516274]">{t.hero.stat2Label}</p>
            <p className="font-display text-lg font-bold text-[#102438] mt-1 tabular-nums">
              {t.hero.stat2Value}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs text-[#516274]">{t.hero.stat3Label}</p>
            <p className="font-display text-lg font-bold text-[#0A4D8C] mt-1">
              {t.hero.stat3Value}
            </p>
          </div>
          <div className="p-5 sm:p-6 border-l border-[#E2E8F0] lg:border-l-0">
            <p className="text-xs text-[#516274]">{t.hero.stat4Label}</p>
            <p className="font-display text-lg font-bold text-[#1B7F5C] mt-1 tabular-nums">
              {products.filter((p) => p.stock > 0).length} em stock
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Products & Promotions */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102438] tracking-tight text-balance">
              {t.sections.featuredTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#516274] leading-relaxed">
              {t.sections.featuredSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A4D8C] hover:text-[#083D6F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.sections.viewAll}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProducts.map((product) => (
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
      </section>

      {/* Section 3: Community Care & Pharmacy Services */}
      <section className="bg-white border-y border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] h-full min-h-[260px]">
              <ImageWithFallback
                src={IMG_COMMUNITY}
                alt="Equipa farmacêutica a preparar encomenda com cuidado na Farmácia ECHPRO"
                fallbackTitle="Apoio Farmacêutico em Massinga"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102438] tracking-tight text-balance">
                {t.sections.careTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#516274] leading-relaxed">
                {t.sections.careSubtitle}
              </p>
            </div>

            <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] text-sm">
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <span className="font-semibold text-[#102438]">
                  Consulta rápida de disponibilidade
                </span>
                <span className="text-xs text-[#1B7F5C] shrink-0">Tempo real</span>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <span className="font-semibold text-[#102438]">
                  Encomendas de medicamentos especiais
                </span>
                <span className="text-xs text-[#516274] shrink-0">Sob pedido</span>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <span className="font-semibold text-[#102438]">
                  Tensão arterial, glicemia e vacinação
                </span>
                <span className="text-xs text-[#516274] shrink-0">No balcão</span>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="inline-flex items-center gap-2 py-2.5 px-5 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.sections.careCta}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Massinga Location, Interactive Map & Delivery Zones */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-2 max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102438] tracking-tight text-balance">
            {t.sections.mapTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#516274] leading-relaxed">
            {t.sections.mapSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <MassingaMap heightClass="h-[380px]" />
          </div>

          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-5 sm:p-6 space-y-5">
            <div>
              <h3 className="font-display text-lg font-bold text-[#102438]">
                {t.sections.deliveryZonesTitle}
              </h3>
              <p className="text-xs text-[#516274] mt-1">
                {PHARMACY_INFO.hoursWeekday} · {PHARMACY_INFO.hoursSunday}
              </p>
            </div>

            <div className="divide-y divide-[#E2E8F0] text-sm">
              {DELIVERY_ZONES.map((zone) => (
                <div key={zone.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-[#102438] truncate">{zone.name}</p>
                    <p className="text-xs text-[#516274]">{zone.eta}</p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#0A4D8C] tabular-nums whitespace-nowrap shrink-0">
                    {formatMzn(zone.feeMzn)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={`tel:${PHARMACY_INFO.phoneRaw}`}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#E2E8F0] text-sm font-semibold text-[#102438] hover:bg-[#F7F9FB] tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#0A4D8C]" />
                Ligar agora
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#1B7F5C] hover:bg-[#15694B] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
