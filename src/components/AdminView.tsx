import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LogOut, MessageCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { IMG_MEDICINES, hashPin } from '../data/seed';
import {
  CATEGORY_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_LABELS,
  ROLE_LABELS,
} from '../i18n';
import { buildWhatsAppUrl, formatDatePt, formatMzn } from '../services/storage';
import type {
  Order,
  OrderStatus,
  PrescriptionAttachment,
  Product,
  ProductCategory,
  SpecialRequest,
  UserAccount,
  UserRole,
} from '../types';

interface AdminViewProps {
  currentUser: UserAccount | null;
  users: UserAccount[];
  products: Product[];
  orders: Order[];
  prescriptions: PrescriptionAttachment[];
  specialRequests: SpecialRequest[];
  onLogin: (userId: string) => void;
  onLogout: () => void;
  onSaveProduct: (product: Product, isNew: boolean) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onUpdatePrescriptionStatus: (
    id: string,
    status: 'pendente' | 'validada' | 'rejeitada',
  ) => void;
  onUpdateSpecialRequest: (
    id: string,
    status: SpecialRequest['status'],
    estimatedPriceMzn?: number,
  ) => void;
  onUpdateUserRole: (userId: string, role: UserRole) => void;
}

type AdminTab = 'overview' | 'products' | 'orders' | 'rx' | 'team';

const STAFF_ROLES: UserRole[] = ['administrador', 'farmaceutico', 'atendente'];

const EMPTY_PRODUCT: Product = {
  id: '',
  name: '',
  brand: '',
  category: 'medicamentos_otc',
  activeIngredient: '',
  symptoms: [],
  priceMzn: 150,
  stock: 20,
  unitLabel: 'Caixa c/ 20 comprimidos',
  requiresPrescription: false,
  description: '',
  indication: '',
  contraindications: 'Consultar o farmacêutico em caso de dúvida.',
  posology: 'Conforme indicação profissional.',
  image: IMG_MEDICINES,
  featured: false,
};

export function AdminView({
  currentUser,
  users,
  products,
  orders,
  prescriptions,
  specialRequests,
  onLogin,
  onLogout,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdatePrescriptionStatus,
  onUpdateSpecialRequest,
  onUpdateUserRole,
}: AdminViewProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [symptomsInput, setSymptomsInput] = useState('');

  const isStaff = currentUser && STAFF_ROLES.includes(currentUser.role);

  const categoryChartData = useMemo(() => {
    const map = new Map<ProductCategory, number>();
    products.forEach((p) => {
      map.set(p.category, (map.get(p.category) ?? 0) + p.stock);
    });
    return Array.from(map.entries()).map(([cat, totalStock]) => ({
      name: CATEGORY_LABELS.pt[cat],
      stock: totalStock,
    }));
  }, [products]);

  const handleStaffLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = users.find(
      (u) =>
        STAFF_ROLES.includes(u.role) &&
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.pinHash === hashPin(pin.trim()),
    );
    if (!matched) {
      setLoginError('Credenciais de equipa inválidas. Utilize um email e PIN de colaborador.');
      return;
    }
    setLoginError('');
    onLogin(matched.id);
  };

  if (!isStaff) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 pt-12 space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="font-display text-3xl font-bold text-[#102438] tracking-tight">
            Painel Administrativo
          </h1>
          <p className="text-sm text-[#516274]">
            Acesso reservado à equipa da Farmácia ECHPRO (Administrador, Farmacêutico e Atendente).
          </p>
        </div>

        <form
          onSubmit={handleStaffLogin}
          className="bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-8 space-y-4"
        >
          {loginError && (
            <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B]">
              {loginError}
            </div>
          )}

          <div>
            <label htmlFor="adm-email" className="block text-xs font-medium text-[#516274] mb-1">
              Email institucional
            </label>
            <input
              id="adm-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ebenchume@sapo.mz"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm"
            />
          </div>

          <div>
            <label htmlFor="adm-pin" className="block text-xs font-medium text-[#516274] mb-1">
              PIN da equipa
            </label>
            <input
              id="adm-pin"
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
            className="w-full py-3 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold cursor-pointer"
          >
            Aceder ao Back-office
          </button>

          <p className="pt-3 border-t border-[#E2E8F0] text-xs text-[#516274] text-center">
            Introduza o email institucional e o seu PIN de administração.
          </p>
        </form>
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelada')
    .reduce((sum, o) => sum + o.totalMzn, 0);
  const lowStockProducts = products.filter((p) => p.stock <= 10);
  const openOrders = orders.filter(
    (o) => o.status === 'recebida' || o.status === 'em_preparacao' || o.status === 'pronta',
  );
  const pendingRx = prescriptions.filter((r) => r.status === 'pendente');

  const startNewProduct = () => {
    setIsNewProduct(true);
    setEditingProduct({ ...EMPTY_PRODUCT, id: `prod-${Date.now().toString(36)}` });
    setSymptomsInput('');
  };

  const startEditProduct = (p: Product) => {
    setIsNewProduct(false);
    setEditingProduct({ ...p });
    setSymptomsInput(p.symptoms.join(', '));
  };

  const submitProductForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.name.trim()) return;
    onSaveProduct(
      {
        ...editingProduct,
        symptoms: symptomsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      isNewProduct,
    );
    setEditingProduct(null);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#1B7F5C]">
            {ROLE_LABELS[currentUser.role]} · Farmácia ECHPRO
          </p>
          <h1 className="font-display text-3xl font-bold text-[#102438] tracking-tight">
            Painel Administrativo
          </h1>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 py-2 px-4 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F7F9FB] text-sm font-semibold text-[#102438] w-fit cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EEF2F6] overflow-x-auto w-fit max-w-full">
        {(
          [
            { id: 'overview', label: 'Resumo' },
            { id: 'products', label: `Produtos (${products.length})` },
            { id: 'orders', label: `Encomendas (${orders.length})` },
            { id: 'rx', label: `Receitas e Pedidos (${pendingRx.length + specialRequests.length})` },
            { id: 'team', label: `Clientes e Equipa (${users.length})` },
          ] as { id: AdminTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id
                ? 'bg-white text-[#0A4D8C] shadow-xs'
                : 'text-[#516274] hover:text-[#102438]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Overview KPI + chart */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-xl border border-[#E2E8F0] divide-y lg:divide-y-0 lg:divide-x divide-[#E2E8F0]">
            <div className="p-5 sm:p-6">
              <p className="text-xs text-[#516274]">Vendas registadas</p>
              <p className="font-mono text-xl font-bold text-[#0A4D8C] mt-1 tabular-nums">
                {formatMzn(totalRevenue)}
              </p>
            </div>
            <div className="p-5 sm:p-6 border-l border-[#E2E8F0] lg:border-l-0">
              <p className="text-xs text-[#516274]">Encomendas activas</p>
              <p className="font-mono text-xl font-bold text-[#102438] mt-1 tabular-nums">
                {openOrders.length}
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs text-[#516274]">Receitas pendentes</p>
              <p className="font-mono text-xl font-bold text-[#B45309] mt-1 tabular-nums">
                {pendingRx.length}
              </p>
            </div>
            <div className="p-5 sm:p-6 border-l border-[#E2E8F0] lg:border-l-0">
              <p className="text-xs text-[#516274]">Stock crítico (≤ 10)</p>
              <p className="font-mono text-xl font-bold text-[#B91C1C] mt-1 tabular-nums">
                {lowStockProducts.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#102438]">
                Stock por categoria (unidades)
              </h2>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryChartData}
                    margin={{ top: 8, right: 12, left: -12, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: '#516274' }}
                      angle={-15}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#516274' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="stock" fill="#0A4D8C" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#102438]">
                Atenção de stock
              </h2>
              <div className="divide-y divide-[#E2E8F0] text-sm">
                {lowStockProducts.length === 0 ? (
                  <p className="py-4 text-[#516274]">Todos os produtos estão bem abastecidos.</p>
                ) : (
                  lowStockProducts.map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                      <span className="font-medium text-[#102438] truncate">{p.name}</span>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                          p.stock === 0 ? 'text-[#B91C1C]' : 'text-[#B45309]'
                        }`}
                      >
                        {p.stock} un.
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products CRUD */}
      {tab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold text-[#102438]">
              Gestão de produtos e preços
            </h2>
            <button
              type="button"
              onClick={startNewProduct}
              className="inline-flex items-center gap-2 py-2.5 px-4 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Novo produto
            </button>
          </div>

          {editingProduct && (
            <form
              onSubmit={submitProductForm}
              className="bg-white rounded-xl border border-[#0A4D8C]/40 p-6 space-y-4"
            >
              <h3 className="font-display text-lg font-bold text-[#102438]">
                {isNewProduct ? 'Adicionar produto' : `Editar: ${editingProduct.name}`}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-[#516274] mb-1">Nome *</label>
                  <input
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#516274] mb-1">Marca *</label>
                  <input
                    required
                    value={editingProduct.brand}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, brand: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#516274] mb-1">Categoria</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm"
                  >
                    {(Object.keys(CATEGORY_LABELS.pt) as ProductCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS.pt[cat]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#516274] mb-1">Princípio ativo</label>
                  <input
                    value={editingProduct.activeIngredient}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, activeIngredient: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#516274] mb-1">Preço (MZN)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingProduct.priceMzn}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        priceMzn: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#516274] mb-1">Stock (unidades)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingProduct.stock}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stock: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#516274] mb-1">
                    Sintomas (separados por vírgula)
                  </label>
                  <input
                    value={symptomsInput}
                    onChange={(e) => setSymptomsInput(e.target.value)}
                    placeholder="Febre, Dor de cabeça"
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#516274] mb-1">Apresentação</label>
                  <input
                    value={editingProduct.unitLabel}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, unitLabel: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.requiresPrescription}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        requiresPrescription: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-[#0A4D8C]"
                  />
                  Exige receita médica
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.featured)}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#0A4D8C]"
                  />
                  Destacar na página inicial
                </label>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="py-2.5 px-5 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-xs font-semibold cursor-pointer"
                >
                  Guardar produto
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="py-2.5 px-4 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#516274] cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[700px]">
              <thead className="bg-[#F7F9FB] border-b border-[#E2E8F0] text-xs text-[#516274]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Produto</th>
                  <th className="px-4 py-3 font-semibold">Categoria</th>
                  <th className="px-4 py-3 font-semibold text-right">Preço</th>
                  <th className="px-4 py-3 font-semibold text-right">Stock</th>
                  <th className="px-4 py-3 font-semibold">Receita</th>
                  <th className="px-4 py-3 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F7F9FB]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#102438]">{p.name}</p>
                      <p className="text-xs text-[#516274]">{p.brand}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#516274]">
                      {CATEGORY_LABELS.pt[p.category]}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                      {formatMzn(p.promoPriceMzn ?? p.priceMzn)}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums ${
                        p.stock <= 0
                          ? 'text-[#B91C1C]'
                          : p.stock <= 10
                            ? 'text-[#B45309]'
                            : 'text-[#1B7F5C]'
                      }`}
                    >
                      {p.stock}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#516274]">
                      {p.requiresPrescription ? 'Obrigatória' : 'Livre'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditProduct(p)}
                          aria-label={`Editar ${p.name}`}
                          className="p-1.5 rounded hover:bg-[#EAF2FA] text-[#0A4D8C] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {currentUser.role === 'administrador' && (
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(p.id)}
                            aria-label={`Remover ${p.name}`}
                            className="p-1.5 rounded hover:bg-[#FEF2F2] text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders management */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-sm font-bold text-[#0A4D8C] tabular-nums">
                    {order.code}
                  </p>
                  <p className="text-sm font-semibold text-[#102438] mt-0.5">
                    {order.customerName} ·{' '}
                    <span className="font-normal text-[#516274] tabular-nums">
                      {order.customerPhone}
                    </span>
                  </p>
                  <p className="text-xs text-[#516274]">
                    {order.zoneName} · {PAYMENT_LABELS[order.paymentMethod]} ·{' '}
                    {formatDatePt(order.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[#102438] tabular-nums mr-2">
                    {formatMzn(order.totalMzn)}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                    }
                    className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#F7F9FB] text-xs font-semibold"
                  >
                    {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                  <a
                    href={buildWhatsAppUrl(
                      `Olá ${order.customerName}! A sua encomenda ${order.code} na Farmácia ECHPRO encontra-se com estado: ${ORDER_STATUS_LABELS[order.status]}.`,
                      order.customerPhone,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#1B7F5C] text-[#1B7F5C] hover:bg-[#EBF6F1] text-xs font-semibold"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Notificar
                  </a>
                </div>
              </div>
              <p className="text-xs text-[#516274]">
                Itens: {order.items.map((it) => `${it.quantity}× ${it.name}`).join(', ')}
                {order.prescriptionFileName ? ` · Receita: ${order.prescriptionFileName}` : ''}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Prescriptions & Special requests */}
      {tab === 'rx' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#102438]">
              Receitas médicas recebidas
            </h2>
            <div className="divide-y divide-[#E2E8F0]">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="py-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-[#102438]">{rx.fileName}</p>
                      <p className="text-xs text-[#516274]">
                        {rx.patientName} · {rx.patientPhone}
                      </p>
                    </div>
                    <select
                      value={rx.status}
                      onChange={(e) =>
                        onUpdatePrescriptionStatus(
                          rx.id,
                          e.target.value as 'pendente' | 'validada' | 'rejeitada',
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-medium bg-[#F7F9FB]"
                    >
                      <option value="pendente">Em análise</option>
                      <option value="validada">Validada</option>
                      <option value="rejeitada">Rejeitada</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#102438]">
              Pedidos de medicamentos especiais
            </h2>
            <div className="divide-y divide-[#E2E8F0]">
              {specialRequests.map((req) => (
                <div key={req.id} className="py-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-[#102438]">
                        {req.medicationName}
                      </p>
                      <p className="text-xs text-[#516274]">
                        {req.customerName} · {req.customerPhone}
                      </p>
                      <p className="text-xs text-[#516274] mt-1">{req.dosageOrNotes}</p>
                    </div>
                    <select
                      value={req.status}
                      onChange={(e) =>
                        onUpdateSpecialRequest(
                          req.id,
                          e.target.value as SpecialRequest['status'],
                          req.estimatedPriceMzn,
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-medium bg-[#F7F9FB]"
                    >
                      <option value="novo">Novo</option>
                      <option value="cotado">Cotado</option>
                      <option value="disponivel">Disponível</option>
                      <option value="concluido">Concluído</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Clients & Role permissions */}
      {tab === 'team' && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[640px]">
            <thead className="bg-[#F7F9FB] border-b border-[#E2E8F0] text-xs text-[#516274]">
              <tr>
                <th className="px-4 py-3 font-semibold">Nome</th>
                <th className="px-4 py-3 font-semibold">Contacto</th>
                <th className="px-4 py-3 font-semibold">Bairro</th>
                <th className="px-4 py-3 font-semibold">Permissão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-[#F7F9FB]">
                  <td className="px-4 py-3 font-semibold text-[#102438]">{u.name}</td>
                  <td className="px-4 py-3 text-xs text-[#516274] tabular-nums">
                    {u.phone}
                    {u.email ? ` · ${u.email}` : ''}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#516274]">{u.neighborhood}</td>
                  <td className="px-4 py-3">
                    {currentUser.role === 'administrador' && u.id !== currentUser.id ? (
                      <select
                        value={u.role}
                        onChange={(e) => onUpdateUserRole(u.id, e.target.value as UserRole)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white text-xs font-medium"
                      >
                        {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                          <option key={role} value={role}>
                            {ROLE_LABELS[role]}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-xs font-medium text-[#102438]">
                        {ROLE_LABELS[u.role]}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
