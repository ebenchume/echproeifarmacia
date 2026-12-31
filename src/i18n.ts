import type { Language, OrderStatus, PaymentMethod, ProductCategory, UserRole } from './types';

export const PHARMACY_INFO = {
  name: 'Farmácia ECHPRO',
  slogan: 'Saúde próxima, confiança em cada cuidado.',
  address: 'Estrada Nacional nº 1 (EN1), Vila de Massinga',
  district: 'Distrito de Massinga, Província de Inhambane',
  country: 'Moçambique',
  phoneDisplay: '+258 84 320 0100',
  phoneRaw: '258843200100',
  whatsappNumber: '258843200100',
  email: 'atendimento@farmaciaechpro.co.mz',
  hoursWeekday: 'Segunda a Sábado: 07:30 – 20:00',
  hoursSunday: 'Domingo e Feriados: 08:30 – 14:00',
  coords: {
    lat: -23.3306,
    lng: 35.3761,
  },
  bankDetails: {
    bank: 'Millennium bim',
    holder: 'Farmácia ECHPRO, Lda.',
    nib: '0001 0000 4582 9103 4112 8',
    mpesa: '84 320 0100 (Farmácia ECHPRO)',
    emola: '86 320 0100 (Farmácia ECHPRO)',
  },
};

export const LANGUAGE_LABELS: Record<Language, string> = {
  pt: 'Português',
  git: 'Gitonga',
  en: 'English',
};

interface Dictionary {
  announcement: string;
  nav: {
    home: string;
    catalog: string;
    services: string;
    account: string;
    admin: string;
    cart: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    stat1Label: string;
    stat1Value: string;
    stat2Label: string;
    stat2Value: string;
    stat3Label: string;
    stat3Value: string;
    stat4Label: string;
    stat4Value: string;
  };
  sections: {
    featuredTitle: string;
    featuredSubtitle: string;
    viewAll: string;
    careTitle: string;
    careSubtitle: string;
    careCta: string;
    mapTitle: string;
    mapSubtitle: string;
    deliveryZonesTitle: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    onlyInStock: string;
    onlyOtc: string;
    onlyRx: string;
    allRx: string;
    sortLabel: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortName: string;
    maxPrice: string;
    symptomFilter: string;
    allSymptoms: string;
    emptyTitle: string;
    emptyBody: string;
    specialOrderCta: string;
    inStock: string;
    lowStock: string;
    outOfStock: string;
    rxRequired: string;
    otcLabel: string;
    addToCart: string;
    details: string;
    requestRx: string;
  };
  cart: {
    title: string;
    empty: string;
    browseCatalog: string;
    subtotal: string;
    deliveryFee: string;
    total: string;
    pickup: string;
    delivery: string;
    continueCheckout: string;
    backToCart: string;
    placeOrder: string;
    orderConfirmed: string;
    sendWhatsApp: string;
    sendSmsNote: string;
    free: string;
  };
  account: {
    title: string;
    subtitle: string;
    loginTab: string;
    registerTab: string;
    logout: string;
    ordersTab: string;
    prescriptionsTab: string;
    favoritesTab: string;
    notificationsTab: string;
  };
  footer: {
    tagline: string;
    linksTitle: string;
    contactTitle: string;
    hoursTitle: string;
    rights: string;
  };
}

export const TRANSLATIONS: Record<Language, Dictionary> = {
  pt: {
    announcement: 'Vila de Massinga · Entrega ao domicílio no próprio dia · M-Pesa e e-Mola aceites',
    nav: {
      home: 'Início',
      catalog: 'Catálogo',
      services: 'Serviços',
      account: 'Conta',
      admin: 'Admin',
      cart: 'Carrinho',
    },
    hero: {
      kicker: 'Vila de Massinga · Inhambane',
      title: 'A sua farmácia de confiança na Vila de Massinga.',
      subtitle:
        'Medicamentos essenciais, orientação farmacêutica humana e entrega rápida em Massinga e arredores, com pagamento simples via M-Pesa, e-Mola ou no acto da entrega.',
      primaryCta: 'Ver Catálogo',
      secondaryCta: 'Encomendar por WhatsApp',
      stat1Label: 'Horário diário',
      stat1Value: '07:30 – 20:00',
      stat2Label: 'Entrega na Vila',
      stat2Value: '30 – 60 min',
      stat3Label: 'Pagamentos locais',
      stat3Value: 'M-Pesa · e-Mola',
      stat4Label: 'Produtos em stock',
      stat4Value: '18 linhas activas',
    },
    sections: {
      featuredTitle: 'Destaques e promoções da semana',
      featuredSubtitle:
        'Seleção de medicamentos essenciais, vitaminas, higiene e primeiros socorros prontos para levantamento ou entrega em Massinga.',
      viewAll: 'Abrir catálogo completo',
      careTitle: 'Apoio farmacêutico próximo da comunidade',
      careSubtitle:
        'Verificamos disponibilidade em tempo real, encomendamos medicamentos especiais sob pedido e orientamos sobre vacinação, tensão arterial e uso seguro de receitas.',
      careCta: 'Conhecer serviços e dicas',
      mapTitle: 'Encontre-nos na Vila de Massinga',
      mapSubtitle:
        'Situada junto à Estrada Nacional nº 1 (EN1), com acesso fácil para quem vem de Massinga sede, Chamane, Rovene e arredores.',
      deliveryZonesTitle: 'Cobertura de entrega em Massinga',
    },
    catalog: {
      title: 'Catálogo de Produtos',
      subtitle: 'Pesquise por nome do medicamento, princípio ativo, marca ou sintoma.',
      searchPlaceholder: 'Ex.: paracetamol, febre, vitamina C, amoxicilina…',
      allCategories: 'Todas as categorias',
      onlyInStock: 'Apenas em stock',
      onlyOtc: 'Sem receita',
      onlyRx: 'Com receita',
      allRx: 'Todos os tipos',
      sortLabel: 'Ordenar',
      sortFeatured: 'Destaques',
      sortPriceAsc: 'Menor preço',
      sortPriceDesc: 'Maior preço',
      sortName: 'Nome (A–Z)',
      maxPrice: 'Preço máx.',
      symptomFilter: 'Sintoma',
      allSymptoms: 'Todos os sintomas',
      emptyTitle: 'Nenhum produto encontrado',
      emptyBody:
        'Não encontrámos esse item em stock imediato. Pode solicitar uma encomenda especial e a nossa equipa confirma o preço e prazo em Massinga.',
      specialOrderCta: 'Pedir medicamento especial',
      inStock: 'Em stock',
      lowStock: 'Stock limitado',
      outOfStock: 'Esgotado',
      rxRequired: 'Receita obrigatória',
      otcLabel: 'Venda livre',
      addToCart: 'Adicionar',
      details: 'Ver detalhes',
      requestRx: 'Enviar receita',
    },
    cart: {
      title: 'Carrinho de Compras',
      empty: 'O seu carrinho está vazio.',
      browseCatalog: 'Explorar medicamentos',
      subtotal: 'Subtotal',
      deliveryFee: 'Entrega',
      total: 'Total',
      pickup: 'Levantar na farmácia',
      delivery: 'Entrega ao domicílio',
      continueCheckout: 'Finalizar encomenda',
      backToCart: 'Voltar ao carrinho',
      placeOrder: 'Confirmar encomenda',
      orderConfirmed: 'Encomenda registada',
      sendWhatsApp: 'Confirmar por WhatsApp',
      sendSmsNote: 'Notificação SMS preparada para o número indicado.',
      free: 'Grátis',
    },
    account: {
      title: 'Área do Cliente',
      subtitle: 'Aceda às suas encomendas, receitas, favoritos e alertas de stock.',
      loginTab: 'Entrar',
      registerTab: 'Criar conta',
      logout: 'Terminar sessão',
      ordersTab: 'Encomendas',
      prescriptionsTab: 'Receitas',
      favoritesTab: 'Favoritos',
      notificationsTab: 'Notificações',
    },
    footer: {
      tagline: 'Farmácia moderna, confiável e próxima das famílias de Massinga e arredores.',
      linksTitle: 'Navegação',
      contactTitle: 'Contactos',
      hoursTitle: 'Horário',
      rights: '© 2026 Farmácia ECHPRO · Vila de Massinga, Inhambane.',
    },
  },
  git: {
    announcement: 'Vila ya Massinga · Ku tisa mindyani kaya · M-Pesa ni e-Mola',
    nav: {
      home: 'Gari',
      catalog: 'Mindyani',
      services: 'Sithumu',
      account: 'Kunta',
      admin: 'Admin',
      cart: 'Tixaka',
    },
    hero: {
      kicker: 'Vila ya Massinga · Inhambane',
      title: 'Farmácia yenu yo thembeka laha Massinga.',
      subtitle:
        'Mindyani yo pfuna, ku vhunwa ngu vafarmaceutiko ni ku tisa kaya laha Massinga, mi hakela ngu M-Pesa, e-Mola kumbe loko mi teka.',
      primaryCta: 'Wona Mindyani',
      secondaryCta: 'Encomenda ngu WhatsApp',
      stat1Label: 'Dora',
      stat1Value: '07:30 – 20:00',
      stat2Label: 'Ku tisa kaya',
      stat2Value: '30 – 60 min',
      stat3Label: 'Ku hakela',
      stat3Value: 'M-Pesa · e-Mola',
      stat4Label: 'Mindyani yi nga kona',
      stat4Value: '18 mindyani',
    },
    sections: {
      featuredTitle: 'Mindyani ya saseka ya sumana',
      featuredSubtitle: 'Mindyani yo pfuna, tivithamina ni sithumu so basisa.',
      viewAll: 'Wona yotshe',
      careTitle: 'Mpfuno wa lihanyu ka muti wa Massinga',
      careSubtitle: 'Hi nga vhunisana ngu mindyani yo kayika ni sithumu sa lihanyu.',
      careCta: 'Wona sithumu',
      mapTitle: 'Laha hi nga kona Massinga',
      mapSubtitle: 'Gari ka EN1, Vila ya Massinga, Inhambane.',
      deliveryZonesTitle: 'Malwandle ni mibango yi hi tisako',
    },
    catalog: {
      title: 'Mindyani ni Sithumu',
      subtitle: 'Lova lina la mundyani kumbe sithumu.',
      searchPlaceholder: 'Ex.: paracetamol, mubabyi, vitamina…',
      allCategories: 'Yotshe',
      onlyInStock: 'Yi nga kona',
      onlyOtc: 'Yi nga rina receita',
      onlyRx: 'Yi rina receita',
      allRx: 'Yotshe',
      sortLabel: 'Hlela',
      sortFeatured: 'Saseka',
      sortPriceAsc: 'Pele ya pasi',
      sortPriceDesc: 'Pele ya henhla',
      sortName: 'Lina (A–Z)',
      maxPrice: 'Pele',
      symptomFilter: 'Sihlayiso',
      allSymptoms: 'Yotshe',
      emptyTitle: 'Kha hi woni mundyani yowo',
      emptyBody: 'Hi nga ku encomendaro mundyani yowo.',
      specialOrderCta: 'Kombela mundyani',
      inStock: 'Yi kona',
      lowStock: 'Yi tsongwani',
      outOfStock: 'Yi phelile',
      rxRequired: 'Receita ya fana',
      otcLabel: 'Yi rekwako',
      addToCart: 'Engetela',
      details: 'Wona sotshe',
      requestRx: 'Rhumela receita',
    },
    cart: {
      title: 'Tixaka tawe',
      empty: 'Tixaka tawe ya khala.',
      browseCatalog: 'Wona mindyani',
      subtotal: 'Subtotal',
      deliveryFee: 'Ku tisa',
      total: 'Total',
      pickup: 'Ku teka ka farmácia',
      delivery: 'Ku tisa kaya',
      continueCheckout: 'Rhumela encomenda',
      backToCart: 'Boya',
      placeOrder: 'Tiyisa encomenda',
      orderConfirmed: 'Encomenda yi rhumelwe',
      sendWhatsApp: 'Tiyisa ngu WhatsApp',
      sendSmsNote: 'SMS yi lunghiswe.',
      free: 'Mahala',
    },
    account: {
      title: 'Kunta yawe',
      subtitle: 'Wona encomenda tawe, receita ni mindyani.',
      loginTab: 'Nghena',
      registerTab: 'Vula kunta',
      logout: 'Huma',
      ordersTab: 'Encomenda',
      prescriptionsTab: 'Receitas',
      favoritesTab: 'Yi rhandzwako',
      notificationsTab: 'Mahungu',
    },
    footer: {
      tagline: 'Farmácia yo thembeka ya Vila ya Massinga, Inhambane.',
      linksTitle: 'Sithumu',
      contactTitle: 'Mikombelo',
      hoursTitle: 'Dora',
      rights: '© 2026 Farmácia ECHPRO · Vila de Massinga, Inhambane.',
    },
  },
  en: {
    announcement: 'Vila de Massinga · Same-day home delivery · M-Pesa & e-Mola accepted',
    nav: {
      home: 'Home',
      catalog: 'Catalog',
      services: 'Services',
      account: 'Account',
      admin: 'Admin',
      cart: 'Cart',
    },
    hero: {
      kicker: 'Vila de Massinga · Inhambane',
      title: 'Your trusted community pharmacy in Massinga.',
      subtitle:
        'Essential medicines, qualified pharmacist guidance, and prompt delivery across Massinga with easy M-Pesa, e-Mola, or cash-on-delivery payments.',
      primaryCta: 'Browse Catalog',
      secondaryCta: 'Order via WhatsApp',
      stat1Label: 'Daily hours',
      stat1Value: '07:30 – 20:00',
      stat2Label: 'Town delivery',
      stat2Value: '30 – 60 min',
      stat3Label: 'Local payments',
      stat3Value: 'M-Pesa · e-Mola',
      stat4Label: 'Active lines',
      stat4Value: '18 in catalog',
    },
    sections: {
      featuredTitle: 'Featured & weekly essentials',
      featuredSubtitle:
        'Essential medicines, vitamins, skincare, and first-aid kits ready for pickup or local delivery.',
      viewAll: 'View full catalog',
      careTitle: 'Community pharmacist support',
      careSubtitle:
        'Real-time stock checks, special medication orders, and guidance on vaccination, blood pressure, and safe prescription use.',
      careCta: 'Explore services & guides',
      mapTitle: 'Find us in Vila de Massinga',
      mapSubtitle:
        'Located along EN1 with easy access from Massinga center, Chamane, Rovene, and surrounding neighborhoods.',
      deliveryZonesTitle: 'Delivery coverage in Massinga',
    },
    catalog: {
      title: 'Product Catalog',
      subtitle: 'Search by medicine name, active ingredient, brand, or symptom.',
      searchPlaceholder: 'E.g. paracetamol, fever, vitamin C, amoxicillin…',
      allCategories: 'All categories',
      onlyInStock: 'In stock only',
      onlyOtc: 'Over the counter',
      onlyRx: 'Prescription',
      allRx: 'All types',
      sortLabel: 'Sort',
      sortFeatured: 'Featured',
      sortPriceAsc: 'Lowest price',
      sortPriceDesc: 'Highest price',
      sortName: 'Name (A–Z)',
      maxPrice: 'Max price',
      symptomFilter: 'Symptom',
      allSymptoms: 'All symptoms',
      emptyTitle: 'No products found',
      emptyBody:
        'We do not currently have this item in stock. Submit a special order request and our team will confirm price and availability.',
      specialOrderCta: 'Request special medicine',
      inStock: 'In stock',
      lowStock: 'Low stock',
      outOfStock: 'Out of stock',
      rxRequired: 'Prescription required',
      otcLabel: 'Over the counter',
      addToCart: 'Add',
      details: 'View details',
      requestRx: 'Upload prescription',
    },
    cart: {
      title: 'Shopping Cart',
      empty: 'Your cart is empty.',
      browseCatalog: 'Browse medicines',
      subtotal: 'Subtotal',
      deliveryFee: 'Delivery',
      total: 'Total',
      pickup: 'Pharmacy pickup',
      delivery: 'Home delivery',
      continueCheckout: 'Proceed to checkout',
      backToCart: 'Back to cart',
      placeOrder: 'Confirm order',
      orderConfirmed: 'Order received',
      sendWhatsApp: 'Confirm via WhatsApp',
      sendSmsNote: 'SMS confirmation prepared for your phone number.',
      free: 'Free',
    },
    account: {
      title: 'Client Area',
      subtitle: 'Access your orders, prescriptions, favorites, and stock alerts.',
      loginTab: 'Sign in',
      registerTab: 'Create account',
      logout: 'Sign out',
      ordersTab: 'Orders',
      prescriptionsTab: 'Prescriptions',
      favoritesTab: 'Favorites',
      notificationsTab: 'Notifications',
    },
    footer: {
      tagline: 'Modern, reliable community pharmacy serving Massinga and surrounding areas.',
      linksTitle: 'Navigation',
      contactTitle: 'Contacts',
      hoursTitle: 'Hours',
      rights: '© 2026 Farmácia ECHPRO · Vila de Massinga, Inhambane.',
    },
  },
};

export const CATEGORY_LABELS: Record<Language, Record<ProductCategory, string>> = {
  pt: {
    medicamentos_otc: 'Sem Receita',
    medicamentos_receita: 'Com Receita',
    higiene_cosmetica: 'Higiene e Cosmética',
    suplementos: 'Suplementos',
    primeiros_socorros: 'Primeiros Socorros',
    materno_infantil: 'Materno e Infantil',
  },
  git: {
    medicamentos_otc: 'Kha yi rina receita',
    medicamentos_receita: 'Yi rina receita',
    higiene_cosmetica: 'Kubasisa ni milomo',
    suplementos: 'Tivithamina',
    primeiros_socorros: 'Mpfuno wo sungula',
    materno_infantil: 'Vamama ni vanana',
  },
  en: {
    medicamentos_otc: 'Over the Counter',
    medicamentos_receita: 'Prescription',
    higiene_cosmetica: 'Hygiene & Care',
    suplementos: 'Supplements',
    primeiros_socorros: 'First Aid',
    materno_infantil: 'Mother & Baby',
  },
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  recebida: 'Recebida',
  em_preparacao: 'Em preparação',
  pronta: 'Pronta',
  entregue: 'Entregue',
  cancelada: 'Cancelada',
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  mpesa: 'M-Pesa',
  emola: 'e-Mola',
  transferencia: 'Transferência Bancária',
  entrega: 'Pagamento na Entrega / Levantamento',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  cliente: 'Cliente',
  atendente: 'Atendente',
  farmaceutico: 'Farmacêutico',
  administrador: 'Administrador',
};
