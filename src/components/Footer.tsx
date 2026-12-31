import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { LANGUAGE_LABELS, PHARMACY_INFO, TRANSLATIONS } from '../i18n';
import { buildWhatsAppUrl } from '../services/storage';
import type { Language, PageView } from '../types';

interface FooterProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onNavigate: (view: PageView) => void;
}

export function Footer({ language, onLanguageChange, onNavigate }: FooterProps) {
  const t = TRANSLATIONS[language];
  const whatsappUrl = buildWhatsAppUrl(
    'Olá Farmácia ECHPRO! Gostaria de falar com a equipa em Massinga.',
  );

  return (
    <footer className="bg-white border-t border-[#E2E8F0] mt-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-3">
          <p className="font-display text-lg font-bold text-[#0A4D8C]">
            {PHARMACY_INFO.name}
          </p>
          <p className="text-sm text-[#516274] leading-relaxed">
            {t.footer.tagline}
          </p>
          <div className="flex items-center gap-2 pt-2">
            {(['pt', 'git', 'en'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onLanguageChange(lang)}
                className={`text-xs transition-colors cursor-pointer ${
                  language === lang
                    ? 'font-semibold text-[#0A4D8C] underline underline-offset-4'
                    : 'text-[#516274] hover:text-[#102438]'
                }`}
              >
                {LANGUAGE_LABELS[lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-[#102438]">{t.footer.linksTitle}</p>
          <ul className="space-y-2 text-sm text-[#516274]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-[#0A4D8C] transition-colors cursor-pointer"
              >
                {t.nav.home}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="hover:text-[#0A4D8C] transition-colors cursor-pointer"
              >
                {t.nav.catalog}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="hover:text-[#0A4D8C] transition-colors cursor-pointer"
              >
                {t.nav.services}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="hover:text-[#0A4D8C] transition-colors cursor-pointer"
              >
                {t.nav.account}
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-[#102438]">{t.footer.contactTitle}</p>
          <ul className="space-y-2.5 text-sm text-[#516274]">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#0A4D8C] shrink-0 mt-0.5" />
              <span>
                {PHARMACY_INFO.address}, {PHARMACY_INFO.district}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#0A4D8C] shrink-0" />
              <a
                href={`tel:${PHARMACY_INFO.phoneRaw}`}
                className="hover:text-[#0A4D8C] tabular-nums"
              >
                {PHARMACY_INFO.phoneDisplay}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#0A4D8C] shrink-0" />
              <a
                href={`mailto:${PHARMACY_INFO.email}`}
                className="hover:text-[#0A4D8C] break-all"
              >
                {PHARMACY_INFO.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#1B7F5C] shrink-0" />
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#1B7F5C] hover:underline"
              >
                WhatsApp Business
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-[#102438]">{t.footer.hoursTitle}</p>
          <p className="text-sm text-[#516274] leading-relaxed">
            {PHARMACY_INFO.hoursWeekday}
          </p>
          <p className="text-sm text-[#516274] leading-relaxed">
            {PHARMACY_INFO.hoursSunday}
          </p>
          <p className="text-xs text-[#516274] pt-1">
            Pagamentos: M-Pesa · e-Mola · Transferência · Na entrega
          </p>
        </div>
      </div>

      <div className="border-t border-[#E2E8F0] bg-[#F7F9FB]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#516274]">
          <span>{t.footer.rights}</span>
          <span>Aviso: Medicamentos com receita são dispensados apenas com prescrição médica válida.</span>
        </div>
      </div>
    </footer>
  );
}
