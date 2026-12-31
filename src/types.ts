export type Language = 'pt' | 'git' | 'en';

export type PageView = 'home' | 'catalog' | 'services' | 'account' | 'admin';

export type ProductCategory =
  | 'medicamentos_otc'
  | 'medicamentos_receita'
  | 'higiene_cosmetica'
  | 'suplementos'
  | 'primeiros_socorros'
  | 'materno_infantil';

export type PaymentMethod = 'mpesa' | 'emola' | 'transferencia' | 'entrega';

export type DeliveryMode = 'pickup' | 'delivery';

export type OrderStatus =
  | 'recebida'
  | 'em_preparacao'
  | 'pronta'
  | 'entregue'
  | 'cancelada';

export type UserRole = 'cliente' | 'atendente' | 'farmaceutico' | 'administrador';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  activeIngredient: string;
  symptoms: string[];
  priceMzn: number;
  promoPriceMzn?: number;
  stock: number;
  unitLabel: string;
  requiresPrescription: boolean;
  description: string;
  indication: string;
  contraindications: string;
  posology: string;
  image: string;
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface DeliveryZone {
  id: string;
  name: string;
  feeMzn: number;
  eta: string;
  coverageNote: string;
}

export interface PrescriptionAttachment {
  id: string;
  fileName: string;
  fileType: string;
  sizeKb: number;
  uploadedAt: string;
  orderId?: string;
  userId?: string;
  patientName: string;
  patientPhone: string;
  status: 'pendente' | 'validada' | 'rejeitada';
  notes?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  unitPriceMzn: number;
  quantity: number;
  requiresPrescription: boolean;
}

export interface Order {
  id: string;
  code: string;
  userId?: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryMode: DeliveryMode;
  zoneId?: string;
  zoneName: string;
  deliveryFeeMzn: number;
  paymentMethod: PaymentMethod;
  paymentPhoneOrRef?: string;
  items: OrderItem[];
  subtotalMzn: number;
  totalMzn: number;
  prescriptionFileName?: string;
  prescriptionStatus?: 'nao_aplicavel' | 'pendente' | 'validada';
  notes?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SpecialRequest {
  id: string;
  userId?: string;
  customerName: string;
  customerPhone: string;
  medicationName: string;
  dosageOrNotes: string;
  prescriptionFileName?: string;
  status: 'novo' | 'cotado' | 'disponivel' | 'concluido';
  estimatedPriceMzn?: number;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  email: string;
  pinHash: string;
  role: UserRole;
  neighborhood: string;
  favoriteProductIds: string[];
  stockAlertProductIds: string[];
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId?: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  type: 'stock' | 'promo' | 'order' | 'health';
}

export interface HealthArticle {
  id: string;
  title: string;
  category: string;
  readTime: string;
  summary: string;
  paragraphs: string[];
  author: string;
  publishedAt: string;
}

export interface PharmacyState {
  products: Product[];
  orders: Order[];
  prescriptions: PrescriptionAttachment[];
  specialRequests: SpecialRequest[];
  users: UserAccount[];
  notifications: AppNotification[];
  currentUserId: string | null;
}
