import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Search,
} from 'lucide-react';
import { HEALTH_ARTICLES, HEALTH_SERVICES } from '../data/seed';
import { PHARMACY_INFO } from '../i18n';
import { buildWhatsAppUrl, formatDatePt, formatMzn } from '../services/storage';
import type { Product, SpecialRequest } from '../types';
import { MassingaMap } from './MassingaMap';

interface ServicesViewProps {
  products: Product[];
  prefillSpecialMed: string;
  onClearPrefill: () => void;
  onSubmitSpecialRequest: (payload: Omit<SpecialRequest, 'id' | 'status' | 'createdAt'>) => void;
  onViewProduct: (product: Product) => void;
}

export function ServicesView({
  products,
  prefillSpecialMed,
  onClearPrefill,
  onSubmitSpecialRequest,
  onViewProduct,
}: ServicesViewProps) {
  const [availabilityQuery, setAvailabilityQuery] = useState('');
  const [openArticleId, setOpenArticleId] = useState<string | null>(HEALTH_ARTICLES[0].id);

  // Special order form
  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqMed, setReqMed] = useState(prefillSpecialMed);
  const [reqNotes, setReqNotes] = useState('');
  const [reqRxName, setReqRxName] = useState('');
  const [reqSubmitted, setReqSubmitted] = useState(false);

  // Contact form
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactTopic, setContactTopic] = useState('');

  const matchingAvailability = availabilityQuery.trim()
    ? products
        .filter((p) => {
          const q = availabilityQuery.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.activeIngredient.toLowerCase().includes(q) ||
            p.symptoms.some((s) => s.toLowerCase().includes(q))
          );
        })
        .slice(0, 6)
    : [];

  const handleSpecialOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqName.trim() || !reqPhone.trim() || !reqMed.trim()) return;
    onSubmitSpecialRequest({
      customerName: reqName.trim(),
      customerPhone: reqPhone.trim(),
      medicationName: reqMed.trim(),
      dosageOrNotes: reqNotes.trim() || 'Confirmação de disponibilidade e preço.',
      prescriptionFileName: reqRxName || undefined,
    });
    setReqSubmitted(true);
    setReqMed('');
    setReqNotes('');
    setReqRxName('');
    onClearPrefill();
  };

  const contactWaHref = buildWhatsAppUrl(
    `Olá Farmácia ECHPRO! Chamo-me ${contactName || 'cliente'} (${contactPhone || 'sem telefone'}). Mensagem: ${contactTopic || 'Preciso de apoio farmacêutico em Massinga.'}`,
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 space-y-16">
      <div className="space-y-2 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#102438] tracking-tight">
          Serviços e Educação em Saúde
        </h1>
        <p className="text-sm sm:text-base text-[#516274] leading-relaxed">
          Consulte stock em tempo real, encomende medicamentos especiais ou informe-se sobre os
          cuidados disponíveis na Vila de Massinga.
        </p>
      </div>

      {/* Real-time availability checker */}
      <section className="bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-[#102438]">
            Consulta rápida de disponibilidade em tempo real
          </h2>
          <p className="text-sm text-[#516274]">
            Escreva o nome ou princípio ativo para ver imediatamente se está nas prateleiras em
            Massinga.
          </p>
        </div>

        <div className="relative max-w-xl">
          <Search className="w-4 h-4 text-[#516274] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={availabilityQuery}
            onChange={(e) => setAvailabilityQuery(e.target.value)}
            placeholder="Ex.: Losartan, Amoxicilina, Paracetamol, Vitamina C..."
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-[#E2E8F0] bg-[#F7F9FB] focus:bg-white text-sm"
          />
        </div>

        {availabilityQuery.trim() && (
          <div className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
            {matchingAvailability.length === 0 ? (
              <p className="py-4 text-sm text-[#516274]">
                Sem registo imediato para “{availabilityQuery}”. Utilize o formulário de encomenda
                especial abaixo.
              </p>
            ) : (
              matchingAvailability.map((p) => (
                <div key={p.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-[#102438]">{p.name}</p>
                    <p className="text-xs text-[#516274]">
                      {p.activeIngredient} · {formatMzn(p.promoPriceMzn ?? p.priceMzn)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        p.stock <= 0
                          ? 'text-[#B91C1C]'
                          : p.stock <= 10
                            ? 'text-[#B45309]'
                            : 'text-[#1B7F5C]'
                      }`}
                    >
                      {p.stock <= 0 ? 'Esgotado' : `${p.stock} un. em stock`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onViewProduct(p)}
                      className="text-xs font-semibold text-[#0A4D8C] hover:underline cursor-pointer"
                    >
                      Abrir ficha
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Health services & special order form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#102438]">
              Serviços de saúde básicos e vacinação
            </h2>
            <p className="text-sm text-[#516274]">
              Atendimento no balcão da Farmácia ECHPRO, Vila de Massinga.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
            {HEALTH_SERVICES.map((srv) => (
              <div key={srv.id} className="p-5 space-y-1.5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-base font-semibold text-[#102438]">
                    {srv.title}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-[#0A4D8C] whitespace-nowrap shrink-0">
                    {srv.fee}
                  </span>
                </div>
                <p className="text-xs text-[#1B7F5C] font-medium">{srv.schedule}</p>
                <p className="text-sm text-[#516274] leading-relaxed">{srv.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Special medication request form */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-7 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#102438]">
              Pedido de medicamento especial (sob encomenda)
            </h2>
            <p className="text-sm text-[#516274]">
              Precisa de um medicamento específico ou de cadeia de frio? Reservamos junto aos nossos
              fornecedores em Inhambane e Maputo.
            </p>
          </div>

          {reqSubmitted && (
            <div className="rounded-lg bg-[#EBF6F1] border border-[#B7E2D0] p-3.5 flex items-start gap-2.5 text-sm text-[#145E44]">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>
                Pedido registado com sucesso! A nossa equipa entrará em contacto pelo número
                indicado com preço e prazo estimado em Massinga.
              </span>
            </div>
          )}

          <form onSubmit={handleSpecialOrder} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="sp-name" className="block text-xs text-[#516274] mb-1">
                  Nome completo *
                </label>
                <input
                  id="sp-name"
                  required
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm"
                  placeholder="Seu nome"
                />
              </div>
              <div>
                <label htmlFor="sp-phone" className="block text-xs text-[#516274] mb-1">
                  Telefone / WhatsApp *
                </label>
                <input
                  id="sp-phone"
                  required
                  value={reqPhone}
                  onChange={(e) => setReqPhone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
                  placeholder="84 xxx xxxx"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sp-med" className="block text-xs text-[#516274] mb-1">
                Medicamento pretendido *
              </label>
              <input
                id="sp-med"
                required
                value={reqMed}
                onChange={(e) => setReqMed(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm"
                placeholder="Ex.: Insulina Glargina 100 UI/ml"
              />
            </div>

            <div>
              <label htmlFor="sp-notes" className="block text-xs text-[#516274] mb-1">
                Dosagem, quantidade e observações
              </label>
              <textarea
                id="sp-notes"
                rows={3}
                value={reqNotes}
                onChange={(e) => setReqNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm"
                placeholder="Indique se é uso contínuo ou urgente"
              />
            </div>

            <div>
              <label htmlFor="sp-rx" className="block text-xs text-[#516274] mb-1">
                Referência de receita (opcional)
              </label>
              <input
                id="sp-rx"
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => setReqRxName(e.target.files?.[0]?.name ?? '')}
                className="w-full text-xs text-[#516274] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#EAF2FA] file:text-[#0A4D8C] file:font-semibold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-lg bg-[#0A4D8C] hover:bg-[#083D6F] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Enviar pedido especial
            </button>
          </form>
        </div>
      </section>

      {/* Health Education Articles */}
      <section className="space-y-6">
        <div className="space-y-1 max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-[#102438]">
            Dicas de saúde e educação farmacêutica
          </h2>
          <p className="text-sm text-[#516274]">
            Conteúdo prático preparado pela equipa para a realidade de Massinga e Inhambane.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
          {HEALTH_ARTICLES.map((art) => {
            const expanded = openArticleId === art.id;
            return (
              <article key={art.id} className="p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => setOpenArticleId(expanded ? null : art.id)}
                  className="w-full flex items-start justify-between gap-4 text-left cursor-pointer"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#516274]">
                      {art.category} · {art.readTime} · {formatDatePt(art.publishedAt)}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#102438]">
                      {art.title}
                    </h3>
                    <p className="text-sm text-[#516274]">{art.summary}</p>
                  </div>
                  {expanded ? (
                    <ChevronUp className="w-5 h-5 text-[#516274] shrink-0 mt-1" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#516274] shrink-0 mt-1" />
                  )}
                </button>

                {expanded && (
                  <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-3 max-w-[70ch]">
                    {art.paragraphs.map((para, idx) => (
                      <p key={idx} className="text-sm text-[#102438] leading-relaxed">
                        {para}
                      </p>
                    ))}
                    <p className="text-xs text-[#516274] pt-1">{art.author}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Contact + WhatsApp + Map */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#102438]">
            Contacto e suporte por WhatsApp
          </h2>
          <p className="text-sm text-[#516274]">
            Fale connosco directamente para dúvidas sobre receitas, horários ou entregas em Massinga.
          </p>
          <div className="space-y-3">
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Seu nome"
              className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm"
            />
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="Seu telefone (84/85/86/87)"
              className="w-full px-3 py-2.5 rounded-lg border border-[#E2E8F0] text-sm tabular-nums"
            />
            <textarea
              rows={3}
              value={contactTopic}
              onChange={(e) => setContactTopic(e.target.value)}
              placeholder="Como podemos ajudar?"
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm"
            />
            <a
              href={contactWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#1B7F5C] hover:bg-[#15694B] text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Enviar mensagem no WhatsApp
            </a>
          </div>
          <div className="pt-3 border-t border-[#E2E8F0] text-xs text-[#516274] space-y-1">
            <p>{PHARMACY_INFO.address}</p>
            <p className="tabular-nums">{PHARMACY_INFO.phoneDisplay} · {PHARMACY_INFO.email}</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <MassingaMap heightClass="h-[400px]" />
        </div>
      </section>
    </div>
  );
}
