import { Heart, Plus } from 'lucide-react';
import { CATEGORY_LABELS, TRANSLATIONS } from '../i18n';
import { formatMzn, getEffectivePrice } from '../services/storage';
import type { Language, Product } from '../types';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductCardProps {
  product: Product;
  language: Language;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
}

export function ProductCard({
  product,
  language,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onViewDetails,
}: ProductCardProps) {
  const t = TRANSLATIONS[language];
  const effectivePrice = getEffectivePrice(product.priceMzn, product.promoPriceMzn);
  const hasPromo = effectivePrice < product.priceMzn;
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 10;

  return (
    <article className="group flex flex-col h-full bg-white rounded-xl border border-[#E2E8F0] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] bg-[#F7F9FB] overflow-hidden">
        <button
          type="button"
          onClick={() => onViewDetails(product)}
          className="w-full h-full block text-left cursor-pointer"
          aria-label={`Ver detalhes de ${product.name}`}
        >
          <ImageWithFallback
            src={product.image}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>
        <button
          type="button"
          onClick={() => onToggleFavorite(product.id)}
          aria-label={isFavorite ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-lg flex items-center justify-center bg-white/95 border border-[#E2E8F0] transition-colors cursor-pointer ${
            isFavorite ? 'text-[#B91C1C]' : 'text-[#516274] hover:text-[#102438]'
          }`}
        >
          <Heart className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-col flex-1 p-4 sm:p-5 gap-3">
        <div className="space-y-1">
          <p className="text-xs text-[#516274] truncate">
            {CATEGORY_LABELS[language][product.category]}
            <span aria-hidden="true"> · </span>
            <span
              className={
                product.requiresPrescription ? 'text-[#B45309] font-medium' : 'text-[#1B7F5C]'
              }
            >
              {product.requiresPrescription ? t.catalog.rxRequired : t.catalog.otcLabel}
            </span>
          </p>
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="text-left block w-full cursor-pointer"
          >
            <h3 className="font-display text-base font-semibold text-[#102438] leading-snug line-clamp-2 group-hover:text-[#0A4D8C] transition-colors">
              {product.name}
            </h3>
          </button>
          <p className="text-xs text-[#516274] truncate">{product.unitLabel}</p>
        </div>

        <div className="mt-auto pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-sm font-semibold text-[#102438] tabular-nums whitespace-nowrap">
                {formatMzn(effectivePrice)}
              </span>
              {hasPromo && (
                <span className="font-mono text-xs text-[#516274] line-through tabular-nums whitespace-nowrap">
                  {formatMzn(product.priceMzn)}
                </span>
              )}
            </div>
            <p
              className={`text-xs mt-0.5 tabular-nums ${
                outOfStock
                  ? 'text-[#B91C1C]'
                  : lowStock
                    ? 'text-[#B45309]'
                    : 'text-[#1B7F5C]'
              }`}
            >
              {outOfStock
                ? t.catalog.outOfStock
                : lowStock
                  ? `${t.catalog.lowStock} (${product.stock})`
                  : `${t.catalog.inStock} (${product.stock})`}
            </p>
          </div>

          {outOfStock ? (
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className="px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0A4D8C] hover:bg-[#EAF2FA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.catalog.details}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              {t.catalog.addToCart}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
