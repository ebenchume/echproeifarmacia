import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileUp,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { DELIVERY_ZONES } from '../data/seed';
import { PAYMENT_LABELS, PHARMACY_INFO, TRANSLATIONS } from '../i18n';
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  formatMzn,
  getEffectivePrice,
} from '../services/storage';
import type {
  CartItem,
  DeliveryMode,
  Language,
  Order,
  PaymentMethod,
  Product,
  UserAccount,
} from '../types';
import { ImageWithFallback } from './ImageWithFallback';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  products: Product[];
  cart: CartItem[];
  currentUser: UserAccount | null;
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onGoToCatalog: () => void;
  onPlaceOrder: (payload: {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    deliveryMode: DeliveryMode;
    zoneId?: string;
    zoneName: string;
    deliveryFeeMzn: number;
    paymentMethod: PaymentMethod;
    paymentPhoneOrRef?: string;
    prescriptionFile?: { name: string; type: string; sizeKb: number };
    notes?: string;
  }) => Order;
}

type Step = 'cart' | 'checkout' | 'confirmed';

export function CartDrawer({
  isOpen,
  onClose,
  language,
  products,
  cart,
  currentUser,
  onUpdateQty,
  onRemoveItem,
  onGoToCatalog,
  onPlaceOrder,
}: CartDrawerProps) {
  const t = TRANSLATIONS[language];
  const [step, setStep] = useState<Step>('cart');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('delivery');
  const [zoneId, setZoneId] = useState<string>(DELIVERY_ZONES[0].id);
  const [customerName, setCustomerName] = useState(currentUser?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa');
  const [paymentPhoneOrRef, setPaymentPhoneOrRef] = useState('');
  const [notes, setNotes] = useState('');
  const [rxFile, setRxFile] = useState<{ name: string; type: string; sizeKb: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const lineItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { item, product, unitPrice: getEffectivePrice(product.priceMzn, product.promoPriceMzn) };
      })
      .filter(Boolean) as { item: CartItem; product: Product; unitPrice: number }[];
  }, [cart, products]);

  const subtotal = lineItems.reduce((sum, l) => sum + l.unitPrice * l.item.quantity, 0);
  const needsPrescription = lineItems.some((l) => l.product.requiresPrescription);
  const selectedZone = DELIVERY_ZONES.find((z) => z.id === zoneId) ?? DELIVERY_ZONES[0];
  const deliveryFee = deliveryMode === 'pickup' || lineItems.length === 0 ? 0 : selectedZone.feeMzn;
  const total = subtotal + deliveryFee;

  if (!isOpen) return null;

  const resetAndClose = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
      setRxFile(null);
      setNotes('');
    }
    setErrorMsg('');
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('O ficheiro da receita deve ter no máximo 5 MB.');
      return;
    }
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type)) {
      setErrorMsg('Formato não suportado. Envie uma foto (JPG/PNG) ou documento PDF.');
      return;
    }
    setErrorMsg('');
    setRxFile({
      name: file.name,
      type: file.type,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
    });
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('Por favor indique o seu nome e número de telefone (ex.: 84 xxx xxxx).');
      return;
    }
    if (deliveryMode === 'delivery' && !customerAddress.trim()) {
      setErrorMsg('Indique o bairro ou ponto de referência para a entrega em Massinga.');
      return;
    }
    if (needsPrescription && !rxFile) {
      setErrorMsg(
        'Um ou mais produtos exigem receita médica. Anexe a foto ou PDF da receita antes de confirmar.',
      );
      return;
    }
    if ((paymentMethod === 'mpesa' || paymentMethod === 'emola') && !paymentPhoneOrRef.trim()) {
      setErrorMsg('Indique o número M-Pesa ou e-Mola que efectuará o pagamento.');
      return;
    }

    setErrorMsg('');
    const created = onPlaceOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress:
        deliveryMode === 'pickup'
          ? 'Levantamento ao balcão – Vila de Massinga'
          : customerAddress.trim(),
      deliveryMode,
      zoneId: deliveryMode === 'delivery' ? selectedZone.id : undefined,
      zoneName: deliveryMode === 'pickup' ? 'Vila de Massinga (Sede)' : selectedZone.name,
      deliveryFeeMzn: deliveryFee,
      paymentMethod,
      paymentPhoneOrRef: paymentPhoneOrRef.trim() || undefined,
      prescriptionFile: rxFile ?? undefined,
      notes: notes.trim() || undefined,
    });
    setConfirmedOrder(created);
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#102438]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
    >
      <div className="bg-white w-full max-w-lg h-full flex flex-col border-l border-[#E2E8F0]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
          <h2 className="font-display text-lg font-bold text-[#102438]">
            {step === 'cart'
              ? `${t.cart.title} (${lineItems.reduce((a, b) => a + b.item.quantity, 0)})`
              : step === 'checkout'
                ? 'Finalizar Encomenda'
                : t.cart.orderConfirmed}
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Fechar carrinho"
            className="w-9 h-9 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#516274] hover:text-[#102438] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {step === 'cart' && (
            <>
              {lineItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <ShoppingBag className="w-10 h-10 text-[#94A3B8]" strokeWidth={1.5} />
                  <p className="text-sm text-[#516274]">{t.cart.empty}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToCatalog();
                    }}
                    className="py-2.5 px-5 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold cursor-pointer"
                  >
                    {t.cart.browseCatalog}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {lineItems.map(({ item, product, unitPrice }) => (
                    <div
                      key={product.id}
                      className="flex gap-4 pb-4 border-b border-[#E2E8F0]"
                    >
                      <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F7F9FB] border border-[#E2E8F0] shrink-0">
                        <ImageWithFallback
                          src={product.image}
                          alt={product.name}
                          fallbackTitle={product.name}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-[#102438] truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#516274]">
                              {formatMzn(unitPrice)}
                              {product.requiresPrescription ? ' · Receita necessária' : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id)}
                            aria-label={`Remover ${product.name}`}
                            className="text-[#516274] hover:text-[#B91C1C] p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-[#E2E8F0]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, item.quantity - 1)}
                              aria-label="Diminuir"
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#F7F9FB] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(product.id, Math.min(product.stock, item.quantity + 1))
                              }
                              aria-label="Aumentar"
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#F7F9FB] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="font-mono text-sm font-semibold text-[#102438] tabular-nums">
                            {formatMzn(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Quick delivery mode selector */}
                  <div className="pt-2 space-y-2">
                    <p className="text-xs font-semibold text-[#102438]">Modalidade</p>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F1F5F9]">
                      <button
                        type="button"
                        onClick={() => setDeliveryMode('delivery')}
                        className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          deliveryMode === 'delivery'
                            ? 'bg-white text-[#0A4D8C] shadow-xs'
                            : 'text-[#516274]'
                        }`}
                      >
                        {t.cart.delivery}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryMode('pickup')}
                        className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          deliveryMode === 'pickup'
                            ? 'bg-white text-[#0A4D8C] shadow-xs'
                            : 'text-[#516274]'
                        }`}
                      >
                        {t.cart.pickup}
                      </button>
                    </div>
                    {deliveryMode === 'delivery' && (
                      <div className="pt-1">
                        <label
                          htmlFor="cart-zone"
                          className="block text-xs text-[#516274] mb-1"
                        >
                          Zona de entrega em Massinga
                        </label>
                        <select
                          id="cart-zone"
                          value={zoneId}
                          onChange={(e) => setZoneId(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#102438]"
                        >
                          {DELIVERY_ZONES.map((z) => (
                            <option key={z.id} value={z.id}>
                              {z.name} — {formatMzn(z.feeMzn)} ({z.eta})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="echpro-checkout-form" onSubmit={handleSubmitOrder} className="space-y-5">
              {errorMsg && (
                <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B]">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#102438]">Dados do cliente</p>
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label htmlFor="chk-name" className="block text-xs text-[#516274] mb-1">
                      Nome completo *
                    </label>
                    <input
                      id="chk-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ex.: Amélia Chissano"
                      className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-phone" className="block text-xs text-[#516274] mb-1">
                      Telefone / WhatsApp *
                    </label>
                    <input
                      id="chk-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Ex.: 84 123 4567"
                      className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {deliveryMode === 'delivery' && (
                <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
                  <p className="text-sm font-semibold text-[#102438]">Entrega em Massinga</p>
                  <div>
                    <label htmlFor="chk-zone" className="block text-xs text-[#516274] mb-1">
                      Zona ({selectedZone.eta})
                    </label>
                    <select
                      id="chk-zone"
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm"
                    >
                      {DELIVERY_ZONES.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.name} — {formatMzn(z.feeMzn)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="chk-addr" className="block text-xs text-[#516274] mb-1">
                      Endereço / ponto de referência *
                    </label>
                    <input
                      id="chk-addr"
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Ex.: Próximo à Escola Primária, casa portão verde"
                      className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm"
                    />
                  </div>
                </div>
              )}

              {/* Prescription upload */}
              <div className="space-y-2 pt-4 border-t border-[#E2E8F0]">
                <p className="text-sm font-semibold text-[#102438]">
                  Receita médica {needsPrescription ? '(obrigatória)' : '(opcional)'}
                </p>
                <label className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F7F9FB] hover:bg-[#EAF2FA]/50 cursor-pointer text-center transition-colors">
                  <FileUp className="w-5 h-5 text-[#0A4D8C]" />
                  <span className="text-xs font-medium text-[#102438]">
                    {rxFile
                      ? `${rxFile.name} (${rxFile.sizeKb} KB)`
                      : 'Anexar foto (JPG/PNG) ou PDF da receita (máx. 5 MB)'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>

              {/* Payment method */}
              <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
                <p className="text-sm font-semibold text-[#102438]">Método de pagamento</p>
                <div className="grid grid-cols-1 gap-2">
                  {(['mpesa', 'emola', 'transferencia', 'entrega'] as PaymentMethod[]).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`text-left px-3.5 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                          paymentMethod === method
                            ? 'border-[#0A4D8C] bg-[#EAF2FA] text-[#0A4D8C]'
                            : 'border-[#E2E8F0] text-[#102438] hover:bg-[#F7F9FB]'
                        }`}
                      >
                        {PAYMENT_LABELS[method]}
                      </button>
                    ),
                  )}
                </div>

                {(paymentMethod === 'mpesa' || paymentMethod === 'emola') && (
                  <div className="rounded-lg bg-[#F7F9FB] border border-[#E2E8F0] p-3.5 space-y-2 text-xs text-[#516274]">
                    <p>
                      Número oficial:{' '}
                      <strong className="text-[#102438] tabular-nums">
                        {paymentMethod === 'mpesa'
                          ? PHARMACY_INFO.bankDetails.mpesa
                          : PHARMACY_INFO.bankDetails.emola}
                      </strong>
                    </p>
                    <input
                      type="tel"
                      value={paymentPhoneOrRef}
                      onChange={(e) => setPaymentPhoneOrRef(e.target.value)}
                      placeholder={
                        paymentMethod === 'mpesa'
                          ? 'Seu número M-Pesa (84/85)'
                          : 'Seu número e-Mola (86/87)'
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#102438] tabular-nums"
                    />
                  </div>
                )}

                {paymentMethod === 'transferencia' && (
                  <div className="rounded-lg bg-[#F7F9FB] border border-[#E2E8F0] p-3.5 space-y-2 text-xs text-[#516274]">
                    <p>
                      <strong className="text-[#102438]">{PHARMACY_INFO.bankDetails.bank}</strong> ·{' '}
                      {PHARMACY_INFO.bankDetails.holder}
                    </p>
                    <p className="font-mono text-[#102438] tabular-nums">
                      NIB: {PHARMACY_INFO.bankDetails.nib}
                    </p>
                    <input
                      type="text"
                      value={paymentPhoneOrRef}
                      onChange={(e) => setPaymentPhoneOrRef(e.target.value)}
                      placeholder="Referência do comprovativo (opcional)"
                      className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm text-[#102438]"
                    />
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="chk-notes" className="block text-xs text-[#516274] mb-1">
                  Observações adicionais (opcional)
                </label>
                <textarea
                  id="chk-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex.: preferência de horário, alergia conhecida..."
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
            </form>
          )}

          {step === 'confirmed' && confirmedOrder && (
            <div className="py-6 space-y-5">
              <div className="flex flex-col items-center text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-[#1B7F5C]" />
                <h3 className="font-display text-xl font-bold text-[#102438]">
                  Encomenda {confirmedOrder.code} registada
                </h3>
                <p className="text-sm text-[#516274] max-w-sm leading-relaxed">
                  A nossa equipa na Vila de Massinga recebeu o seu pedido e prepara a confirmação
                  de disponibilidade e pagamento.
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F7F9FB] p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#516274]">Cliente</span>
                  <span className="font-medium text-[#102438]">{confirmedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#516274]">Modalidade</span>
                  <span className="font-medium text-[#102438]">{confirmedOrder.zoneName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#516274]">Pagamento</span>
                  <span className="font-medium text-[#102438]">
                    {PAYMENT_LABELS[confirmedOrder.paymentMethod]}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                  <span className="font-semibold text-[#102438]">Total</span>
                  <span className="font-mono font-bold text-[#0A4D8C] tabular-nums">
                    {formatMzn(confirmedOrder.totalMzn)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#516274] text-center">{t.cart.sendSmsNote}</p>

              <a
                href={buildWhatsAppUrl(buildOrderWhatsAppMessage(confirmedOrder))}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#1B7F5C] hover:bg-[#15694B] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                {t.cart.sendWhatsApp}
              </a>

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-2.5 px-4 rounded-lg border border-[#E2E8F0] text-sm font-semibold text-[#102438] hover:bg-[#F7F9FB] cursor-pointer"
              >
                Concluir e voltar
              </button>
            </div>
          )}
        </div>

        {/* Footer totals */}
        {step !== 'confirmed' && lineItems.length > 0 && (
          <div className="border-t border-[#E2E8F0] bg-[#F7F9FB] px-5 py-4 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#516274]">
                <span>{t.cart.subtotal}</span>
                <span className="font-mono tabular-nums">{formatMzn(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#516274]">
                <span>{t.cart.deliveryFee}</span>
                <span className="font-mono tabular-nums">
                  {deliveryFee === 0 ? t.cart.free : formatMzn(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#102438] pt-1.5 border-t border-[#E2E8F0]">
                <span>{t.cart.total}</span>
                <span className="font-mono text-base text-[#0A4D8C] tabular-nums">
                  {formatMzn(total)}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => {
                  if (currentUser) {
                    setCustomerName((prev) => prev || currentUser.name);
                    setCustomerPhone((prev) => prev || currentUser.phone);
                  }
                  setStep('checkout');
                }}
                className="w-full py-3 px-4 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.cart.continueCheckout}
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="py-3 px-4 rounded-lg border border-[#E2E8F0] bg-white text-sm font-semibold text-[#102438] cursor-pointer"
                >
                  {t.cart.backToCart}
                </button>
                <button
                  type="submit"
                  form="echpro-checkout-form"
                  className="flex-1 py-3 px-4 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {t.cart.placeOrder}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
