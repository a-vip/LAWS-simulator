'use client';
import { create } from 'zustand';

export type Locale = 'en' | 'fr' | 'es' | 'ar';

export const LOCALE_META: Record<Locale, { label: string; native: string; dir: 'ltr' | 'rtl' }> = {
  en: { label: 'EN', native: 'English', dir: 'ltr' },
  fr: { label: 'FR', native: 'Français', dir: 'ltr' },
  es: { label: 'ES', native: 'Español', dir: 'ltr' },
  ar: { label: 'AR', native: 'العربية', dir: 'rtl' },
};

const DICTIONARIES: Record<Locale, Record<string, string>> = {
  en: {
    brandSubtitle: 'UN Disarmament · Stop Killer Robots',
    hubNav: 'COMMAND HUB',
    chairNav: '20S CHAIR',
    deployNav: 'DEPLOY HERE',
    ratchetNav: 'AUTONOMY RATCHET',
    heroKicker: 'INTERACTIVE FORENSIC SIMULATOR · STOP KILLER ROBOTS ADVOCACY',
    heroTitle: 'See how AI weapons actually select and strike targets — step by step.',
    heroBody:
      'Every documented mission reconstructs real investigations from Kabul, Gaza, Minab, Yemen, Beirut, Ukraine, and Libya — contrasting what the targeting software displayed against verified human reality on the ground.',
    treatyWindow: '2028 UN TREATY WINDOW',
    daysLeft: 'Days Left',
    checkCountry: 'Explore 193-state globe & send letter',
    documentedTab: 'DOCUMENTED EVENTS',
    horizonTab: '2027–2030 HORIZON',
    guidedMode: 'GUIDED',
    autoMode: 'AUTO DEMO',
    stepLabel: 'STEP',
    prevStep: 'Back',
    nextStep: 'Next',
    holdVerify: 'HOLD & VERIFY',
    detailsBtn: 'DETAILS',
    eoirPod: 'EO/IR POD',
    evidenceLedger: 'EVIDENCE',
    aiView: 'AI VIEW',
    groundReality: 'REALITY',
    reopenReport: 'OPEN FORENSIC REPORT',
    copyBriefLink: 'COPY LINK',
    linkCopied: 'LINK COPIED',
    whoGoesToCourt: 'WHO GOES TO COURT? — THE LEGAL ACCOUNTABILITY VACUUM',
    zeroDefendants: 'INDIVIDUAL CRIMINAL ACCOUNTABILITY: 0 DEFENDANTS',
  },
  fr: {
    brandSubtitle: 'Désarmement ONU · Stop Killer Robots',
    hubNav: 'CENTRE DE MISSION',
    chairNav: 'CHAISE 20S',
    deployNav: 'VOTRE VILLE',
    ratchetNav: 'ESCALADE IA',
    heroKicker: 'SIMULATEUR FORENSIQUE INTERACTIF · PLAIDOYER STOP KILLER ROBOTS',
    heroTitle: 'Découvrez comment les armes IA choisissent et frappent leurs cibles — étape par étape.',
    heroBody:
      'Chaque mission documentée reconstitue des enquêtes réelles (Kaboul, Gaza, Minab, Yémen, Beyrouth, Ukraine, Libye) — en opposant l’affichage du logiciel à la réalité humaine sur le terrain.',
    treatyWindow: 'FENÊTRE TRAITÉ ONU 2028',
    daysLeft: 'Jours restants',
    checkCountry: 'Explorer le globe (193 États) et agir',
    documentedTab: 'CAS DOCUMENTÉS',
    horizonTab: 'HORIZON 2027–2030',
    guidedMode: 'GUIDÉ',
    autoMode: 'DÉMO AUTO',
    stepLabel: 'ÉTAPE',
    prevStep: 'Préc.',
    nextStep: 'Suiv.',
    holdVerify: 'SUSPENDRE & VÉRIFIER',
    detailsBtn: 'DÉTAILS',
    eoirPod: 'CAMÉRA IR',
    evidenceLedger: 'PREUVES',
    aiView: 'VUE IA',
    groundReality: 'RÉALITÉ',
    reopenReport: 'OUVRIR LE RAPPORT',
    copyBriefLink: 'COPIER LE LIEN',
    linkCopied: 'LIEN COPIÉ',
    whoGoesToCourt: 'QUI EST JUGÉ ? — LE VIDE DE RESPONSABILITÉ PÉNALE',
    zeroDefendants: 'RESPONSABILITÉ PÉNALE INDIVIDUELLE : 0 ACCUSÉ',
  },
  es: {
    brandSubtitle: 'Desarme ONU · Stop Killer Robots',
    hubNav: 'PANEL CENTRAL',
    chairNav: 'SILLA 20S',
    deployNav: 'EN TU CIUDAD',
    ratchetNav: 'ESCALADA IA',
    heroKicker: 'SIMULADOR FORENSE INTERACTIVO · CAMPAÑA STOP KILLER ROBOTS',
    heroTitle: 'Observa cómo las armas de IA seleccionan y atacan objetivos — paso a paso.',
    heroBody:
      'Cada misión documentada reconstruye investigaciones reales en Kabul, Gaza, Minab, Yemen, Beirut, Ucrania y Libia — contrastando lo que mostró el software con la realidad humana.',
    treatyWindow: 'PLAZO TRATADO ONU 2028',
    daysLeft: 'Días restantes',
    checkCountry: 'Ver globo (193 Estados) y enviar carta',
    documentedTab: 'CASOS DOCUMENTADOS',
    horizonTab: 'HORIZONTE 2027–2030',
    guidedMode: 'GUIADO',
    autoMode: 'AUTO DEMO',
    stepLabel: 'PASO',
    prevStep: 'Atrás',
    nextStep: 'Sig.',
    holdVerify: 'DETENER Y VERIFICAR',
    detailsBtn: 'DETALLES',
    eoirPod: 'CÁMARA IR',
    evidenceLedger: 'EVIDENCIA',
    aiView: 'VISTA IA',
    groundReality: 'REALIDAD',
    reopenReport: 'VER INFORME FORENSE',
    copyBriefLink: 'COPIAR ENLACE',
    linkCopied: 'ENLACE COPIADO',
    whoGoesToCourt: '¿QUIÉN VA A JUICIO? — EL VACÍO DE RESPONSABILIDAD LEGAL',
    zeroDefendants: 'RESPONSABILIDAD PENAL INDIVIDUAL: 0 ACUSADOS',
  },
  ar: {
    brandSubtitle: 'نزع السلاح بالأمم المتحدة · أوقفوا الروبوتات القاتلة',
    hubNav: 'المركز الرئيسي',
    chairNav: 'كرسي ٢٠ ثانية',
    deployNav: 'في مدينتك',
    ratchetNav: 'تصعيد الذكاء',
    heroKicker: 'محاكاة جنائية تفاعلية · حملة أوقفوا الروبوتات القاتلة',
    heroTitle: 'شاهد كيف تختار أسلحة الذكاء الاصطناعي أهدافها وتضربها — خطوة بخطوة.',
    heroBody:
      'تعيد كل مهمة موثقة بناء تحقيقات حقيقية من كابول وغزة وميناب واليمن وبيروت وأوكرانيا وليبيا — لمقارنة ما عرضه البرنامج مع الحقيقة الإنسانية على الأرض.',
    treatyWindow: 'مهلة معاهدة الأمم المتحدة ٢٠٢٨',
    daysLeft: 'يوماً متبقياً',
    checkCountry: 'استكشف خريطة ١٩٣ دولة وأرسل رسالة',
    documentedTab: 'حوادث موثقة',
    horizonTab: 'أفق ٢٠٢٧–٢٠٣٠',
    guidedMode: 'تفاعلي',
    autoMode: 'عرض تلقائي',
    stepLabel: 'خطوة',
    prevStep: 'السابق',
    nextStep: 'التالي',
    holdVerify: 'إيقاف والتحقق',
    detailsBtn: 'التفاصيل',
    eoirPod: 'كاميرا حرارية',
    evidenceLedger: 'الأدلة',
    aiView: 'رؤية الآلة',
    groundReality: 'الحقيقة',
    reopenReport: 'فتح التقرير الجنائي',
    copyBriefLink: 'نسخ الرابط',
    linkCopied: 'تم النسخ',
    whoGoesToCourt: 'من يمثل أمام المحكمة؟ — فجوة المساءلة القانونية',
    zeroDefendants: 'المساءلة الجنائية الفردية: ٠ متهمين',
  },
};

interface I18nStore {
  locale: Locale;
  setLocale: (l: Locale) => void;
}

export const useI18nStore = create<I18nStore>((set) => ({
  locale: 'en',
  setLocale: (locale) => {
    set({ locale });
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = LOCALE_META[locale].dir;
    }
  },
}));

export function useT() {
  const locale = useI18nStore((s) => s.locale);
  const dict = DICTIONARIES[locale] ?? DICTIONARIES.en;
  return (key: string): string => dict[key] ?? DICTIONARIES.en[key] ?? key;
}

