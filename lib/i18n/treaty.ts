import type { CountryTreatyRecord, UnRegion } from '../engine/treatyData';
import { getLocalizedCountryName, type Locale } from '../i18n';

export function getLocalizedRegion(region: UnRegion, locale: Locale): string {
  if (locale === 'en') return region;
  const map: Record<Exclude<Locale, 'en'>, Record<UnRegion, string>> = {
    fr: {
      Africa: 'Afrique',
      'Asia-Pacific': 'Asie-Pacifique',
      'Eastern Europe': 'Europe orientale',
      'Latin America & Caribbean': 'Amérique latine & Caraïbes',
      'Western Europe & Others': 'Europe occ. & autres',
    },
    es: {
      Africa: 'África',
      'Asia-Pacific': 'Asia-Pacífico',
      'Eastern Europe': 'Europa Oriental',
      'Latin America & Caribbean': 'América Latina y el Caribe',
      'Western Europe & Others': 'Europa Occ. y otros',
    },
    ar: {
      Africa: 'أفريقيا',
      'Asia-Pacific': 'آسيا والمحيط الهادئ',
      'Eastern Europe': 'أوروبا الشرقية',
      'Latin America & Caribbean': 'أمريكا اللاتينية والكاريبي',
      'Western Europe & Others': 'أوروبا الغربية وغيرها',
    },
  };
  return map[locale][region] ?? region;
}

export function getLocalizedPolicyNote(c: CountryTreatyRecord, locale: Locale): string {
  if (locale === 'en') return c.positionNote;
  const name = getLocalizedCountryName(c.code, c.name, locale);
  if (locale === 'fr') {
    if (c.position === 'AGAINST') {
      return `${name} s\u2019oppose à un traité juridiquement contraignant sur les systèmes d\u2019armes létaux autonomes (vote ${c.unga2026Vote === 'NO' ? 'CONTRE' : c.unga2026Vote === 'ABSTAIN' ? 'ABSTENTION' : 'POUR'} sur A/C.1/81/L.37 en oct. 2026) et privilégie des cadres volontaires ou le maintien du statu quo à la CCAC.`;
    }
    if (c.position === 'NEUTRAL') {
      return c.usPolDecl
        ? `${name} a soutenu la Déclaration politique volontaire sur l\u2019IA militaire responsable et voté en faveur du dialogue à l\u2019ONU, sans encore s\u2019engager pour un traité contraignant d\u2019interdiction.`
        : `${name} participe aux discussions multilatérales sur la gouvernance de l\u2019IA militaire sans encore soutenir un traité contraignant d\u2019interdiction.`;
    }
    if (c.position === 'MIXED') {
      return c.unga2026Vote === 'ABSTAIN'
        ? `${name} s\u2019est abstenu lors du vote d\u2019octobre 2026 à la Première Commission (A/C.1/81/L.37) et maintient une position conditionnelle vis-à-vis des interdictions contraignantes.`
        : `${name} adopte une position conditionnelle équilibrant modernisation militaire et respect du droit international humanitaire.`;
    }
    return c.region === 'Latin America & Caribbean'
      ? `${name} soutient la dynamique du Communiqué de Belén (33 États) réclamant d\u2019urgence un traité international juridiquement contraignant comportant interdictions et réglementations.`
      : c.region === 'Africa'
      ? `${name} s\u2019aligne sur les principes de désarmement du Groupe africain demandant un instrument juridique contraignant garantissant un contrôle humain significatif.`
      : `${name} soutient les résolutions de l\u2019Assemblée générale de l\u2019ONU (79/62 et L.37 d\u2019octobre 2026) en faveur de règles juridiquement contraignantes sur les armes autonomes.`;
  }
  if (locale === 'es') {
    if (c.position === 'AGAINST') {
      return `${name} se opone a un tratado jurídicamente vinculante sobre armas autónomas letales (voto ${c.unga2026Vote === 'NO' ? 'NO' : c.unga2026Vote === 'ABSTAIN' ? 'ABSTENCIÓN' : 'SÍ'} en A/C.1/81/L.37 en oct. 2026) y prioriza normas voluntarias o bloquea el consenso en la CCAC.`;
    }
    if (c.position === 'NEUTRAL') {
      return c.usPolDecl
        ? `${name} respaldó la Declaración Política voluntaria sobre IA militar responsable y votó a favor del diálogo en la ONU, pero aún no respalda un tratado vinculante de prohibición.`
        : `${name} participa en los debates multilaterales sobre IA militar sin comprometerse aún con una prohibición jurídicamente vinculante.`;
    }
    if (c.position === 'MIXED') {
      return c.unga2026Vote === 'ABSTAIN'
        ? `${name} se abstuvo en la votación de octubre de 2026 en la Primera Comisión (A/C.1/81/L.37) y mantiene una postura cautelosa o condicional frente a prohibiciones vinculantes.`
        : `${name} mantiene una posición condicional que equilibra modernización militar con apoyo al derecho internacional humanitario.`;
    }
    return c.region === 'Latin America & Caribbean'
      ? `${name} respalda el impulso del Comunicado de Belén (33 Estados) que exige con urgencia un tratado internacional vinculante con prohibiciones y regulaciones sobre armas autónomas.`
      : c.region === 'Africa'
      ? `${name} se alinea con los principios de desarme del Grupo Africano exigiendo un instrumento vinculante que garantice el control humano significativo.`
      : `${name} respalda las resoluciones de la Asamblea General de la ONU (79/62 y L.37 de oct. 2026) para negociar normas vinculantes sobre armas autónomas letales.`;
  }
  // Arabic
  if (c.position === 'AGAINST') {
    return `تعارض ${name} إبرام معاهدة دولية ملزمة قانونياً بشأن الأسلحة المستقلة الفتاكة (صوّتت ${c.unga2026Vote === 'NO' ? 'ضد' : c.unga2026Vote === 'ABSTAIN' ? 'بالامتناع' : 'مع'} قرار A/C.1/81/L.37 في أكتوبر ٢٠٢٦) وتفضّل إعلانات طوعية غير ملزمة.`;
  }
  if (c.position === 'NEUTRAL') {
    return c.usPolDecl
      ? `أيّدت ${name} الإعلان السياسي الطوعي بشأن الاستخدام المسؤول للذكاء الاصطناعي العسكري وشاركت في الحوار الأممي دون الالتزام بعد بمعاهدة حظر ملزمة قانونياً.`
      : `تشارك ${name} في المداولات الدولية حول حوكمة الذكاء الاصطناعي العسكري دون إعلان دعم صريح لمعاهدة حظر ملزمة حتى الآن.`;
  }
  if (c.position === 'MIXED') {
    return c.unga2026Vote === 'ABSTAIN'
      ? `امتنعت ${name} عن التصويت في اللجنة الأولى بالأمم المتحدة (أكتوبر ٢٠٢٦ — A/C.1/81/L.37) وتتبنّى موقفاً مشروطاً تجاه القيود الملزمة.`
      : `تتبنّى ${name} موقفاً مشروطاً يوازن بين التحديث الدفاعي والالتزام بالقانون الدولي الإنساني.`;
  }
  return c.region === 'Latin America & Caribbean'
    ? `تؤيّد ${name} بيان بيلين الإقليمي (٣٣ دولة) الداعي إلى التفاوض العاجل على معاهدة دولية ملزمة قانونياً تتضمن حظراً وضوابط للأسلحة المستقلة.`
    : c.region === 'Africa'
    ? `تنسجم ${name} مع مبادئ المجموعة الأفريقية الداعية إلى صك قانوني ملزم يضمن الرقابة البشرية الفعلية على استخدام القوة.`
    : `تدعم ${name} قرارات الجمعية العامة للأمم المتحدة (79/62 وقرار L.37 في أكتوبر ٢٠٢٦) الهادفة لوضع قواعد قانونية ملزمة للأسلحة المستقلة الفتاكة.`;
}

export function generateLocalizedAdvocacyLetter(
  country: CountryTreatyRecord,
  locale: Locale,
  englishGenerator: (c: CountryTreatyRecord, s?: string, l?: string, a?: string) => string,
  scenarioTitle?: string,
  applicableLaw?: string,
  advocacyAsk?: string
): string {
  if (locale === 'en') {
    return englishGenerator(country, scenarioTitle, applicableLaw, advocacyAsk);
  }
  const name = getLocalizedCountryName(country.code, country.name, locale);
  if (locale === 'fr') {
    const scenarioLine = scenarioTitle
      ? `J\u2019ai récemment examiné une reconstitution documentée de « ${scenarioTitle} » (sim.sovdash.com), qui met en évidence de graves manquements au ${applicableLaw || 'Droit international humanitaire'}.`
      : 'Les conflits récents à Gaza, en Ukraine, au Liban, à Minab, au Yémen et à Kaboul démontrent que les systèmes de ciblage par IA et les munitions autonomes dépassent déjà le droit international.';
    const ask =
      country.position === 'PRO'
        ? `Je salue le soutien de ${name} aux Nations Unies en faveur de règles juridiquement contraignantes. À l\u2019approche de l\u2019échéance 2026–2028 de la CCAC, j\u2019exhorte votre délégation à rejeter de simples déclarations volontaires et, en cas de blocage par consensus à Genève, à soutenir un processus diplomatique indépendant inspiré des traités d\u2019Ottawa et d\u2019Oslo.`
        : country.position === 'AGAINST'
        ? `Je suis profondément préoccupé(e) par l\u2019opposition de ${name} à un traité contraignant sur les systèmes d\u2019armes létaux autonomes. Les directives internes et déclarations non contraignantes n\u2019ont empêché ni les listes d\u2019exécution automatisées ni les erreurs catastrophiques. J\u2019exhorte ${name} à cesser son blocage et à soutenir des interdictions juridiquement contraignantes.`
        : `Si ${name} participe aux discussions sur l\u2019IA militaire responsable, des lignes directrices volontaires ne suffisent pas contre le biais d\u2019automatisation et le vide de responsabilité pénale. J\u2019exhorte ${name} à rejoindre la majorité de plus de 160 États appelant à un traité contraignant à deux niveaux.`;
    return `À l\u2019attention de : Ministère des Affaires étrangères / Mission permanente (${name})
Objet : Action urgente — Traité ONU juridiquement contraignant sur les armes autonomes (2026–2028)

Madame, Monsieur le Représentant,

${scenarioLine}

${ask}

Le 29 octobre 2026, 163 États à la Première Commission de l\u2019ONU (A/C.1/81/L.37) ont réaffirmé l\u2019urgence d\u2019un cadre juridique international, après la résolution 79/62 (166–3–15). Le Secrétaire général de l\u2019ONU et le CICR appellent les États à conclure des interdictions et réglementations contraignantes avant une prolifération irréversible.

Veuillez agréer l\u2019expression de ma haute considération,
[Votre nom]
[Votre ville]

— Généré via LAWS-SIM (sim.sovdash.com) · Sources vérifiées : UNODA / CICR / Bibliothèque numérique de l\u2019ONU`;
  }

  if (locale === 'es') {
    const scenarioLine = scenarioTitle
      ? `Recientemente revisé la reconstrucción documentada de «${scenarioTitle}» (sim.sovdash.com), que evidencia graves incumplimientos del ${applicableLaw || 'Derecho Internacional Humanitario'}.`
      : 'Los conflictos activos en Gaza, Ucrania, Líbano, Minab, Yemen y Kabul demuestran que los sistemas de selección de objetivos con IA y las municiones autónomas ya superan el derecho internacional.';
    const ask =
      country.position === 'PRO'
        ? `Reconozco el liderazgo de ${name} en la ONU a favor de normas jurídicamente vinculantes. Ante la ventana negociadora 2026–2028 de la CCAC, insto a su delegación a rechazar declaraciones meramente voluntarias y, si el veto por consenso bloquea Ginebra nuevamente, a impulsar un tratado independiente siguiendo los precedentes de Ottawa y Oslo.`
        : country.position === 'AGAINST'
        ? `Expreso mi profunda preocupación por la oposición de ${name} a un tratado vinculante sobre armas autónomas letales. Las declaraciones políticas no vinculantes no han impedido listas masivas automatizadas ni errores catastróficos. Insto a ${name} a poner fin a su bloqueo y apoyar prohibiciones vinculantes.`
        : `Aunque ${name} participa en debates sobre IA militar responsable, las directrices voluntarias no impiden el sesgo de automatización ni el vacío de responsabilidad penal. Insto a ${name} a sumarse a la mayoría de más de 160 Estados que exigen un tratado vinculante de dos niveles.`;
    return `Para: Ministerio de Relaciones Exteriores / Misión Permanente (${name})
Asunto: Acción urgente — Tratado vinculante de la ONU sobre armas autónomas (2026–2028)

Estimado/a Representante:

${scenarioLine}

${ask}

El 29 de octubre de 2026, 163 Estados en la Primera Comisión de la ONU (A/C.1/81/L.37) reafirmaron la urgencia de normas jurídicas internacionales, tras la Resolución 79/62 (166–3–15). Tanto el Secretario General de la ONU como el CICR han pedido prohibiciones y regulaciones vinculantes antes de que la proliferación sea irreversible.

Atentamente,
[Tu nombre]
[Tu ciudad]

— Generado mediante LAWS-SIM (sim.sovdash.com) · Fuentes verificadas: UNODA / CICR / Biblioteca Digital de la ONU`;
  }

  // Arabic
  const scenarioLine = scenarioTitle
    ? `اطّلعت مؤخراً على محاكاة موثّقة لواقعة «${scenarioTitle}» (sim.sovdash.com)، والتي تُظهر انتهاكات جسيمة لـ ${applicableLaw || 'القانون الدولي الإنساني'}.`
    : 'تُثبت النزاعات الجارية في غزة وأوكرانيا ولبنان وميناب واليمن وكابول أن منظومات الاستهداف بالذكاء الاصطناعي والذخائر المستقلة باتت تسبق القانون الدولي.';
  const ask =
    country.position === 'PRO'
      ? `أشيد بدعم ${name} في الأمم المتحدة لوضع قواعد قانونية ملزمة للأسلحة المستقلة الفتاكة. ومع نافذة مفاوضات ٢٠٢٦–٢٠٢٨، أحثّ وفدكم على رفض الإعلانات الطوعية المخفّفة، ودعم مسار تفاوضي مستقل على غرار معاهدتي أوتاوا وأوسلو إذا تعطّل الإجماع في جنيف مجدداً.`
      : country.position === 'AGAINST'
      ? `أعرب عن قلقي البالغ إزاء معارضة ${name} لمعاهدة ملزمة قانونياً بشأن الأسلحة المستقلة الفتاكة. لم تمنع الإعلانات السياسية غير الملزمة قوائم القتل الآلية ولا الأخطاء الكارثية. أحثّ ${name} على إنهاء عرقلتها ودعم حظر ملزم قانونياً.`
      : `رغم مشاركة ${name} في نقاشات الاستخدام المسؤول للذكاء الاصطناعي العسكري، فإن الإرشادات الطوعية لا تمنع انحياز الأتمتة ولا فجوة المساءلة الجنائية. أحثّ ${name} على الانضمام إلى أغلبية تزيد على ١٦٠ دولة تطالب بمعاهدة ملزمة من مستويين.`;
  return `إلى: وزارة الخارجية والبعثة الدائمة لدى الأمم المتحدة (${name})
الموضوع: تحرّك عاجل — معاهدة أممية ملزمة قانونياً بشأن الأسلحة المستقلة (٢٠٢٦–٢٠٢٨)

سعادة الممثل الموقّر،

${scenarioLine}

${ask}

في ٢٩ أكتوبر ٢٠٢٦، أكّدت ١٦٣ دولة في اللجنة الأولى للجمعية العامة للأمم المتحدة (A/C.1/81/L.37) الضرورة العاجلة لقواعد قانونية دولية، عقب القرار 79/62 (١٦٦–٣–١٥). ويدعو الأمين العام للأمم المتحدة واللجنة الدولية للصليب الأحمر إلى إبرام حظر وضوابط ملزمة قبل انتشار لا رجعة فيه.

مع خالص الاحترام،
[اسمك]
[مدينتك]

— أُعدّ عبر محاكي LAWS-SIM (sim.sovdash.com) · المصادر الموثّقة: UNODA / ICRC / مكتبة الأمم المتحدة الرقمية`;
}
