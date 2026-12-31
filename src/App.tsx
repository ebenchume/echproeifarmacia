import { useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ServicesView } from './components/ServicesView';
import { AccountView } from './components/AccountView';
import { AdminView } from './components/AdminView';
import { hashPin } from './data/seed';
import {
  generateId,
  getEffectivePrice,
  loadPharmacyState,
  savePharmacyState,
} from './services/storage';
import type {
  CartItem,
  DeliveryMode,
  Language,
  Order,
  OrderStatus,
  PageView,
  PaymentMethod,
  PharmacyState,
  Product,
  SpecialRequest,
  UserRole,
} from './types';

export default function App() {
  const [state, setState] = useState<PharmacyState>(() => loadPharmacyState());
  const [language, setLanguage] = useState<Language>('pt');
  const [currentView, setCurrentView] = useState<PageView>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [prefillSpecialMed, setPrefillSpecialMed] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    savePharmacyState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) ?? null;

  const favoriteIds = currentUser?.favoriteProductIds ?? [];
  const stockAlertIds = currentUser?.stockAlertProductIds ?? [];
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: Product, qty = 1) => {
    if (product.stock <= 0) {
      setToast('Este produto encontra-se temporariamente esgotado.');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: Math.min(product.stock, i.quantity + qty) }
            : i,
        );
      }
      return [...prev, { productId: product.id, quantity: Math.min(product.stock, qty) }];
    });
    setToast(`${product.name} adicionado ao carrinho.`);
  };

  const handleUpdateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const handleToggleFavorite = (productId: string) => {
    if (!currentUser) {
      setToast('Entre na sua conta para guardar medicamentos favoritos.');
      setCurrentView('account');
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        const exists = u.favoriteProductIds.includes(productId);
        return {
          ...u,
          favoriteProductIds: exists
            ? u.favoriteProductIds.filter((id) => id !== productId)
            : [...u.favoriteProductIds, productId],
        };
      }),
    }));
  };

  const handleToggleStockAlert = (productId: string) => {
    if (!currentUser) {
      setToast('Entre na sua conta para activar alertas de stock.');
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        const exists = u.stockAlertProductIds.includes(productId);
        return {
          ...u,
          stockAlertProductIds: exists
            ? u.stockAlertProductIds.filter((id) => id !== productId)
            : [...u.stockAlertProductIds, productId],
        };
      }),
    }));
    setToast('Preferência de alerta de stock actualizada.');
  };

  const handlePlaceOrder = (payload: {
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
  }): Order => {
    const orderItems = cart
      .map((ci) => {
        const prod = state.products.find((p) => p.id === ci.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.name,
          unitPriceMzn: getEffectivePrice(prod.priceMzn, prod.promoPriceMzn),
          quantity: ci.quantity,
          requiresPrescription: prod.requiresPrescription,
        };
      })
      .filter(Boolean) as Order['items'];

    const subtotalMzn = orderItems.reduce(
      (sum, it) => sum + it.unitPriceMzn * it.quantity,
      0,
    );
    const now = new Date().toISOString();
    const orderId = generateId('ord');
    const code = `ECH-${Math.floor(1050 + Math.random() * 8900)}`;

    const newOrder: Order = {
      id: orderId,
      code,
      userId: currentUser?.id,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      customerAddress: payload.customerAddress,
      deliveryMode: payload.deliveryMode,
      zoneId: payload.zoneId,
      zoneName: payload.zoneName,
      deliveryFeeMzn: payload.deliveryFeeMzn,
      paymentMethod: payload.paymentMethod,
      paymentPhoneOrRef: payload.paymentPhoneOrRef,
      items: orderItems,
      subtotalMzn,
      totalMzn: subtotalMzn + payload.deliveryFeeMzn,
      prescriptionFileName: payload.prescriptionFile?.name,
      prescriptionStatus: payload.prescriptionFile ? 'pendente' : 'nao_aplicavel',
      notes: payload.notes,
      status: 'recebida',
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      products: prev.products.map((p) => {
        const ordered = orderItems.find((it) => it.productId === p.id);
        return ordered ? { ...p, stock: Math.max(0, p.stock - ordered.quantity) } : p;
      }),
      prescriptions: payload.prescriptionFile
        ? [
            {
              id: generateId('rx'),
              fileName: payload.prescriptionFile.name,
              fileType: payload.prescriptionFile.type,
              sizeKb: payload.prescriptionFile.sizeKb,
              uploadedAt: now,
              orderId,
              userId: currentUser?.id,
              patientName: payload.customerName,
              patientPhone: payload.customerPhone,
              status: 'pendente',
            },
            ...prev.prescriptions,
          ]
        : prev.prescriptions,
      notifications: [
        {
          id: generateId('not'),
          userId: currentUser?.id,
          title: `Encomenda ${code} recebida`,
          body: `Recebemos o seu pedido (${orderItems.length} item(ns)). Acompanhe o estado na Área do Cliente.`,
          createdAt: now,
          read: false,
          type: 'order',
        },
        ...prev.notifications,
      ],
    }));

    setCart([]);
    return newOrder;
  };

  const handleSubmitSpecialRequest = (
    payload: Omit<SpecialRequest, 'id' | 'status' | 'createdAt'>,
  ) => {
    const newReq: SpecialRequest = {
      ...payload,
      id: generateId('req'),
      userId: currentUser?.id,
      status: 'novo',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      specialRequests: [newReq, ...prev.specialRequests],
    }));
    setToast('Pedido especial enviado à equipa.');
  };

  const handleRegister = (payload: {
    name: string;
    phone: string;
    email: string;
    pin: string;
    neighborhood: string;
  }): { ok: boolean; error?: string } => {
    const cleanPhone = payload.phone.replace(/\D/g, '');
    const duplicate = state.users.some(
      (u) =>
        u.phone.replace(/\D/g, '') === cleanPhone ||
        (payload.email && u.email.toLowerCase() === payload.email.toLowerCase()),
    );
    if (duplicate) {
      return { ok: false, error: 'Já existe uma conta registada com esse telefone ou email.' };
    }
    const newUserId = generateId('usr');
    setState((prev) => ({
      ...prev,
      currentUserId: newUserId,
      users: [
        ...prev.users,
        {
          id: newUserId,
          name: payload.name,
          phone: payload.phone,
          email: payload.email,
          pinHash: hashPin(payload.pin),
          role: 'cliente',
          neighborhood: payload.neighborhood,
          favoriteProductIds: [],
          stockAlertProductIds: [],
          createdAt: new Date().toISOString(),
        },
      ],
    }));
    setToast('Conta criada com sucesso!');
    return { ok: true };
  };

  const handleSaveProduct = (product: Product, isNew: boolean) => {
    setState((prev) => ({
      ...prev,
      products: isNew
        ? [product, ...prev.products]
        : prev.products.map((p) => (p.id === product.id ? product : p)),
    }));
    setToast(isNew ? 'Produto adicionado ao catálogo.' : 'Produto actualizado.');
  };

  const handleDeleteProduct = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
    setToast('Produto removido.');
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o,
      ),
    }));
    setToast('Estado da encomenda actualizado.');
  };

  const handleUpdatePrescriptionStatus = (
    id: string,
    status: 'pendente' | 'validada' | 'rejeitada',
  ) => {
    setState((prev) => ({
      ...prev,
      prescriptions: prev.prescriptions.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
    setToast('Estado da receita actualizado.');
  };

  const handleUpdateSpecialRequest = (
    id: string,
    status: SpecialRequest['status'],
    estimatedPriceMzn?: number,
  ) => {
    setState((prev) => ({
      ...prev,
      specialRequests: prev.specialRequests.map((r) =>
        r.id === id ? { ...r, status, estimatedPriceMzn } : r,
      ),
    }));
    setToast('Pedido especial actualizado.');
  };

  const handleUpdateUserRole = (userId: string, role: UserRole) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
    }));
    setToast('Permissão de utilizador actualizada.');
  };

  const handleRequestSpecialFromCatalog = (prefillName: string) => {
    setPrefillSpecialMed(prefillName);
    setCurrentView('services');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FB] text-[#102438]">
      <Header
        currentView={currentView}
        onNavigate={setCurrentView}
        language={language}
        onLanguageChange={setLanguage}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            language={language}
            products={state.products}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onViewDetails={setSelectedProduct}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'catalog' && (
          <CatalogView
            language={language}
            products={state.products}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onViewDetails={setSelectedProduct}
            onRequestSpecialOrder={handleRequestSpecialFromCatalog}
          />
        )}

        {currentView === 'services' && (
          <ServicesView
            products={state.products}
            prefillSpecialMed={prefillSpecialMed}
            onClearPrefill={() => setPrefillSpecialMed('')}
            onSubmitSpecialRequest={handleSubmitSpecialRequest}
            onViewProduct={setSelectedProduct}
          />
        )}

        {currentView === 'account' && (
          <AccountView
            language={language}
            currentUser={currentUser}
            users={state.users}
            orders={state.orders}
            prescriptions={state.prescriptions}
            products={state.products}
            notifications={state.notifications}
            onLogin={(id) => setState((prev) => ({ ...prev, currentUserId: id }))}
            onLogout={() => setState((prev) => ({ ...prev, currentUserId: null }))}
            onRegister={handleRegister}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onToggleFavorite={handleToggleFavorite}
            onMarkNotificationRead={(id) =>
              setState((prev) => ({
                ...prev,
                notifications: prev.notifications.map((n) =>
                  n.id === id ? { ...n, read: true } : n,
                ),
              }))
            }
            onViewProduct={setSelectedProduct}
          />
        )}

        {currentView === 'admin' && (
          <AdminView
            currentUser={currentUser}
            users={state.users}
            products={state.products}
            orders={state.orders}
            prescriptions={state.prescriptions}
            specialRequests={state.specialRequests}
            onLogin={(id) => setState((prev) => ({ ...prev, currentUserId: id }))}
            onLogout={() => setState((prev) => ({ ...prev, currentUserId: null }))}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdatePrescriptionStatus={handleUpdatePrescriptionStatus}
            onUpdateSpecialRequest={handleUpdateSpecialRequest}
            onUpdateUserRole={handleUpdateUserRole}
          />
        )}
      </main>

      <Footer
        language={language}
        onLanguageChange={setLanguage}
        onNavigate={setCurrentView}
      />

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          language={language}
          isFavorite={favoriteIds.includes(selectedProduct.id)}
          hasStockAlert={stockAlertIds.includes(selectedProduct.id)}
          onClose={() => setSelectedProduct(null)}
          onToggleFavorite={handleToggleFavorite}
          onToggleStockAlert={handleToggleStockAlert}
          onAddToCart={handleAddToCart}
          onRequestSpecialOrder={handleRequestSpecialFromCatalog}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        language={language}
        products={state.products}
        cart={cart}
        currentUser={currentUser}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onGoToCatalog={() => setCurrentView('catalog')}
        onPlaceOrder={handlePlaceOrder}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-lg bg-[#102438] text-white text-xs font-medium shadow-lg max-w-[90vw] truncate"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
