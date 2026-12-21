import type { LocalizedServices } from './types'

/** German service pages, written for buyers in Germany, Austria and Switzerland. */
export const SERVICES_DE: LocalizedServices = {
  'full-stack-development': {
    name: 'Full-Stack-Entwicklung',
    metaTitle: 'Full-Stack-Entwickler beauftragen | Remote-Team für DACH',
    metaDescription:
      'Ein Full-Stack-Team für Ihre Web-App, SaaS oder Ihr KI-Produkt: Design, Frontend, Backend, QA und Launch. Remote, mit Meilensteinpreisen, für Unternehmen in DACH.',
    h1: 'Full-Stack-Entwicklung',
    summary: 'Ein Team für Design, Frontend, Backend, APIs, Tests und Deployment.',
    intro: [
      'Full-Stack-Entwicklung umfasst jede Ebene eines Softwareprodukts: UI/UX-Design, das Frontend, das Backend mit seinen APIs, die Datenbank, Tests und Deployment. Ich leite ein Team aus Entwicklern, Designern und QA-Ingenieuren, das Ihr Produkt durch alle diese Phasen führt. Sie haben ein verantwortliches Team statt mehrerer Freelancer, die Sie koordinieren müssen.',
      'Wir entwickeln Webanwendungen, SaaS-Plattformen, Dashboards, App-Backends und KI-Funktionen mit Laravel, dem MERN-Stack, Next.js und Python, remote für Startups und Unternehmen in Deutschland, Österreich und der Schweiz.',
    ],
    whoFor: [
      'Gründer, die ein Team für Design, Entwicklung und Launch suchen',
      'Unternehmen, die ein dediziertes Entwicklerteam ohne Festanstellung brauchen',
      'Agenturen, die einen zuverlässigen White-Label-Entwicklungspartner suchen',
      'Produkte, bei denen Design, Entwicklung und QA eng zusammenarbeiten müssen',
    ],
    includes: [
      { title: 'UI/UX-Design', body: 'Nutzerforschung, Wireframes, Figma-Prototypen und ein Designsystem als Grundlage für das Frontend.' },
      { title: 'Frontend-Entwicklung', body: 'Responsive Oberflächen mit React und Next.js, schnell, barrierearm und pixelgenau.' },
      { title: 'Backend- und API-Entwicklung', body: 'Backends mit Laravel, Node.js und Python mit sicheren, dokumentierten REST-APIs.' },
      { title: 'Datenbankarchitektur', body: 'MySQL-, PostgreSQL- oder MongoDB-Schemas, Indizes und Migrationen, die mitwachsen.' },
      { title: 'Tests und QA', body: 'Automatisierte Unit-, API- und End-to-End-Tests sowie manuelle QA vor jedem Release.' },
      { title: 'DevOps und Wartung', body: 'Docker, CI/CD, Cloud-Hosting, Monitoring, Backups und Support nach dem Launch.' },
    ],
    faq: [
      {
        q: 'Was ist Full-Stack-Entwicklung?',
        a: 'Die Entwicklung eines kompletten Softwareprodukts aus einer Hand: Design, Frontend, Backend, APIs, Datenbank, Tests und Deployment durch ein Team, das für das Ergebnis verantwortlich ist.',
      },
      {
        q: 'Was kostet die Entwicklung einer Webanwendung?',
        a: 'Das hängt von Funktionsumfang, Integrationen und Zeitplan ab. Nach einem Gespräch erhalten Sie einen schriftlichen Leistungsumfang mit Preis pro Meilenstein, sodass die Kosten vor Projektbeginn feststehen.',
      },
      {
        q: 'Kann ich einen dedizierten Full-Stack-Entwickler oder ein ganzes Team beauftragen?',
        a: 'Ja. Sie können ein Festpreisprojekt, einen dedizierten Entwickler in Vollzeit oder ein komplettes Team aus Entwicklern, Designer und QA als Erweiterung Ihres Teams wählen.',
      },
    ],
    keywords: [
      'Full-Stack-Entwickler beauftragen',
      'Softwareentwicklung Outsourcing',
      'Full-Stack-Entwicklung Agentur',
      'Entwicklerteam mieten',
      'Offshore Softwareentwicklung',
      'individuelle Softwareentwicklung',
    ],
  },

  'frontend-development': {
    name: 'Frontend-Entwicklung',
    metaTitle: 'Frontend-Entwickler beauftragen | React & Next.js',
    metaDescription:
      'React- und Next.js-Frontends aus Ihren Figma-Designs, schnelle Dashboards und Core-Web-Vitals-Optimierung. Remote-Frontend-Team für Unternehmen in DACH.',
    h1: 'Frontend-Entwicklung',
    summary: 'React- und Next.js-Oberflächen aus Figma, Dashboards und Core-Web-Vitals-Optimierung.',
    intro: [
      'Frontend-Entwicklung macht aus Designs schnelle, responsive Oberflächen, die Ihre Nutzer tatsächlich bedienen. Mein Team setzt Figma-Designs in React und Next.js um, bindet sie an Ihre APIs an und optimiert sie für Geschwindigkeit, Barrierefreiheit und Sichtbarkeit in Suchmaschinen.',
      'Wir bauen mehrsprachige Oberflächen, Dashboards und SEO-fähige Websites, die auch auf dem Smartphone schnell laden.',
    ],
    whoFor: [
      'Startups mit fertigen Designs, die ein produktionsreifes Frontend brauchen',
      'Backend-Teams, die ein starkes React- oder Next.js-Frontend benötigen',
      'Unternehmen mit langsamer, veralteter oder mobil fehlerhafter Website',
      'SaaS-Produkte, die ein klareres und schnelleres Dashboard brauchen',
    ],
    includes: [
      { title: 'Figma zu React und Next.js', body: 'Pixelgenaue Umsetzung Ihres Designs als wiederverwendbare Komponenten.' },
      { title: 'Web-App- und Dashboard-Oberflächen', body: 'Admin-Bereiche, Reports, Datentabellen und komplexe Formulare.' },
      { title: 'SEO-fähige Next.js-Websites', body: 'Serverseitiges Rendering, saubere Metadaten und strukturierte Daten.' },
      { title: 'Performance und Core Web Vitals', body: 'Kürzere Ladezeiten und bessere Werte in Google, besonders mobil.' },
      { title: 'Barrierefreiheit', body: 'Bedienbar per Tastatur und Screenreader nach WCAG, wichtig für das BFSG.' },
      { title: 'API-Anbindung', body: 'Anbindung an Ihr Backend mit State-Management, Authentifizierung und Fehlerbehandlung.' },
    ],
    faq: [
      {
        q: 'Was umfasst Frontend-Entwicklung?',
        a: 'Die Umsetzung von Designs in React oder Next.js, Dashboards, die Anbindung an APIs sowie die Optimierung von Geschwindigkeit, Barrierefreiheit und SEO.',
      },
      {
        q: 'Können Sie meine Figma-Designs in Code umsetzen?',
        a: 'Ja. Wir setzen Figma-Designs als responsive React-Komponenten um und ergänzen Zustände, die im Design oft fehlen, etwa Laden, Fehler und leere Ansichten.',
      },
      {
        q: 'Können Sie meine bestehende Website schneller machen?',
        a: 'Ja. Wir messen zuerst die Core Web Vitals, finden die größten Bremsen und beheben sie nach Wirkung, etwa Bilder, Skripte, Schriften und Rendering.',
      },
    ],
    keywords: [
      'Frontend-Entwickler beauftragen',
      'React-Entwickler',
      'Next.js-Agentur',
      'Figma zu React',
      'Core Web Vitals optimieren',
      'barrierefreie Website',
    ],
  },

  'backend-development': {
    name: 'Backend-Entwicklung',
    metaTitle: 'Backend-Entwickler beauftragen | APIs & Systeme für DACH',
    metaDescription:
      'Sichere REST-APIs, Datenbanken, Authentifizierung, Queues und Integrationen mit Laravel, Node.js und Python. Remote-Backend-Team für Unternehmen in DACH.',
    h1: 'Backend-Entwicklung',
    summary: 'Sichere REST-APIs, Datenbanken, Authentifizierung, Queues und skalierbare Integrationen.',
    intro: [
      'Backend-Entwicklung baut die Serverseite einer Anwendung: APIs, Geschäftslogik, Datenbank, Authentifizierung, Hintergrundjobs und Integrationen, auf die jede Web- und Mobile-App angewiesen ist. Backend ist mein Kernbereich, und mein Team entwickelt sichere, getestete und dokumentierte Backends mit Laravel, Node.js und Python.',
      'Wir verbinden Ihre Systeme mit Zahlungsanbietern, CRM, ERP und weiteren Diensten und legen das Backend so an, dass es nach dem Launch mitwächst.',
    ],
    whoFor: [
      'Mobile- und Frontend-Teams, die eine zuverlässige API brauchen',
      'Produkte mit langsamem, unsicherem oder schwer änderbarem Backend',
      'Unternehmen, die mehrere Systeme über APIs verbinden',
      'Startups, die ein Backend brauchen, das über den Launch hinaus skaliert',
    ],
    includes: [
      { title: 'REST-API-Entwicklung', body: 'Versionierte, dokumentierte APIs für Web- und Mobile-Apps.' },
      { title: 'Datenbankdesign und -optimierung', body: 'Datenmodell, Indizes und schnellere Abfragen.' },
      { title: 'Authentifizierung und Sicherheit', body: 'Login, Rollen, Berechtigungen und Schutz vor gängigen Schwachstellen, DSGVO-bewusst.' },
      { title: 'Queues und Hintergrundjobs', body: 'E-Mails, Reports und rechenintensive Aufgaben, ohne die App zu verlangsamen.' },
      { title: 'Integrationen von Drittanbietern', body: 'Zahlungen, E-Mail, CRM, ERP und beliebige externe APIs.' },
      { title: 'Skalierung und Wartung', body: 'Monitoring, Caching und Performance-Tuning bei wachsender Last.' },
    ],
    faq: [
      {
        q: 'Was ist Backend-Entwicklung?',
        a: 'Die Entwicklung des Servers hinter einer Anwendung: APIs, Geschäftslogik, Datenbank, Authentifizierung und Integrationen. Nutzer sehen es nicht, aber es bestimmt Geschwindigkeit und Sicherheit.',
      },
      {
        q: 'Können Sie eine API für meine Mobile-App bauen?',
        a: 'Ja. Wir bauen dokumentierte REST-APIs für iOS-, Android- und React-Native-Apps, inklusive Authentifizierung, Push-Benachrichtigungen und Admin-Panel.',
      },
      {
        q: 'Können Sie ein bestehendes Backend reparieren oder skalieren?',
        a: 'Ja. Wir prüfen zuerst Code, Performance und Sicherheit und liefern einen schriftlichen, priorisierten Plan, bevor wir etwas ändern.',
      },
    ],
    keywords: [
      'Backend-Entwickler beauftragen',
      'API-Entwicklung',
      'REST-API entwickeln lassen',
      'Node.js-Entwickler',
      'Python-Backend',
      'Systemintegration',
    ],
  },

  'ui-ux-design': {
    name: 'UI/UX-Design',
    metaTitle: 'UI/UX-Design-Agentur | Designer für Web & App in DACH',
    metaDescription:
      'UX-Research, Wireframes, Figma-Prototypen und Designsysteme für Web-Apps, SaaS-Dashboards und Mobile-Apps. Remote-UI/UX-Designer für Unternehmen in DACH.',
    h1: 'UI/UX-Design',
    summary: 'Research, Wireframes, Figma-Prototypen und Designsysteme für Web- und Mobile-Apps.',
    intro: [
      'UI/UX-Design legt fest, wie ein Produkt funktioniert und sich anfühlt, bevor Code geschrieben wird: wer die Nutzer sind, was sie erledigen wollen und wie sie es am klarsten tun können. Unsere Designer erstellen User Flows, Wireframes, interaktive Figma-Prototypen und ein Designsystem für Ihre Web-App, Ihr SaaS-Dashboard oder Ihre Mobile-App.',
      'Da Design und Entwicklung im selben Team sitzen, sind die Entwürfe direkt umsetzbar.',
    ],
    whoFor: [
      'Gründer, die ihr MVP vor der Entwicklung gestalten lassen wollen',
      'SaaS-Produkte mit niedriger Aktivierung oder verwirrenden Dashboards',
      'Unternehmen, die eine veraltete Web-App oder Website neu gestalten',
      'Entwicklungsteams, die klare, umsetzbare Designs brauchen',
    ],
    includes: [
      { title: 'UX-Research und User Flows', body: 'Nutzer und ihre Ziele verstehen und die Schritte durch das Produkt planen.' },
      { title: 'Wireframes', body: 'Struktur der Screens vor dem visuellen Design, um Ideen schnell zu testen.' },
      { title: 'UI-Design und Prototypen', body: 'Finale Figma-Designs und klickbare Prototypen für Nutzertests.' },
      { title: 'Designsysteme', body: 'Einheitliche Farben, Typografie und Komponenten für ein konsistentes Produkt.' },
      { title: 'Mobile-App-Design', body: 'iOS- und Android-Oberflächen nach den Richtlinien der Plattformen.' },
      { title: 'UX-Audit und Redesign', body: 'Schwachstellen eines bestehenden Produkts finden und priorisiert verbessern.' },
    ],
    faq: [
      {
        q: 'Was ist der Unterschied zwischen UI- und UX-Design?',
        a: 'UX-Design legt fest, wie ein Produkt funktioniert: Abläufe, Schritte und Informationsstruktur. UI-Design legt fest, wie es aussieht: Farben, Typografie und Komponenten. Wir liefern beides.',
      },
      {
        q: 'Können Sie das Produkt auch entwickeln?',
        a: 'Ja. Designer und Entwickler arbeiten im selben Team, sodass die Designs ohne Detailverlust umgesetzt werden.',
      },
      {
        q: 'Was ist ein UX-Audit?',
        a: 'Eine strukturierte Prüfung Ihres Produkts auf Usability-Probleme, mit einer priorisierten Liste konkreter Verbesserungen.',
      },
    ],
    keywords: [
      'UI/UX-Design-Agentur',
      'UX-Designer beauftragen',
      'App-Design',
      'Figma-Designer',
      'SaaS-UX-Design',
      'UX-Audit',
    ],
  },

  'software-testing-qa': {
    name: 'Softwaretests und QA',
    metaTitle: 'Softwaretest & QA-Dienstleistungen | Remote-QA-Team',
    metaDescription:
      'Manuelle Tests, Testautomatisierung, API-, Regressions- und Lasttests für Web- und Mobile-Apps. Remote-QA-Team für Unternehmen in DACH.',
    h1: 'Softwaretests und Qualitätssicherung',
    summary: 'Manuelle QA, Testautomatisierung, API-, Regressions- und Performancetests.',
    intro: [
      'Softwaretests und QA finden Fehler, bevor Ihre Nutzer sie finden. Unsere QA-Ingenieure testen Web-Apps, Mobile-Apps und APIs manuell und mit automatisierten Testsuites, sodass jedes Release auf defekte Funktionen, Regressionen, Performanceprobleme und Sicherheitslücken geprüft wird.',
      'Wir testen auch Anwendungen, die ein anderes Team gebaut hat, und richten automatisierte Tests ein, die bei jeder Codeänderung laufen.',
    ],
    whoFor: [
      'Teams, die häufig releasen, aber keinen eigenen QA-Ingenieur haben',
      'Produkte, bei denen jedes Release etwas anderes kaputt macht',
      'Startups vor Launch, Investoren-Demo oder Audit',
      'Unternehmen, die automatisierte Tests in ihrer CI wollen',
    ],
    includes: [
      { title: 'Manuelle und explorative Tests', body: 'Echte Nutzungsszenarien und Grenzfälle, die automatisierte Tests übersehen.' },
      { title: 'Testautomatisierung', body: 'End-to-End-Tests mit Playwright oder Cypress, die bei jedem Push laufen.' },
      { title: 'API-Tests', body: 'Antworten, Berechtigungen und Fehlerfälle jedes Endpunkts prüfen.' },
      { title: 'Regressionstests', body: 'Sicherstellen, dass bestehende Funktionen nach jeder Änderung weiter funktionieren.' },
      { title: 'Performance- und Lasttests', body: 'Verhalten unter Last mit k6 und JMeter messen.' },
      { title: 'Mobile-App-Tests', body: 'Tests auf iOS und Android über verschiedene Geräte und Bildschirmgrößen.' },
    ],
    faq: [
      {
        q: 'Was umfassen Softwaretest-Dienstleistungen?',
        a: 'Manuelle und automatisierte Tests, API-Tests, Regressionstests, Performancetests und Mobile-Tests, mit klaren Fehlerberichten und Schritten zur Reproduktion.',
      },
      {
        q: 'Können Sie eine App testen, die ein anderes Team gebaut hat?',
        a: 'Ja. Wir verschaffen uns einen Überblick über das Produkt, schreiben einen Testplan, führen ihn aus und liefern einen nach Schweregrad sortierten Bericht.',
      },
      {
        q: 'Was ist der Unterschied zwischen manuellen und automatisierten Tests?',
        a: 'Manuelle Tests finden Usability-Probleme und Unerwartetes, automatisierte Tests wiederholen dieselben Prüfungen schnell bei jedem Release. Die Kombination liefert das beste Ergebnis.',
      },
    ],
    keywords: [
      'Softwaretest Dienstleister',
      'QA Outsourcing',
      'Testautomatisierung',
      'Qualitätssicherung Software',
      'App-Testing',
      'Lasttest',
    ],
  },

  'web-development': {
    name: 'Webentwicklung',
    metaTitle: 'Webentwicklung Agentur | Web-Apps für Unternehmen in DACH',
    metaDescription:
      'Individuelle Webanwendungen, Portale, Dashboards, Onlineshops und SaaS mit Laravel, React und Next.js. Remote-Webentwicklung für Unternehmen in DACH.',
    h1: 'Webentwicklung',
    summary: 'Individuelle Web-Apps, Dashboards, Portale und SaaS-Produkte mit Laravel, React und Next.js.',
    intro: [
      'Wir entwickeln individuelle Websites und Webanwendungen: Wir entwerfen die Datenbank, bauen Backend und API, liefern ein schnelles React- oder Next.js-Frontend, deployen es und übergeben Code und Dokumentation. Sie sprechen direkt mit dem Entwickler, der den Code schreibt, nicht mit einem Account Manager.',
      'Wir bauen Kundenportale, interne Tools, die Excel-Listen und manuelle Abläufe ersetzen, Onlineshops und mehrsprachige Websites.',
    ],
    whoFor: [
      'Gründer, die eine funktionierende Web-App oder ein SaaS-MVP brauchen',
      'Unternehmen, die Tabellen und manuelle Abläufe durch eigene Software ersetzen',
      'Agenturen, die einen zuverlässigen Entwickler für Backend und Logik suchen',
      'Teams mit bestehender Website, die Funktionen, Fixes oder einen Relaunch braucht',
    ],
    includes: [
      { title: 'Individuelle Webanwendungen', body: 'Portale, interne Tools und Dashboards, genau auf Ihre Prozesse zugeschnitten.' },
      { title: 'Mehrsprachige Websites', body: 'Websites in mehreren Sprachen mit sauberem SEO für jede Sprache.' },
      { title: 'E-Commerce-Entwicklung', body: 'Onlineshops mit Zahlungsanbietern, Produkt- und Bestellverwaltung.' },
      { title: 'Progressive Web Apps (PWA)', body: 'Websites, die sich wie eine App verhalten, inklusive Push und Offline-Nutzung.' },
      { title: 'Integrationen', body: 'Zahlungen, E-Mail, Karten, CRM und jede externe API.' },
      { title: 'Deployment und Wartung', body: 'Livegang, Übergabe von Code und Dokumentation, Support nach dem Launch.' },
    ],
    faq: [
      {
        q: 'Was umfasst Ihre Webentwicklung?',
        a: 'Datenbankdesign, Backend- und API-Entwicklung, Frontend, Integrationen, Tests, Deployment sowie die Übergabe von Code und Dokumentation.',
      },
      {
        q: 'Was kostet eine individuelle Webanwendung?',
        a: 'Das hängt von Funktionen, Integrationen und Zeitplan ab. Nach einem kurzen Gespräch erhalten Sie einen schriftlichen Umfang mit Preis pro Meilenstein, ohne spätere Überraschungen.',
      },
      {
        q: 'Gehört mir der Quellcode?',
        a: 'Ja. Code, Hosting und Zugangsdaten gehören vom ersten Tag an vollständig Ihnen.',
      },
    ],
    keywords: [
      'Webentwicklung Agentur',
      'Webanwendung entwickeln lassen',
      'Webentwickler beauftragen',
      'Webentwicklung Outsourcing',
      'Onlineshop entwickeln lassen',
      'individuelle Webentwicklung',
    ],
  },

  'app-development': {
    name: 'App-Entwicklung',
    metaTitle: 'App-Entwicklung Agentur | iOS, Android & SaaS für DACH',
    metaDescription:
      'App-Entwicklung für iOS und Android mit React Native, SaaS-Apps und MVPs inklusive Backend und Admin-Panel. Remote-App-Entwickler für Unternehmen in DACH.',
    h1: 'App-Entwicklung',
    summary: 'SaaS- und MVP-Apps, React-Native-Mobile-Apps sowie die Backends und APIs dahinter.',
    intro: [
      'Wir entwickeln Apps für Startups und Unternehmen: SaaS- und Webanwendungen, plattformübergreifende Mobile-Apps für iOS und Android mit React Native sowie Backend, Datenbank und APIs, auf die jede App angewiesen ist.',
      'Ein Team verantwortet das Produkt von Anfang bis Ende, sodass App, API und Admin-Panel aufeinander abgestimmt sind.',
    ],
    whoFor: [
      'Startups, die eine Idee mit einem MVP validieren',
      'Unternehmen, die eine eigene App statt einer gemieteten Plattform wollen',
      'Mobile-Teams, die ein zuverlässiges Backend, eine API und ein Admin-Panel brauchen',
      'Produktverantwortliche mit langsamer, instabiler oder schwer änderbarer App',
    ],
    includes: [
      { title: 'MVP- und SaaS-App-Entwicklung', body: 'Die kleinste nutzbare Version, um die Idee mit echten Kunden zu testen.' },
      { title: 'React-Native-Apps für iOS und Android', body: 'Eine Codebasis für beide Plattformen mit nahezu nativer Performance.' },
      { title: 'Mobile-Backend-Entwicklung', body: 'APIs, Authentifizierung, Push-Benachrichtigungen und Dateispeicher.' },
      { title: 'Admin-Panels und Dashboards', body: 'Verwaltung von Nutzern, Inhalten, Bestellungen und Reports.' },
      { title: 'KI-Funktionen in Apps', body: 'Assistenten, Suche oder Bilderkennung direkt in der App.' },
      { title: 'Launch und Wartung', body: 'Veröffentlichung im App Store und bei Google Play, laufende Updates.' },
    ],
    faq: [
      {
        q: 'Welche Arten von Apps entwickeln Sie?',
        a: 'SaaS- und Webanwendungen, Mobile-Apps für iOS und Android mit React Native sowie die dazugehörigen Backends und Admin-Panels.',
      },
      {
        q: 'Was kostet die Entwicklung einer App?',
        a: 'Das hängt von Screens, Funktionen und Integrationen ab. Wir klären den Umfang in einem Gespräch, danach erhalten Sie ein schriftliches Angebot mit Preis pro Meilenstein.',
      },
      {
        q: 'Können Sie nur das Backend für meine App bauen?',
        a: 'Ja. Wir bauen API und Admin-Panel für eine App, die ein anderes Team entwickelt, mit vollständiger Dokumentation für die Anbindung.',
      },
    ],
    keywords: [
      'App-Entwicklung Agentur',
      'App entwickeln lassen',
      'App-Entwickler beauftragen',
      'React-Native-Entwickler',
      'iOS und Android App Entwicklung',
      'MVP entwickeln lassen',
    ],
  },

  'ai-automation': {
    name: 'KI-Automatisierung',
    metaTitle: 'KI-Automatisierung & n8n-Experten | Prozesse automatisieren',
    metaDescription:
      'Wiederkehrende Arbeit automatisieren mit n8n-Workflows, KI-Agenten und Integrationen: E-Mails, Dokumente, Leads und CRM. Selbst gehostet, DSGVO-bewusst, für DACH.',
    h1: 'KI-Automatisierung mit n8n',
    summary: 'n8n-Workflows, KI-Agenten und Integrationen, die repetitive Arbeit aus Ihrem Unternehmen entfernen.',
    intro: [
      'KI-Automatisierung verbindet die Tools, die Ihr Unternehmen bereits nutzt, und überlässt der KI die wiederkehrenden Schritte dazwischen: E-Mails und Dokumente lesen, Leads qualifizieren, das CRM aktualisieren, Antworten entwerfen und Berichte erstellen.',
      'Wir bauen diese Automatisierungen mit n8n, eigenem Code und der OpenAI API. Sie laufen auf Infrastruktur, die Sie kontrollieren, etwa einem eigenen Server in der EU, sodass Ihre Daten in Ihrer Umgebung bleiben.',
    ],
    whoFor: [
      'Kleine Unternehmen, die jede Woche Stunden mit dem Kopieren von Daten verbringen',
      'Vertriebs- und Supportteams, die schnellere Antworten und saubere CRM-Daten wollen',
      'Operations-Teams, die Rechnungen, Formulare oder Dokumente von Hand verarbeiten',
      'Unternehmen, deren Zapier- oder Make-Kosten schneller wachsen als die Nutzung',
    ],
    includes: [
      { title: 'n8n-Workflow-Automatisierung', body: 'Workflows, die E-Mail, Tabellen, CRM und Buchhaltung automatisch verbinden.' },
      { title: 'KI-Agenten für Unternehmen', body: 'Agenten, die Anfragen lesen, passend handeln und schwierige Fälle an Menschen übergeben.' },
      { title: 'Lead- und CRM-Automatisierung', body: 'Leads aus Formularen und E-Mails erfassen, bewerten und ins CRM übertragen.' },
      { title: 'Dokumenten- und E-Mail-Verarbeitung', body: 'Daten aus Rechnungen, Verträgen und Formularen extrahieren.' },
      { title: 'API-Integrationen und Webhooks', body: 'Jedes System mit API an Ihre übrigen Tools anbinden.' },
      { title: 'Migration von Zapier und Make zu n8n', body: 'Bestehende Workflows auf selbst gehostetes n8n umziehen, um Kosten zu senken.' },
    ],
    faq: [
      {
        q: 'Was ist KI-Automatisierung?',
        a: 'Workflows, die Ihre Tools verbinden und KI nutzen, um Daten zu lesen und einfache Entscheidungen zu treffen, sodass wiederkehrende Aufgaben ohne manuelle Arbeit erledigt werden.',
      },
      {
        q: 'Warum n8n?',
        a: 'n8n ist flexibel und lässt sich selbst hosten. Ihre Daten bleiben unter Ihrer Kontrolle, und die Kosten sind meist deutlich niedriger als bei Tools, die pro Ausführung abrechnen.',
      },
      {
        q: 'Sind meine Daten bei KI-Automatisierungen sicher?',
        a: 'n8n kann auf Ihrem eigenen Server laufen, wir vergeben pro Integration nur minimale Rechte und legen klar fest, welche Daten an KI-Modelle gehen. Das erleichtert die DSGVO-Konformität.',
      },
    ],
    keywords: [
      'KI-Automatisierung',
      'n8n-Experte',
      'Prozessautomatisierung',
      'n8n Agentur',
      'KI-Agenten für Unternehmen',
      'Zapier Alternative n8n',
    ],
  },

  'ai-chatbot-development': {
    name: 'KI-Chatbot-Entwicklung',
    metaTitle: 'KI-Chatbot-Entwicklung | Chatbot entwickeln lassen',
    metaDescription:
      'Individuelle KI-Chatbots mit OpenAI und RAG, die aus Ihren Inhalten antworten: für Support, Vertrieb und internes Wissen. Für DACH.',
    h1: 'KI-Chatbot-Entwicklung',
    summary: 'Individuelle OpenAI-Chatbots, trainiert auf Ihre Inhalte, für Support, Vertrieb und internes Wissen.',
    intro: [
      'Wir entwickeln individuelle KI-Chatbots, die aus Ihren eigenen Inhalten antworten: Hilfeseiten, Produktdaten, Richtlinien und frühere Tickets. Mit Retrieval-Augmented Generation (RAG) und OpenAI oder anderen Sprachmodellen sucht der Chatbot die passende Information, bevor er antwortet. So bleiben die Antworten korrekt und spezifisch für Ihr Unternehmen.',
      'Der Chatbot kann auf Ihrer Website, in Ihrer App oder in WhatsApp laufen, auf Deutsch und in weiteren Sprachen antworten und bei Bedarf an einen Mitarbeiter übergeben.',
    ],
    whoFor: [
      'Supportteams, die jeden Tag dieselben Fragen beantworten',
      'Websites, deren Besucher sofort korrekte Antworten bekommen und Kontaktdaten hinterlassen sollen',
      'Unternehmen mit umfangreicher interner Dokumentation, die schwer durchsuchbar ist',
      'SaaS-Produkte, die einen KI-Assistenten in die App einbauen',
    ],
    includes: [
      { title: 'Individuelle Chatbot-Entwicklung', body: 'Ein Chatbot in Ihrer Markenstimme, der nur aus Ihren Inhalten antwortet.' },
      { title: 'RAG auf Ihrer Wissensbasis', body: 'Suche in Ihren Dokumenten vor jeder Antwort, um Fehlantworten zu reduzieren.' },
      { title: 'Website- und WhatsApp-Chatbots', body: 'Einbindung in Website, App oder WhatsApp Business.' },
      { title: 'Aktionen und Tool-Calling', body: 'Termine buchen, Bestellungen nachschlagen und Tickets anlegen aus dem Chat heraus.' },
      { title: 'LLM-Integration in bestehende Apps', body: 'KI-Funktionen in Ihr vorhandenes Produkt einbauen.' },
      { title: 'Leitplanken und Übergabe an Menschen', body: 'Klare Grenzen, Übergabe an Ihr Team und laufende Verbesserung.' },
    ],
    faq: [
      {
        q: 'Was ist ein individueller KI-Chatbot?',
        a: 'Ein Chatbot, der ein Sprachmodell wie GPT nutzt, aber nur aus den Inhalten Ihres Unternehmens antwortet statt mit allgemeinen Antworten aus dem Internet.',
      },
      {
        q: 'Was ist ein RAG-Chatbot?',
        a: 'Ein Chatbot, der vor jeder Antwort relevante Passagen aus Ihren Dokumenten heraussucht und die Antwort darauf stützt. Das macht Antworten genauer und nachvollziehbar.',
      },
      {
        q: 'Was kostet die Entwicklung eines KI-Chatbots?',
        a: 'Das hängt von Inhaltsquellen, Kanälen und gewünschten Aktionen ab. Nach einem kurzen Gespräch erhalten Sie einen schriftlichen Umfang mit Preis pro Meilenstein und eine Schätzung der monatlichen Modellkosten.',
      },
    ],
    keywords: [
      'KI-Chatbot entwickeln lassen',
      'Chatbot-Entwicklung',
      'ChatGPT-Chatbot für Unternehmen',
      'RAG-Chatbot',
      'WhatsApp-Chatbot',
      'Chatbot Agentur',
    ],
  },

  'laravel-development': {
    name: 'Laravel-Entwicklung',
    metaTitle: 'Laravel-Entwickler beauftragen | Laravel-Agentur für DACH',
    metaDescription:
      'Individuelle Laravel-Anwendungen, REST-APIs, Admin-Panels, Upgrades und Wartung bestehender Projekte. Remote-Laravel-Entwickler für Unternehmen in DACH.',
    h1: 'Laravel-Entwicklung',
    summary: 'Individuelle Laravel-Apps, REST-APIs, Rechte und Rollen, Queues, Tests und Upgrades.',
    intro: [
      'Wir bieten Laravel-Entwicklung: individuelle Webanwendungen, REST-APIs, Admin-Panels und SaaS-Backends sowie Upgrades und Fehlerbehebung für bestehende Laravel-Projekte. Der Code folgt den Laravel-Konventionen, ist durch Tests abgedeckt und dokumentiert, sodass jeder Laravel-Entwickler ihn später übernehmen kann.',
      'Laravel eignet sich besonders für Geschäftsanwendungen, Portale, Shops und SaaS-Produkte, die schnell entwickelt werden und gleichzeitig sicher und wartbar bleiben sollen.',
    ],
    whoFor: [
      'Unternehmen, die eine individuelle Laravel-Webanwendung oder ein SaaS wollen',
      'Teams, die eine Laravel-REST-API für Web- oder Mobile-Frontends brauchen',
      'Betreiber älterer Laravel-Apps, die ein Upgrade oder Stabilisierung brauchen',
      'Agenturen, die einen Laravel-Entwickler für Backend-Arbeit suchen',
    ],
    includes: [
      { title: 'Individuelle Laravel-Webanwendungen', body: 'Portale, interne Tools, Dashboards und SaaS-Plattformen mit Laravel.' },
      { title: 'Laravel-REST-API-Entwicklung', body: 'Dokumentierte APIs für Mobile- und Frontend-Apps mit Sanctum oder Passport.' },
      { title: 'Authentifizierung, Rollen und Rechte', body: 'Mehrstufige Rollen und Berechtigungen mit Spatie Permission.' },
      { title: 'Laravel-Upgrades und Migration', body: 'Sicheres Upgrade alter Versionen auf das aktuelle Laravel, ohne Datenverlust.' },
      { title: 'Laravel-Wartung und Support', body: 'Fehlerbehebung, Performance-Optimierung und Sicherheitsupdates.' },
      { title: 'Laravel-Shops und CMS', body: 'Onlineshops und Content-Verwaltung mit Zahlungsanbindung.' },
    ],
    faq: [
      {
        q: 'Was umfasst Ihre Laravel-Entwicklung?',
        a: 'Individuelle Laravel-Anwendungen, REST-APIs, Authentifizierung und Rechte, Queues, automatisierte Tests sowie Upgrades und Wartung bestehender Projekte.',
      },
      {
        q: 'Können Sie ein altes Laravel-Projekt aktualisieren?',
        a: 'Ja. Wir prüfen das Projekt, aktualisieren es schrittweise und führen bei jedem Schritt die Tests aus, bis es auf der aktuellen Version läuft.',
      },
      {
        q: 'Was kostet ein Laravel-Projekt?',
        a: 'Das hängt von Umfang, Integrationen und Zeitplan ab. Sie erhalten nach einem Gespräch ein schriftliches Angebot pro Meilenstein oder beauftragen einen dedizierten Laravel-Entwickler monatlich.',
      },
    ],
    keywords: [
      'Laravel-Entwickler beauftragen',
      'Laravel-Agentur',
      'Laravel-Entwicklung',
      'Laravel-Freelancer',
      'Laravel-Upgrade',
      'PHP-Entwickler Laravel',
    ],
  },

  'mern-stack-development': {
    name: 'MERN-Stack-Entwicklung',
    metaTitle: 'MERN-Stack-Entwickler beauftragen | Remote-Team für DACH',
    metaDescription:
      'Web-Apps mit MongoDB, Express, React und Node.js, mit Echtzeitfunktionen und sauberen APIs. Remote-MERN-Entwickler für Startups und Unternehmen in DACH.',
    h1: 'MERN-Stack-Entwicklung',
    summary: 'Apps mit MongoDB, Express, React und Node.js, mit Echtzeitfunktionen und sauberen APIs.',
    intro: [
      'MERN-Stack-Entwicklung bedeutet, eine Webanwendung komplett in JavaScript zu bauen: MongoDB für die Daten, Express und Node.js für die API und React für die Oberfläche. Wir entwickeln MERN-Anwendungen von Ende zu Ende, vom Datenmodell und der API bis zum React-Frontend und Deployment.',
      'MERN passt gut zu Produkten mit Echtzeitfunktionen wie Chat, Live-Updates oder Benachrichtigungen und zu Projekten, die Web-App und React-Native-App gemeinsam planen.',
    ],
    whoFor: [
      'Startups, die ein JavaScript-basiertes Produkt oder SaaS bauen',
      'Produkte mit Chat, Live-Updates oder Benachrichtigungen',
      'Teams, die Web-App und React-Native-App gemeinsam planen',
      'Bestehende MERN- oder Node.js-Apps, die Features, Fixes oder Performance brauchen',
    ],
    includes: [
      { title: 'Komplette MERN-Anwendungen', body: 'Vom Datenmodell bis zum Deployment aus einer Hand.' },
      { title: 'Node.js- und Express-APIs', body: 'Sichere, dokumentierte REST-APIs mit JWT-Authentifizierung.' },
      { title: 'React-Frontends', body: 'Schnelle, responsive Oberflächen mit klarem State-Management.' },
      { title: 'Echtzeit-Apps mit Socket.io', body: 'Chat, Benachrichtigungen und Live-Dashboards.' },
      { title: 'MongoDB-Datenmodellierung', body: 'Dokumentstruktur und Indizes passend zu Ihren Abfragen.' },
      { title: 'MERN-MVP- und SaaS-Entwicklung', body: 'Schnell ein erstes Produkt launchen und danach ausbauen.' },
    ],
    faq: [
      {
        q: 'Was ist MERN-Stack-Entwicklung?',
        a: 'Die Entwicklung einer Webanwendung mit MongoDB, Express, React und Node.js, also JavaScript in allen Schichten von der Datenbank bis zur Oberfläche.',
      },
      {
        q: 'Wann wähle ich MERN statt Laravel?',
        a: 'MERN eignet sich für Echtzeit-Apps und Produkte, die Code mit einer React-Native-App teilen. Laravel passt zu Geschäftsanwendungen mit vielen Datenbeziehungen. Wir helfen bei der Entscheidung.',
      },
      {
        q: 'Arbeiten Sie an bestehenden Node.js- oder React-Apps?',
        a: 'Ja. Wir prüfen zuerst den vorhandenen Code und setzen dann Features, Fehlerbehebungen oder Performance-Arbeit nach Priorität um.',
      },
    ],
    keywords: [
      'MERN-Stack-Entwickler',
      'MERN-Entwicklung',
      'Node.js-Entwickler beauftragen',
      'React-Entwickler',
      'JavaScript-Entwicklung',
      'MERN Agentur',
    ],
  },

  'computer-vision-development': {
    name: 'Computer-Vision-Entwicklung',
    metaTitle: 'Computer Vision Entwicklung | YOLO-Objekterkennung',
    metaDescription:
      'Individuelle Computer-Vision-Systeme: YOLO-Objekterkennung, Videoanalyse, OCR und Qualitätskontrolle, als API oder auf Edge-Geräten.',
    h1: 'Computer-Vision-Entwicklung',
    summary: 'Individuelle YOLO-Objekterkennung, Bilderkennung und Videoanalyse, bereitgestellt als API.',
    intro: [
      'Wir entwickeln individuelle Computer-Vision-Systeme, die Objekte in Bildern und Videos erkennen, zählen und verfolgen. Mit YOLO und OpenCV labeln wir Ihre Daten, trainieren ein Modell darauf, messen die Genauigkeit an echten Beispielen und stellen es hinter einer API oder auf einem Gerät bereit.',
      'Typische Einsätze sind visuelle Qualitätskontrolle in der Produktion, Videoanalyse und das automatische Auslesen von Dokumenten. Das System kann Alarme, Dashboards oder Ihre bestehende Software speisen.',
    ],
    whoFor: [
      'Unternehmen, die bestimmte Objekte, Defekte oder Ereignisse automatisch erkennen müssen',
      'Teams, die Kameraaufnahmen heute manuell sichten',
      'Produkte, die Bilderkennung als Funktion ergänzen',
      'Forschung und Startups, die einen Prototyp in ein nutzbares System überführen',
    ],
    includes: [
      { title: 'Datenerfassung und Labeling', body: 'Bilder sammeln und präzise annotieren als Grundlage für das Training.' },
      { title: 'Individuelles YOLO-Training', body: 'Ein Objekterkennungsmodell, trainiert auf Ihre Daten, mit gemessener Genauigkeit.' },
      { title: 'Visuelle Qualitätskontrolle', body: 'Defekte und Abweichungen in der Produktion automatisch erkennen.' },
      { title: 'Videoanalyse', body: 'Personen, Fahrzeuge und Ereignisse in Livevideo zählen und verfolgen.' },
      { title: 'OCR und Dokumenten-KI', body: 'Text aus Dokumenten, Schildern und Bildern auslesen.' },
      { title: 'Deployment in Cloud oder Edge', body: 'Betrieb per API oder auf Edge-Geräten nahe an den Kameras.' },
    ],
    faq: [
      {
        q: 'Was ist Computer-Vision-Entwicklung?',
        a: 'Die Entwicklung von Systemen, die Bilder und Videos verstehen: Objekte erkennen, zählen, verfolgen und Text lesen, bereitgestellt als API oder auf einem Gerät.',
      },
      {
        q: 'Was ist YOLO-Objekterkennung?',
        a: 'YOLO ist eine Familie schneller Modelle, die Position und Art jedes Objekts in einem Bild in einem einzigen Schritt bestimmen und in Echtzeit auf Video laufen.',
      },
      {
        q: 'Wie viele Bilder brauche ich für ein eigenes Modell?',
        a: 'Das hängt von Schwierigkeit und Anzahl der Klassen ab. Meist starten wir mit einem kleinen Datensatz, messen die Genauigkeit und entscheiden dann, wie viele Daten noch nötig sind.',
      },
    ],
    keywords: [
      'Computer Vision Entwicklung',
      'Objekterkennung YOLO',
      'Bilderkennung KI',
      'visuelle Qualitätskontrolle KI',
      'Videoanalyse KI',
      'OCR Entwicklung',
    ],
  },
}
