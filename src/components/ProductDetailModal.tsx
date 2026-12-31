import { useState } from 'react';
import {
  AlertCircle,
  Bell,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { CATEGORY_LABELS, TRANSLATIONS } from '../i18n';
import { buildWhatsAppUrl, formatMzn, getEffectivePrice } from '../services/storage';
import type { Language, Product } from '../types';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductDetailModalProps {
  product: Product;
  language: Language;
  isFavorite: boolean;
  hasStockAlert: boolean;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onToggleStockAlert: (productId: string) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onRequestSpecialOrder: (productName: string) => void;
}

export function ProductDetailModal({
  product,
  language,
  isFavorite,
  hasStockAlert,
  onClose,
  onToggleFavorite,
  onToggleStockAlert,
  onAddToCart,
  onRequestSpecialOrder,
}: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);
  const t = TRANSLATIONS[language];
  const effectivePrice = getEffectivePrice(product.priceMzn, product.promoPriceMzn);
  const hasPromo = effectivePrice < product.priceMzn;
  const outOfStock = product.stock <= 0;

  const waMessage = product.requiresPrescription
    ? `Olá Farmácia ECHPRO! Gostaria de enviar a minha receita médica para o medicamento: ${product.name} (${product.unitLabel}).`
    : `Olá Farmácia ECHPRO! Tenho dúvidas sobre o produto: ${product.name}.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102438]/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="bg-white rounded-xl border border-[#E2E8F0] w-full max-w-4xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 bg-white border-b border-[#E2E8F0]">
          <p className="text-xs text-[#516274] truncate">
            {CATEGORY_LABELS[language][product.category]} · {product.brand}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="w-9 h-9 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#516274] hover:text-[#102438] hover:bg-[#F7F9FB] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Left column: photo */}
          <div className="space-y-4">
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F7F9FB] border border-[#E2E8F0]">
              <ImageWithFallback
                src={product.image}
                alt={product.name}
                fallbackTitle={product.name}
              />
            </div>

            {product.requiresPrescription && (
              <div className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] p-4 flex items-start gap-3 text-sm text-[#92400E]">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#B45309]" />
                <div>
                  <p className="font-semibold">Receita médica obrigatória</p>
                  <p className="text-xs mt-1 leading-relaxed">
                    Pode adicionar ao carrinho e anexar foto ou PDF da receita no checkout, ou
                    enviar directamente por WhatsApp para validação farmacêutica.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right column: contiguous purchase & clinical info */}
          <div className="space-y-6">
            <div>
              <h2
                id="product-modal-title"
                className="font-display text-2xl sm:text-3xl font-bold text-[#102438] leading-tight"
              >
                {product.name}
              </h2>
              <p className="text-sm text-[#516274] mt-1">
                {product.unitLabel} · Princípio ativo: {product.activeIngredient}
              </p>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-mono text-2xl font-bold text-[#0A4D8C] tabular-nums">
                  {formatMzn(effectivePrice)}
                </span>
                {hasPromo && (
                  <span className="font-mono text-sm text-[#516274] line-through tabular-nums">
                    {formatMzn(product.priceMzn)}
                  </span>
                )}
              </div>

              <p
                className={`text-sm mt-2 font-medium tabular-nums ${
                  outOfStock
                    ? 'text-[#B91C1C]'
                    : product.stock <= 10
                      ? 'text-[#B45309]'
                      : 'text-[#1B7F5C]'
                }`}
              >
                {outOfStock
                  ? 'Temporariamente esgotado na Vila de Massinga'
                  : `Disponível em stock: ${product.stock} unidades`}
              </p>
            </div>

            {/* Purchase actions */}
            <div className="space-y-3 pb-5 border-b border-[#E2E8F0]">
              {!outOfStock ? (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F7F9FB]">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      aria-label="Diminuir quantidade"
                      className="w-10 h-10 flex items-center justify-center text-[#102438] hover:bg-white rounded-l-lg cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-mono text-sm font-semibold tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                      aria-label="Aumentar quantidade"
                      className="w-10 h-10 flex items-center justify-center text-[#102438] hover:bg-white rounded-r-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(product, qty);
                      onClose();
                    }}
                    className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {product.requiresPrescription ? 'Adicionar c/ receita' : t.catalog.addToCart}
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleStockAlert(product.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                      hasStockAlert
                        ? 'border-[#1B7F5C] bg-[#EBF6F1] text-[#1B7F5C]'
                        : 'border-[#0A4D8C] bg-[#EAF2FA] text-[#0A4D8C]'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                    {hasStockAlert ? 'Alerta de stock activo' : 'Avisar quando voltar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onRequestSpecialOrder(product.name);
                    }}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Pedir sob encomenda
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={buildWhatsAppUrl(waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#1B7F5C] text-[#1B7F5C] hover:bg-[#EBF6F1] text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  {product.requiresPrescription ? t.catalog.requestRx : 'Falar c/ farmacêutico'}
                </a>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(product.id)}
                  className={`inline-flex items-center gap-2 py-2.5 px-4 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                    isFavorite
                      ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                      : 'border-[#E2E8F0] text-[#516274] hover:text-[#102438]'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} />
                  {isFavorite ? 'Favorito' : 'Guardar'}
                </button>
              </div>
            </div>

            {/* Clinical details */}
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-[#102438]">Descrição</dt>
                <dd className="text-[#516274] mt-0.5 leading-relaxed">{product.description}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#102438]">Indicação</dt>
                <dd className="text-[#516274] mt-0.5 leading-relaxed">{product.indication}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#102438]">Posologia habitual</dt>
                <dd className="text-[#516274] mt-0.5 leading-relaxed">{product.posology}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#102438]">Contraindicações e precauções</dt>
                <dd className="text-[#516274] mt-0.5 leading-relaxed">
                  {product.contraindications}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#102438]">Sintomas associados</dt>
                <dd className="text-[#516274] mt-0.5">{product.symptoms.join(' · ')}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
