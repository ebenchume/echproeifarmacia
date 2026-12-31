import { useState } from 'react';
import { Bell, FileText, Heart, LogOut, Package, ShoppingBag } from 'lucide-react';
import { DELIVERY_ZONES, hashPin } from '../data/seed';
import { ORDER_STATUS_LABELS, PAYMENT_LABELS, TRANSLATIONS } from '../i18n';
import { formatDatePt, formatMzn, getEffectivePrice } from '../services/storage';
import type {
  AppNotification,
  Language,
  Order,
  PrescriptionAttachment,
  Product,
  UserAccount,
} from '../types';

interface AccountViewProps {
  language: Language;
  currentUser: UserAccount | null;
  users: UserAccount[];
  orders: Order[];
  prescriptions: PrescriptionAttachment[];
  products: Product[];
  notifications: AppNotification[];
  onLogin: (userId: string) => void;
  onLogout: () => void;
  onRegister: (payload: {
    name: string;
    phone: string;
    email: string;
    pin: string;
    neighborhood: string;
  }) => { ok: boolean; error?: string };
  onAddToCart: (product: Product) => void;
  onToggleFavorite: (productId: string) => void;
  onMarkNotificationRead: (id: string) => void;
  onViewProduct: (product: Product) => void;
}

type AccountTab = 'orders' | 'prescriptions' | 'favorites' | 'notifications';

const STATUS_ORDER = ['recebida', 'em_preparacao', 'pronta', 'entregue'] as const;

export function AccountView({
  language,
  currentUser,
  users,
  orders,
  prescriptions,
  products,
  notifications,
  onLogin,
  onLogout,
  onRegister,
  onAddToCart,
  onToggleFavorite,
  onMarkNotificationRead,
  onViewProduct,
}: AccountViewProps) {
  const t = TRANSLATIONS[language];
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [tab, setTab] = useState<AccountTab>('orders');

  // Login form
  const [identifier, setIdentifier] = useState('');
  const [pin, setPin] = useState('');
  const [authError, setAuthError] = useState('');

  // Register form
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPin, setRegPin] = useState('');
  const [regNeighborhood, setRegNeighborhood] = useState(DELIVERY_ZONES[0].name);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idClean = identifier.trim().toLowerCase().replace(/\s+/g, '');
    const pinClean = pin.trim();
    const matched = users.find((u) => {
      const phoneClean = u.phone.replace(/\D/g, '');
      const inputDigits = idClean.replace(/\D/g, '');
      const phoneMatches =
        inputDigits.length >= 7 &&
        (phoneClean === inputDigits ||
          phoneClean.endsWith(inputDigits) ||
          inputDigits.endsWith(phoneClean));
      return (
        (u.email.toLowerCase() === idClean || phoneMatches) &&
        u.pinHash === hashPin(pinClean)
      );
    });

    if (!matched) {
      setAuthError('Dados inválidos. Verifique o telefone/email e o PIN de acesso.');
      return;
    }
    setAuthError('');
    onLogin(matched.id);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regPhone.trim() || regPin.trim().length < 4) {
      setAuthError('Preencha nome, telefone e um PIN com pelo menos 4 dígitos.');
      return;
    }
    const result = onRegister({
      name: regName.trim(),
      phone: regPhone.trim(),
      email: regEmail.trim(),
      pin: regPin.trim(),
      neighborhood: regNeighborhood,
    });
    if (!result.ok) {
      setAuthError(result.error ?? 'Não foi possível criar a conta.');
      return;
    }
    setAuthError('');
  };

  if (!currentUser) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 pt-12 space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="font-display text-3xl font-bold text-[#102438] tracking-tight">
            {t.account.title}
          </h1>
          <p className="text-sm text-[#516274]">{t.account.subtitle}</p>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F1F5F9]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
              className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                authMode === 'login'
                  ? 'bg-white text-[#0A4D8C] shadow-xs'
                  : 'text-[#516274]'
              }`}
            >
              {t.account.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
              }}
              className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                authMode === 'register'
                  ? 'bg-white text-[#0A4D8C] shadow-xs'
                  : 'text-[#516274]'
              }`}
            >
              {t.account.registerTab}
            </button>
          </div>

          {authError && (
            <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B]">
              {authError}
            </div>
          )}

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="acc-id" className="block text-xs font-medium text-[#516274] mb-1">
                  Telefone ou Email
                </label>
                <input
                  id="acc-id"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Ex.: 841234567 ou amelia@exemplo.co.mz"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
              <div>
                <label htmlFor="acc-pin" className="block text-xs font-medium text-[#516274] mb-1">
                  PIN de acesso
                </label>
                <input
                  id="acc-pin"
                  type="password"
                  required
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.account.loginTab}
              </button>

              <div className="pt-3 border-t border-[#E2E8F0] text-xs text-[#516274] space-y-1.5">
                <p>Conta de cliente de demonstração:</p>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono tabular-nums text-[#102438]">
                    841234567 · PIN 1234
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('841234567');
                      setPin('1234');
                      setAuthError('');
                    }}
                    className="font-semibold text-[#0A4D8C] hover:underline cursor-pointer"
                  >
                    Preencher
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-medium text-[#516274] mb-1">
                  Nome completo *
                </label>
                <input
                  id="reg-name"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-medium text-[#516274] mb-1">
                    Telefone *
                  </label>
                  <input
                    id="reg-phone"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="84 xxx xxxx"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="reg-pin" className="block text-xs font-medium text-[#516274] mb-1">
                    PIN (mín. 4 dígitos) *
                  </label>
                  <input
                    id="reg-pin"
                    type="password"
                    required
                    minLength={4}
                    value={regPin}
                    onChange={(e) => setRegPin(e.target.value)}
                    placeholder="••••"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reg-email" className="block text-xs font-medium text-[#516274] mb-1">
                  Email (opcional)
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="nome@exemplo.co.mz"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm"
                />
              </div>
              <div>
                <label htmlFor="reg-hood" className="block text-xs font-medium text-[#516274] mb-1">
                  Bairro em Massinga
                </label>
                <select
                  id="reg-hood"
                  value={regNeighborhood}
                  onChange={(e) => setRegNeighborhood(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] bg-white text-sm"
                >
                  {DELIVERY_ZONES.map((z) => (
                    <option key={z.id} value={z.name}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.account.registerTab}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const userOrders = orders.filter(
    (o) =>
      o.userId === currentUser.id ||
      o.customerPhone.replace(/\D/g, '').endsWith(currentUser.phone.replace(/\D/g, '').slice(-8)),
  );
  const userRx = prescriptions.filter(
    (rx) =>
      rx.userId === currentUser.id ||
      rx.patientPhone.replace(/\D/g, '').endsWith(currentUser.phone.replace(/\D/g, '').slice(-8)),
  );
  const favoriteProducts = products.filter((p) => currentUser.favoriteProductIds.includes(p.id));
  const userNotifications = notifications.filter(
    (n) => !n.userId || n.userId === currentUser.id,
  );
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#102438] tracking-tight">
            Olá, {currentUser.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-[#516274] mt-1">
            {currentUser.phone} · {currentUser.neighborhood}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 py-2 px-4 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F7F9FB] text-sm font-semibold text-[#102438] w-fit cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          {t.account.logout}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF2F6] overflow-x-auto w-fit max-w-full">
        {[
          { id: 'orders' as const, label: `${t.account.ordersTab} (${userOrders.length})`, icon: Package },
          { id: 'prescriptions' as const, label: `${t.account.prescriptionsTab} (${userRx.length})`, icon: FileText },
          { id: 'favorites' as const, label: `${t.account.favoritesTab} (${favoriteProducts.length})`, icon: Heart },
          { id: 'notifications' as const, label: `${t.account.notificationsTab}${unreadCount ? ` (${unreadCount})` : ''}`, icon: Bell },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'bg-white text-[#0A4D8C] shadow-xs' : 'text-[#516274] hover:text-[#102438]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'orders' && (
        <div className="space-y-4">
          {userOrders.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 text-center text-sm text-[#516274]">
              Ainda não tem encomendas registadas nesta conta.
            </div>
          ) : (
            userOrders.map((order) => {
              const stepIdx = STATUS_ORDER.indexOf(
                order.status as (typeof STATUS_ORDER)[number],
              );
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-xl border border-[#E2E8F0] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-[#0A4D8C] tabular-nums">
                        {order.code}
                      </p>
                      <p className="text-xs text-[#516274]">
                        {formatDatePt(order.createdAt)} · {order.zoneName} ·{' '}
                        {PAYMENT_LABELS[order.paymentMethod]}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-base font-bold text-[#102438] tabular-nums">
                        {formatMzn(order.totalMzn)}
                      </p>
                      <p className="text-xs font-semibold text-[#1B7F5C]">
                        {ORDER_STATUS_LABELS[order.status]}
                      </p>
                    </div>
                  </div>

                  {order.status !== 'cancelada' && (
                    <div className="grid grid-cols-4 gap-2 pt-2">
                      {STATUS_ORDER.map((st, idx) => (
                        <div key={st} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              idx <= stepIdx ? 'bg-[#0A4D8C]' : 'bg-[#E2E8F0]'
                            }`}
                          />
                          <p
                            className={`text-[11px] truncate ${
                              idx <= stepIdx ? 'font-semibold text-[#102438]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {ORDER_STATUS_LABELS[st]}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <ul className="pt-3 border-t border-[#E2E8F0] space-y-1 text-sm text-[#516274]">
                    {order.items.map((it) => (
                      <li key={it.productId} className="flex justify-between gap-2">
                        <span>
                          {it.quantity}× {it.name}
                        </span>
                        <span className="font-mono tabular-nums text-[#102438]">
                          {formatMzn(it.unitPriceMzn * it.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
          {userRx.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#516274]">
              Nenhuma receita enviada ainda. As receitas anexadas no checkout aparecem aqui.
            </div>
          ) : (
            userRx.map((rx) => (
              <div key={rx.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm text-[#102438]">{rx.fileName}</p>
                  <p className="text-xs text-[#516274]">
                    Enviada em {formatDatePt(rx.uploadedAt)} · {rx.sizeKb} KB
                  </p>
                  {rx.notes && <p className="text-xs text-[#516274] mt-1">{rx.notes}</p>}
                </div>
                <span
                  className={`text-xs font-semibold ${
                    rx.status === 'validada'
                      ? 'text-[#1B7F5C]'
                      : rx.status === 'rejeitada'
                        ? 'text-[#B91C1C]'
                        : 'text-[#B45309]'
                  }`}
                >
                  {rx.status === 'validada'
                    ? 'Validada'
                    : rx.status === 'rejeitada'
                      ? 'Rejeitada'
                      : 'Em análise'}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
          {favoriteProducts.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#516274]">
              Guarde os seus medicamentos frequentes no catálogo para encomendar rapidamente.
            </div>
          ) : (
            favoriteProducts.map((p) => (
              <div key={p.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() => onViewProduct(p)}
                    className="font-semibold text-sm text-[#102438] hover:text-[#0A4D8C] cursor-pointer"
                  >
                    {p.name}
                  </button>
                  <p className="text-xs text-[#516274]">
                    {p.unitLabel} ·{' '}
                    <span className="font-mono tabular-nums text-[#102438]">
                      {formatMzn(getEffectivePrice(p.priceMzn, p.promoPriceMzn))}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(p.id)}
                    className="py-2 px-3 rounded-lg border border-[#E2E8F0] text-xs font-medium text-[#516274] hover:text-[#B91C1C] cursor-pointer"
                  >
                    Remover
                  </button>
                  {p.stock > 0 && (
                    <button
                      type="button"
                      onClick={() => onAddToCart(p)}
                      className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-xs font-semibold cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Recomprar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
          {userNotifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#516274]">
              Sem notificações no momento.
            </div>
          ) : (
            userNotifications.map((n) => (
              <div
                key={n.id}
                className={`p-5 flex flex-wrap items-start justify-between gap-4 ${
                  n.read ? 'opacity-75' : ''
                }`}
              >
                <div className="space-y-1 max-w-xl">
                  <p className="text-xs text-[#516274]">
                    {n.type === 'stock'
                      ? 'Alerta de stock'
                      : n.type === 'promo'
                        ? 'Promoção'
                        : n.type === 'order'
                          ? 'Encomenda'
                          : 'Dica de saúde'}{' '}
                    · {formatDatePt(n.createdAt)}
                  </p>
                  <p className="font-semibold text-sm text-[#102438]">{n.title}</p>
                  <p className="text-sm text-[#516274]">{n.body}</p>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => onMarkNotificationRead(n.id)}
                    className="text-xs font-semibold text-[#0A4D8C] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Marcar como lida
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
