/**
 * Translated service pages (/ar/services, /de/services, /fr/services, /es/services).
 * English stays the default at /services with no prefix. Each language targets buyers in
 * its own markets: Arabic for the Gulf, German for DACH, French for France/Belgium/Switzerland,
 * Spanish for Spain and Latin America. Communication itself stays in English, and the pages say so.
 */

export const LOCALES = ['ar', 'de', 'fr', 'es'] as const
export type Locale = (typeof LOCALES)[number]

export function isLocale(v: string): v is Locale {
  return (LOCALES as readonly string[]).includes(v)
}

export interface LocaleUi {
  /** Name of the language in that language, for the language switcher. */
  label: string
  dir: 'ltr' | 'rtl'
  ogLocale: string
  home: string
  services: string
  hubEyebrow: string
  hubTitle: string
  hubMetaTitle: string
  hubMetaDescription: string
  hubIntro: string
  hubIntro2: string
  viewService: string
  getQuote: string
  bookCall: string
  leaveMessage: string
  emailBrief: string
  howHiringWorks: string
  /** Section headings; {name} is replaced with the service name. */
  included: string
  whoFor: string
  process: string
  stack: string
  why: string
  hireModels: string
  faq: string
  cta: string
  otherServices: string
  hubFaq: string
  hireModelsIntro: string
  hireModelsList: { title: string; body: string }[]
  whyList: string[]
  processSteps: { step: string; body: string }[]
  ctaBody: string
  languageNote: string
  englishVersion: string
  hubFaqItems: { q: string; a: string }[]
  /** Breadcrumb/JSON-LD label for the service list. */
  servicesCatalog: string
}

const AR: LocaleUi = {
  label: 'العربية',
  dir: 'rtl',
  ogLocale: 'ar_AE',
  home: 'الرئيسية',
  services: 'الخدمات',
  hubEyebrow: 'خدمات تطوير البرمجيات · فريق عن بُعد · الإمارات والسعودية والخليج',
  hubTitle: 'خدمات تطوير البرمجيات',
  hubMetaTitle: 'شركة تطوير برمجيات | فريق عن بُعد للإمارات والسعودية',
  hubMetaDescription:
    'تطوير مواقع وتطبيقات وأنظمة SaaS وشات بوت بالذكاء الاصطناعي وأتمتة n8n ولارافيل وMERN. فريق مطورين ومصممين واختبار جودة يعمل عن بُعد مع شركات الخليج.',
  hubIntro:
    'أنا عمر شعيب، مهندس برمجيات متخصص في تطوير الويب والذكاء الاصطناعي، وأقود فريقاً من المطورين ومصممي UI/UX ومهندسي اختبار الجودة. نقدم خدمات تطوير المواقع والتطبيقات وأنظمة الويب المخصصة وروبوتات المحادثة بالذكاء الاصطناعي وأتمتة الأعمال للشركات الناشئة والشركات في الإمارات والسعودية وقطر والكويت وعُمان والبحرين.',
  hubIntro2: 'اختر خدمة لمعرفة ما تشمله، والتقنيات المستخدمة، وطريقة العمل، وإجابات الأسئلة الشائعة.',
  viewService: 'عرض الخدمة ←',
  getQuote: 'اطلب عرض سعر',
  bookCall: 'احجز مكالمة',
  leaveMessage: 'أرسل رسالة',
  emailBrief: 'أرسل تفاصيل مشروعك',
  howHiringWorks: 'كيف يتم التعاقد',
  included: 'ماذا تشمل خدمات {name}',
  whoFor: 'لمن هذه الخدمة',
  process: 'كيف نعمل معاً',
  stack: 'التقنيات المستخدمة',
  why: 'لماذا تختار فريقنا',
  hireModels: 'وظّف خبراء {name} في الإمارات والسعودية والخليج',
  faq: 'الأسئلة الشائعة حول {name}',
  cta: 'ابدأ مشروع {name} الآن',
  otherServices: 'خدمات أخرى',
  hubFaq: 'الأسئلة الشائعة',
  hireModelsIntro:
    'نعمل عن بُعد مع الشركات الناشئة والوكالات والشركات في الإمارات (دبي وأبوظبي والشارقة) والسعودية (الرياض وجدة والدمام) وقطر والكويت وعُمان والبحرين. اختر طريقة التعاقد المناسبة لمشروعك:',
  hireModelsList: [
    { title: 'مشروع بسعر ثابت', body: 'نطاق عمل مكتوب وسعر محدد لكل مرحلة' },
    { title: 'مطور مخصص', body: 'مهندس يعمل على منتجك بدوام كامل بفاتورة شهرية' },
    { title: 'فريق مخصص', body: 'مطورون ومصمم ومهندس جودة كامتداد لفريقك' },
    { title: 'دعم بالساعة', body: 'إصلاحات وميزات صغيرة وصيانة بعد الإطلاق' },
  ],
  whyList: [
    'فريق متكامل: مطورون ومصممو UI/UX ومهندسو جودة تحت قيادة تقنية واحدة',
    'تتواصل مباشرة معي بصفتي المهندس المسؤول، وليس مع مدير حسابات',
    'تركيز على الإنتاج الفعلي: اختبارات وتوثيق ومراقبة، وليس مجرد نسخة تجريبية',
    'نطاق عمل مكتوب وتسعير حسب المراحل قبل بدء العمل',
    'الكود والاستضافة وبيانات الدخول ملكك من اليوم الأول',
    'نعمل من باكستان (UTC+5)، أي بفارق ساعة واحدة فقط عن الإمارات وساعتين عن السعودية',
  ],
  processSteps: [
    { step: 'مكالمة تعارف', body: 'تشرح الهدف والمستخدمين والموعد النهائي، وأطرح الأسئلة حتى تتضح المشكلة.' },
    { step: 'النطاق وعرض السعر', body: 'نطاق عمل مكتوب يحدد الميزات والمراحل والجدول الزمني وسعر كل مرحلة.' },
    { step: 'التصميم', body: 'مخططات وتصاميم للشاشات الرئيسية توافق عليها قبل بدء التطوير.' },
    { step: 'التطوير على مراحل', body: 'يُسلَّم العمل على أجزاء صغيرة يمكنك اختبارها، مع تحديثات مكتوبة منتظمة.' },
    { step: 'الاختبار', body: 'اختبار جودة واختبارات آلية لكل مرحلة لاكتشاف المشاكل قبل أن يراها المستخدمون.' },
    { step: 'الإطلاق', body: 'النشر على استضافتك وتسليم الكود وبيانات الدخول والتوثيق.' },
    { step: 'الدعم', body: 'إصلاحات وتحسينات بعد الإطلاق يتم الاتفاق عليها ضمن المشروع.' },
  ],
  ctaBody:
    'أرسل وصفاً مختصراً لما تريد بناءه والجدول الزمني وأي روابط مفيدة. سأرد بأسئلة أو بنطاق عمل مقترح وعرض سعر.',
  languageNote: 'ملاحظة: التواصل والتوثيق يتمان باللغة الإنجليزية.',
  englishVersion: 'English',
  hubFaqItems: [
    {
      q: 'ما خدمات تطوير البرمجيات التي تقدمونها؟',
      a: 'تطوير Full-Stack والواجهات الأمامية والخلفية، وتصميم UI/UX، واختبار البرمجيات، وتطوير المواقع والتطبيقات، وروبوتات المحادثة بالذكاء الاصطناعي، وأتمتة الأعمال باستخدام n8n، وتطوير لارافيل وMERN، والرؤية الحاسوبية باستخدام YOLO.',
    },
    {
      q: 'هل تعملون مع شركات في الإمارات والسعودية؟',
      a: 'نعم. نعمل عن بُعد مع شركات في الإمارات والسعودية وقطر والكويت وعُمان والبحرين. فارق التوقيت ساعة واحدة فقط مع الإمارات، لذلك تتوفر ساعات عمل مشتركة يومياً للمكالمات والمتابعة.',
    },
    {
      q: 'بأي لغة يتم التواصل؟',
      a: 'يتم التواصل والتوثيق باللغة الإنجليزية، سواء في الرسائل أو المكالمات. يمكن تصميم واجهات منتجك باللغة العربية مع دعم الكتابة من اليمين إلى اليسار.',
    },
    {
      q: 'كيف أحصل على عرض سعر؟',
      a: 'أرسل وصفاً مختصراً لما تريد بناءه والجدول الزمني. بعد مكالمة لتحديد النطاق، أرسل لك نطاق عمل مكتوباً مع تسعير لكل مرحلة.',
    },
  ],
  servicesCatalog: 'خدمات تطوير البرمجيات',
}

const DE: LocaleUi = {
  label: 'Deutsch',
  dir: 'ltr',
  ogLocale: 'de_DE',
  home: 'Startseite',
  services: 'Leistungen',
  hubEyebrow: 'SOFTWAREENTWICKLUNG · REMOTE-TEAM · DEUTSCHLAND, ÖSTERREICH, SCHWEIZ',
  hubTitle: 'Softwareentwicklung',
  hubMetaTitle: 'Softwareentwicklung Outsourcing | Remote-Team für DACH',
  hubMetaDescription:
    'Webentwicklung, App-Entwicklung, KI-Chatbots, n8n-Automatisierung, Laravel und MERN: ein Remote-Team aus Entwicklern, Designern und QA für Unternehmen in DACH.',
  hubIntro:
    'Ich bin Umar Shoaib, Full-Stack- und KI-Softwareentwickler, und leite ein Team aus Entwicklern, UI/UX-Designern und QA-Ingenieuren. Wir bieten Web- und App-Entwicklung, individuelle Software, KI-Chatbots und Prozessautomatisierung für Startups, Agenturen und Unternehmen in Deutschland, Österreich und der Schweiz.',
  hubIntro2:
    'Wählen Sie eine Leistung, um zu sehen, was enthalten ist, welche Technologien wir einsetzen, wie die Zusammenarbeit abläuft und Antworten auf häufige Fragen.',
  viewService: 'LEISTUNG ANSEHEN ↗',
  getQuote: 'ANGEBOT ANFORDERN ↗',
  bookCall: 'GESPRÄCH BUCHEN ↗',
  leaveMessage: 'NACHRICHT SENDEN',
  emailBrief: 'PROJEKTBESCHREIBUNG SENDEN ↗',
  howHiringWorks: 'SO LÄUFT DIE ZUSAMMENARBEIT',
  included: 'Was unsere {name}-Leistungen umfassen',
  whoFor: 'Für wen diese Leistung ist',
  process: 'So arbeiten wir zusammen',
  stack: 'Eingesetzte Technologien',
  why: 'Warum mit uns arbeiten',
  hireModels: '{name}-Experten für Deutschland, Österreich und die Schweiz',
  faq: 'Häufige Fragen zu {name}',
  cta: 'Starten Sie Ihr {name}-Projekt',
  otherServices: 'Weitere Leistungen',
  hubFaq: 'Häufige Fragen',
  hireModelsIntro:
    'Wir arbeiten remote mit Startups, Agenturen und Unternehmen in Deutschland, Österreich, der Schweiz und ganz Europa. Wählen Sie das passende Modell für Ihr Projekt:',
  hireModelsList: [
    { title: 'Festpreisprojekt', body: 'schriftlicher Leistungsumfang und ein Preis pro Meilenstein' },
    { title: 'Dedizierter Entwickler', body: 'ein Entwickler arbeitet in Vollzeit an Ihrem Produkt, monatliche Abrechnung' },
    { title: 'Dediziertes Team', body: 'Entwickler, Designer und QA als Erweiterung Ihres eigenen Teams' },
    { title: 'Support auf Stundenbasis', body: 'Fehlerbehebungen, kleine Features und Wartung nach dem Launch' },
  ],
  whyList: [
    'Ein vollständiges Team: Entwickler, UI/UX-Designer und QA unter einer technischen Leitung',
    'Sie sprechen direkt mit mir als Lead Engineer, nicht mit einem Account Manager',
    'Fokus auf Produktion: Tests, Dokumentation und Monitoring, nicht nur eine Demo',
    'Schriftlicher Leistungsumfang und Preise pro Meilenstein vor Projektbeginn',
    'Code, Hosting und Zugangsdaten gehören vom ersten Tag an Ihnen',
    'Remote aus Pakistan (UTC+5), mit täglicher Überschneidung zur mitteleuropäischen Arbeitszeit',
  ],
  processSteps: [
    { step: 'Erstgespräch', body: 'Sie erklären Ziel, Nutzer und Termin. Ich frage nach, bis das Problem klar ist.' },
    { step: 'Umfang und Angebot', body: 'Ein schriftlicher Umfang mit Funktionen, Meilensteinen, Zeitplan und Preis je Meilenstein.' },
    { step: 'Design', body: 'Wireframes und UI-Designs der wichtigsten Screens, von Ihnen freigegeben vor der Entwicklung.' },
    { step: 'Entwicklung in Meilensteinen', body: 'Lieferung in kleinen, testbaren Schritten mit schriftlichen Statusupdates.' },
    { step: 'Test', body: 'QA und automatisierte Tests bei jedem Meilenstein, damit Fehler vor Ihren Nutzern gefunden werden.' },
    { step: 'Launch', body: 'Deployment auf Ihr Hosting, Übergabe von Code, Zugangsdaten und Dokumentation.' },
    { step: 'Support', body: 'Fehlerbehebungen und Verbesserungen nach dem Launch, als Teil des Projekts vereinbart.' },
  ],
  ctaBody:
    'Senden Sie eine kurze Beschreibung, was Sie bauen möchten, Ihren Zeitplan und hilfreiche Links. Ich antworte mit Rückfragen oder einem Vorschlag für Umfang und Angebot.',
  languageNote: 'Hinweis: Kommunikation und Dokumentation erfolgen auf Englisch.',
  englishVersion: 'English',
  hubFaqItems: [
    {
      q: 'Welche Leistungen in der Softwareentwicklung bieten Sie an?',
      a: 'Full-Stack-, Frontend- und Backend-Entwicklung, UI/UX-Design, Softwaretests und QA, Web- und App-Entwicklung, KI-Chatbots, KI-Automatisierung mit n8n, Laravel, MERN-Stack und Computer Vision mit YOLO.',
    },
    {
      q: 'Arbeiten Sie mit Unternehmen in Deutschland, Österreich und der Schweiz?',
      a: 'Ja. Wir arbeiten remote mit Unternehmen in der DACH-Region und ganz Europa. Durch den Zeitunterschied von drei bis vier Stunden gibt es jeden Tag gemeinsame Arbeitszeit für Calls und Abstimmung.',
    },
    {
      q: 'In welcher Sprache läuft die Kommunikation?',
      a: 'Kommunikation und Dokumentation erfolgen auf Englisch, schriftlich und in Calls. Die Oberfläche Ihres Produkts kann selbstverständlich auf Deutsch umgesetzt werden.',
    },
    {
      q: 'Wie erhalte ich ein Angebot?',
      a: 'Senden Sie eine kurze Beschreibung Ihres Vorhabens und Ihres Zeitplans. Nach einem Gespräch zur Klärung des Umfangs erhalten Sie einen schriftlichen Leistungsumfang mit Preisen pro Meilenstein.',
    },
  ],
  servicesCatalog: 'Leistungen in der Softwareentwicklung',
}

const FR: LocaleUi = {
  label: 'Français',
  dir: 'ltr',
  ogLocale: 'fr_FR',
  home: 'Accueil',
  services: 'Services',
  hubEyebrow: 'DÉVELOPPEMENT LOGICIEL · ÉQUIPE À DISTANCE · FRANCE, BELGIQUE, SUISSE',
  hubTitle: 'Services de développement logiciel',
  hubMetaTitle: 'Société de développement logiciel | Équipe offshore',
  hubMetaDescription:
    'Développement web et mobile, chatbots IA, automatisation n8n, Laravel et MERN : une équipe de développeurs, designers et QA à distance.',
  hubIntro:
    'Je suis Umar Shoaib, ingénieur logiciel full-stack et IA, et je dirige une équipe de développeurs, de designers UI/UX et d’ingénieurs QA. Nous proposons le développement web et mobile, des logiciels sur mesure, des chatbots IA et l’automatisation des processus pour les startups, agences et entreprises en France, en Belgique, en Suisse, au Canada et au Maghreb.',
  hubIntro2:
    'Choisissez un service pour découvrir ce qu’il comprend, les technologies utilisées, notre méthode de travail et les réponses aux questions fréquentes.',
  viewService: 'VOIR LE SERVICE ↗',
  getQuote: 'DEMANDER UN DEVIS ↗',
  bookCall: 'RÉSERVER UN APPEL ↗',
  leaveMessage: 'ENVOYER UN MESSAGE',
  emailBrief: 'ENVOYER VOTRE CAHIER DES CHARGES ↗',
  howHiringWorks: 'COMMENT TRAVAILLER AVEC NOUS',
  included: 'Ce que comprennent nos services de {name}',
  whoFor: 'À qui s’adresse ce service',
  process: 'Notre façon de travailler',
  stack: 'Technologies utilisées',
  why: 'Pourquoi travailler avec nous',
  hireModels: 'Experts en {name} pour la France, la Belgique, la Suisse et le Canada',
  faq: 'Questions fréquentes : {name}',
  cta: 'Lancez votre projet de {name}',
  otherServices: 'Autres services',
  hubFaq: 'Questions fréquentes',
  hireModelsIntro:
    'Nous travaillons à distance avec des startups, des agences et des entreprises en France, en Belgique, en Suisse, au Luxembourg, au Canada et au Maghreb. Choisissez le mode de collaboration adapté à votre projet :',
  hireModelsList: [
    { title: 'Projet au forfait', body: 'un périmètre écrit et un prix par jalon' },
    { title: 'Développeur dédié', body: 'un ingénieur à temps plein sur votre produit, facturé au mois' },
    { title: 'Équipe dédiée', body: 'développeurs, designer et QA comme extension de votre équipe' },
    { title: 'Support à l’heure', body: 'corrections, petites fonctionnalités et maintenance après le lancement' },
  ],
  whyList: [
    'Une équipe complète : développeurs, designers UI/UX et ingénieurs QA sous une seule direction technique',
    'Vous échangez directement avec moi, l’ingénieur principal, pas avec un chargé de compte',
    'Orientation production : tests, documentation et monitoring, pas seulement une démo',
    'Périmètre écrit et prix par jalon avant le début du travail',
    'Le code, l’hébergement et les accès vous appartiennent dès le premier jour',
    'À distance depuis le Pakistan (UTC+5), avec un chevauchement quotidien avec les horaires européens',
  ],
  processSteps: [
    { step: 'Appel de découverte', body: 'Vous expliquez l’objectif, les utilisateurs et l’échéance. Je pose des questions jusqu’à ce que le besoin soit clair.' },
    { step: 'Périmètre et devis', body: 'Un périmètre écrit avec fonctionnalités, jalons, planning et prix par jalon.' },
    { step: 'Design', body: 'Wireframes et maquettes des écrans clés, validés par vous avant le développement.' },
    { step: 'Développement par jalons', body: 'Des livraisons courtes que vous pouvez tester, avec des points d’avancement écrits.' },
    { step: 'Tests', body: 'QA et tests automatisés à chaque jalon, pour détecter les problèmes avant vos utilisateurs.' },
    { step: 'Lancement', body: 'Déploiement sur votre hébergement, remise du code, des accès et de la documentation.' },
    { step: 'Support', body: 'Corrections et améliorations après le lancement, prévues dans le projet.' },
  ],
  ctaBody:
    'Envoyez une courte description de ce que vous voulez construire, votre calendrier et des liens utiles. Je réponds avec des questions ou une proposition de périmètre et un devis.',
  languageNote: 'Remarque : la communication et la documentation se font en anglais.',
  englishVersion: 'English',
  hubFaqItems: [
    {
      q: 'Quels services de développement logiciel proposez-vous ?',
      a: 'Développement full-stack, frontend et backend, design UI/UX, tests logiciels et QA, développement web et mobile, chatbots IA, automatisation IA avec n8n, Laravel, stack MERN et vision par ordinateur avec YOLO.',
    },
    {
      q: 'Travaillez-vous avec des entreprises francophones ?',
      a: 'Oui. Nous travaillons à distance avec des entreprises en France, en Belgique, en Suisse, au Canada et au Maghreb. Le décalage horaire avec l’Europe est de trois à quatre heures, ce qui laisse des heures communes chaque jour pour les appels.',
    },
    {
      q: 'Dans quelle langue se fait la communication ?',
      a: 'La communication et la documentation se font en anglais, à l’écrit comme lors des appels. L’interface de votre produit peut bien sûr être réalisée en français.',
    },
    {
      q: 'Comment obtenir un devis ?',
      a: 'Envoyez une courte description de votre projet et de votre calendrier. Après un appel pour cadrer le besoin, vous recevez un périmètre écrit avec un prix par jalon.',
    },
  ],
  servicesCatalog: 'Services de développement logiciel',
}

const ES: LocaleUi = {
  label: 'Español',
  dir: 'ltr',
  ogLocale: 'es_ES',
  home: 'Inicio',
  services: 'Servicios',
  hubEyebrow: 'DESARROLLO DE SOFTWARE · EQUIPO REMOTO · ESPAÑA Y LATINOAMÉRICA',
  hubTitle: 'Servicios de desarrollo de software',
  hubMetaTitle: 'Empresa de desarrollo de software | Equipo remoto',
  hubMetaDescription:
    'Desarrollo web y de apps, chatbots con IA, automatización con n8n, Laravel y MERN: un equipo remoto de desarrolladores, diseñadores y QA para España y Latinoamérica.',
  hubIntro:
    'Soy Umar Shoaib, ingeniero de software full-stack e IA, y dirijo un equipo de desarrolladores, diseñadores UI/UX e ingenieros de QA. Ofrecemos desarrollo web y de aplicaciones, software a medida, chatbots con IA y automatización de procesos para startups, agencias y empresas de España, México, Colombia, Argentina, Chile y el resto de Latinoamérica.',
  hubIntro2:
    'Elija un servicio para ver qué incluye, las tecnologías que usamos, cómo trabajamos y las respuestas a las preguntas más frecuentes.',
  viewService: 'VER SERVICIO ↗',
  getQuote: 'SOLICITAR PRESUPUESTO ↗',
  bookCall: 'RESERVAR UNA LLAMADA ↗',
  leaveMessage: 'ENVIAR UN MENSAJE',
  emailBrief: 'ENVIAR LA DESCRIPCIÓN DEL PROYECTO ↗',
  howHiringWorks: 'CÓMO CONTRATAR',
  included: 'Qué incluyen nuestros servicios de {name}',
  whoFor: 'Para quién es este servicio',
  process: 'Cómo trabajamos',
  stack: 'Tecnologías que usamos',
  why: 'Por qué trabajar con nosotros',
  hireModels: 'Contrate expertos en {name} para España y Latinoamérica',
  faq: 'Preguntas frecuentes sobre {name}',
  cta: 'Empiece su proyecto de {name}',
  otherServices: 'Otros servicios',
  hubFaq: 'Preguntas frecuentes',
  hireModelsIntro:
    'Trabajamos en remoto con startups, agencias y empresas de España, México, Colombia, Argentina, Chile, Perú y Estados Unidos. Elija la modalidad que mejor se adapte a su proyecto:',
  hireModelsList: [
    { title: 'Proyecto a precio cerrado', body: 'un alcance por escrito y un precio por hito' },
    { title: 'Desarrollador dedicado', body: 'un ingeniero a tiempo completo en su producto, con facturación mensual' },
    { title: 'Equipo dedicado', body: 'desarrolladores, diseñador y QA como extensión de su equipo' },
    { title: 'Soporte por horas', body: 'correcciones, pequeñas mejoras y mantenimiento tras el lanzamiento' },
  ],
  whyList: [
    'Un equipo completo: desarrolladores, diseñadores UI/UX e ingenieros de QA con un único líder técnico',
    'Habla directamente conmigo, el ingeniero principal, no con un gestor de cuentas',
    'Enfoque en producción: pruebas, documentación y monitorización, no solo una demo',
    'Alcance por escrito y precio por hito antes de empezar',
    'El código, el hosting y las credenciales son suyos desde el primer día',
    'Trabajo remoto desde Pakistán (UTC+5), con horario compartido con España cada día',
  ],
  processSteps: [
    { step: 'Llamada inicial', body: 'Usted explica el objetivo, los usuarios y el plazo. Pregunto hasta que el problema esté claro.' },
    { step: 'Alcance y presupuesto', body: 'Un alcance por escrito con funcionalidades, hitos, calendario y precio por hito.' },
    { step: 'Diseño', body: 'Wireframes y diseños de las pantallas clave, aprobados por usted antes de desarrollar.' },
    { step: 'Desarrollo por hitos', body: 'Entregas pequeñas que puede probar, con actualizaciones de avance por escrito.' },
    { step: 'Pruebas', body: 'QA y pruebas automatizadas en cada hito, para detectar errores antes que sus usuarios.' },
    { step: 'Lanzamiento', body: 'Despliegue en su hosting y entrega del código, las credenciales y la documentación.' },
    { step: 'Soporte', body: 'Correcciones y mejoras tras el lanzamiento, acordadas dentro del proyecto.' },
  ],
  ctaBody:
    'Envíe una breve descripción de lo que quiere construir, su calendario y enlaces útiles. Le respondo con preguntas o con una propuesta de alcance y presupuesto.',
  languageNote: 'Nota: la comunicación y la documentación son en inglés.',
  englishVersion: 'English',
  hubFaqItems: [
    {
      q: '¿Qué servicios de desarrollo de software ofrecen?',
      a: 'Desarrollo full-stack, frontend y backend, diseño UI/UX, pruebas de software y QA, desarrollo web y de apps, chatbots con IA, automatización con n8n, Laravel, stack MERN y visión artificial con YOLO.',
    },
    {
      q: '¿Trabajan con empresas de España y Latinoamérica?',
      a: 'Sí. Trabajamos en remoto con empresas de España y Latinoamérica. Con España hay varias horas de horario compartido cada día; con Latinoamérica coordinamos llamadas a primera hora de su mañana.',
    },
    {
      q: '¿En qué idioma es la comunicación?',
      a: 'La comunicación y la documentación son en inglés, por escrito y en llamadas. La interfaz de su producto puede estar completamente en español.',
    },
    {
      q: '¿Cómo consigo un presupuesto?',
      a: 'Envíe una breve descripción del proyecto y su calendario. Tras una llamada para definir el alcance, recibirá un alcance por escrito con precio por hito.',
    },
  ],
  servicesCatalog: 'Servicios de desarrollo de software',
}

export const UI: Record<Locale, LocaleUi> = { ar: AR, de: DE, fr: FR, es: ES }

export function fill(template: string, name: string): string {
  return template.replace('{name}', name)
}
