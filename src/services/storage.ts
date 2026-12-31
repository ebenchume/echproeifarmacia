import { createInitialState, hashPin } from '../data/seed';
import { PHARMACY_INFO } from '../i18n';
import type { Order, PharmacyState } from '../types';

const STORAGE_KEY = 'farmacia_echpro_state_v1';

export function loadPharmacyState(): PharmacyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }
    const parsed = JSON.parse(raw) as Partial<PharmacyState>;
    if (!parsed.products || !Array.isArray(parsed.products) || !parsed.users) {
      return createInitialState();
    }
    const migratedUsers = parsed.users.map((u) => {
      if (u.id === 'user-admin-1' && u.email !== 'ebenchume@sapo.mz') {
        return {
          ...u,
          email: 'ebenchume@sapo.mz',
          pinHash: hashPin('Parcela@1478'),
          role: 'administrador' as const,
        };
      }
      return u;
    });
    return {
      ...createInitialState(),
      ...parsed,
      users: migratedUsers,
    };
  } catch {
    return createInitialState();
  }
}

export function savePharmacyState(state: PharmacyState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota full or disabled in private browsing
  }
}

export function formatMzn(value: number): string {
  return `${Math.round(value).toLocaleString('pt-PT')} MZN`;
}

export function getEffectivePrice(priceMzn: number, promoPriceMzn?: number): number {
  return typeof promoPriceMzn === 'number' && promoPriceMzn > 0 && promoPriceMzn < priceMzn
    ? promoPriceMzn
    : priceMzn;
}

export function buildWhatsAppUrl(message: string, phone: string = PHARMACY_INFO.whatsappNumber): string {
  const digits = phone.replace(/\D/g, '');
  const mzPhone = digits.startsWith('258') ? digits : `258${digits}`;
  return `https://wa.me/${mzPhone}?text=${encodeURIComponent(message)}`;
}

export function buildOrderWhatsAppMessage(order: Order): string {
  const itemsText = order.items
    .map(
      (item) =>
        `• ${item.quantity}x ${item.name} (${formatMzn(item.unitPriceMzn * item.quantity)})`,
    )
    .join('\n');

  return [
    `Olá Farmácia ECHPRO! Gostaria de confirmar a minha encomenda:`,
    `Código: ${order.code}`,
    `Cliente: ${order.customerName}`,
    `Contacto: ${order.customerPhone}`,
    `Modalidade: ${order.deliveryMode === 'pickup' ? 'Levantar na farmácia' : `Entrega – ${order.zoneName}`}`,
    order.deliveryMode === 'delivery' ? `Endereço: ${order.customerAddress}` : '',
    `Pagamento: ${order.paymentMethod.toUpperCase()}${order.paymentPhoneOrRef ? ` (${order.paymentPhoneOrRef})` : ''}`,
    order.prescriptionFileName ? `Receita anexada: ${order.prescriptionFileName}` : '',
    ``,
    `Itens:`,
    itemsText,
    ``,
    `Total: ${formatMzn(order.totalMzn)}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatDatePt(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-MZ', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
