import type { LocalizedServices } from './types'

/** French service pages, written for buyers in France, Belgium, Switzerland, Canada and the Maghreb. */
export const SERVICES_FR: LocalizedServices = {
  'full-stack-development': {
    name: 'Développement full-stack',
    metaTitle: 'Développeur full-stack à distance | Équipe offshore',
    metaDescription:
      'Une équipe full-stack pour votre application web, SaaS ou produit IA : design, frontend, backend, QA et mise en ligne. À distance, avec un prix par jalon.',
    h1: 'Développement full-stack',
    summary: 'Une seule équipe pour le design, le frontend, le backend, les API, les tests et le déploiement.',
    intro: [
      'Le développement full-stack couvre toutes les couches d’un produit logiciel : le design UI/UX, l’interface utilisée par vos clients, le backend et les API, la base de données, les tests et le déploiement. Je dirige une équipe de développeurs, de designers et d’ingénieurs QA qui mène votre produit à travers toutes ces étapes. Vous avez une seule équipe responsable au lieu de plusieurs freelances à coordonner.',
      'Nous développons des applications web, des plateformes SaaS, des tableaux de bord, des backends d’applications mobiles et des fonctionnalités d’IA avec Laravel, la stack MERN, Next.js et Python, à distance pour des entreprises en France, en Belgique, en Suisse et au Canada.',
    ],
    whoFor: [
      'Les fondateurs qui veulent une seule équipe pour concevoir, développer et lancer leur produit',
      'Les entreprises qui ont besoin d’une équipe de développement dédiée sans recruter en interne',
      'Les agences qui cherchent un partenaire de développement fiable en marque blanche',
      'Les produits où design, développement et QA doivent avancer ensemble',
    ],
    includes: [
      { title: 'Design UI/UX', body: 'Recherche utilisateur, wireframes, prototypes Figma et design system pour le frontend.' },
      { title: 'Développement frontend', body: 'Interfaces React et Next.js rapides, responsives et accessibles, fidèles aux maquettes.' },
      { title: 'Développement backend et API', body: 'Backends Laravel, Node.js et Python avec des API REST sécurisées et documentées.' },
      { title: 'Architecture de base de données', body: 'Schémas MySQL, PostgreSQL ou MongoDB, index et migrations pensés pour la croissance.' },
      { title: 'Tests et QA', body: 'Tests automatisés unitaires, API et de bout en bout, plus une QA manuelle avant chaque version.' },
      { title: 'DevOps et maintenance', body: 'Docker, CI/CD, hébergement cloud, monitoring, sauvegardes et support après le lancement.' },
    ],
    faq: [
      {
        q: 'Qu’est-ce que le développement full-stack ?',
        a: 'C’est la réalisation complète d’un produit logiciel par une seule équipe : design, frontend, backend, API, base de données, tests et déploiement.',
      },
      {
        q: 'Combien coûte le développement d’une application web ?',
        a: 'Le prix dépend des fonctionnalités, des intégrations et du calendrier. Après un appel, vous recevez un périmètre écrit avec un prix par jalon, et vous connaissez le coût avant le début du travail.',
      },
      {
        q: 'Puis-je recruter un développeur full-stack dédié ou une équipe complète ?',
        a: 'Oui. Vous pouvez choisir un projet au forfait, un développeur dédié à temps plein ou une équipe complète de développeurs, designer et QA en extension de votre équipe.',
      },
    ],
    keywords: [
      'développeur full-stack freelance',
      'société de développement logiciel',
      'développement offshore',
      'équipe de développement dédiée',
      'développement logiciel sur mesure',
      'externalisation développement',
    ],
  },

  'frontend-development': {
    name: 'Développement frontend',
    metaTitle: 'Développeur frontend React et Next.js | À distance',
    metaDescription:
      'Interfaces React et Next.js à partir de vos maquettes Figma, tableaux de bord rapides et optimisation des Core Web Vitals. Équipe frontend à distance.',
    h1: 'Développement frontend',
    summary: 'Interfaces React et Next.js depuis Figma, tableaux de bord et optimisation des Core Web Vitals.',
    intro: [
      'Le développement frontend transforme vos maquettes en interfaces rapides et responsives que vos utilisateurs manipulent réellement. Mon équipe intègre vos designs Figma en React et Next.js, les connecte à vos API et les optimise pour la vitesse, l’accessibilité et le référencement.',
      'Nous réalisons des interfaces multilingues, des tableaux de bord et des sites optimisés pour le SEO qui restent rapides sur mobile.',
    ],
    whoFor: [
      'Les startups dont les maquettes sont prêtes et qui ont besoin d’un frontend de qualité production',
      'Les équipes backend qui ont besoin d’un frontend React ou Next.js solide',
      'Les entreprises dont le site est lent, daté ou cassé sur mobile',
      'Les produits SaaS qui ont besoin d’un tableau de bord plus clair et plus rapide',
    ],
    includes: [
      { title: 'Intégration Figma vers React et Next.js', body: 'Votre design reproduit au pixel près sous forme de composants réutilisables.' },
      { title: 'Interfaces d’applications et tableaux de bord', body: 'Back-offices, rapports, tableaux de données et formulaires complexes.' },
      { title: 'Sites Next.js optimisés SEO', body: 'Rendu côté serveur, métadonnées propres et données structurées.' },
      { title: 'Performance et Core Web Vitals', body: 'Temps de chargement réduits et meilleurs scores Google, surtout sur mobile.' },
      { title: 'Accessibilité', body: 'Interfaces utilisables au clavier et avec un lecteur d’écran, selon le RGAA et les WCAG.' },
      { title: 'Intégration d’API', body: 'Connexion au backend avec gestion d’état, authentification et gestion des erreurs.' },
    ],
    faq: [
      {
        q: 'Que comprend le développement frontend ?',
        a: 'L’intégration des maquettes en React ou Next.js, les tableaux de bord, la connexion aux API et l’optimisation de la vitesse, de l’accessibilité et du SEO.',
      },
      {
        q: 'Pouvez-vous transformer mes maquettes Figma en code ?',
        a: 'Oui. Nous intégrons vos maquettes Figma en composants React responsives et ajoutons les états souvent absents des maquettes : chargement, erreurs et écrans vides.',
      },
      {
        q: 'Pouvez-vous accélérer mon site existant ?',
        a: 'Oui. Nous mesurons d’abord les Core Web Vitals, identifions les principaux freins et les corrigeons par ordre d’impact : images, scripts, polices et rendu.',
      },
    ],
    keywords: [
      'développeur frontend freelance',
      'développeur React',
      'agence Next.js',
      'intégration Figma React',
      'optimisation Core Web Vitals',
      'développement interface web',
    ],
  },

  'backend-development': {
    name: 'Développement backend',
    metaTitle: 'Développeur backend et API | Équipe à distance',
    metaDescription:
      'API REST sécurisées, bases de données, authentification, files d’attente et intégrations avec Laravel, Node.js et Python. Équipe backend à distance.',
    h1: 'Développement backend',
    summary: 'API REST sécurisées, bases de données, authentification, files d’attente et intégrations évolutives.',
    intro: [
      'Le développement backend construit la partie serveur d’une application : les API, la logique métier, la base de données, l’authentification, les tâches de fond et les intégrations dont dépend chaque application web et mobile. Le backend est ma spécialité, et mon équipe développe des backends Laravel, Node.js et Python sécurisés, testés et documentés.',
      'Nous connectons vos systèmes aux solutions de paiement, CRM, ERP et autres services, et concevons un backend capable de suivre votre croissance après le lancement.',
    ],
    whoFor: [
      'Les équipes mobile et frontend qui ont besoin d’une API fiable',
      'Les produits dont le backend est lent, peu sûr ou difficile à faire évoluer',
      'Les entreprises qui relient plusieurs systèmes via des API',
      'Les startups qui ont besoin d’un backend prêt à monter en charge',
    ],
    includes: [
      { title: 'Développement d’API REST', body: 'API versionnées et documentées pour applications web et mobiles.' },
      { title: 'Conception et optimisation de bases de données', body: 'Modèle de données, index et requêtes plus rapides.' },
      { title: 'Authentification et sécurité', body: 'Connexion, rôles, permissions et protection contre les failles courantes, dans le respect du RGPD.' },
      { title: 'Files d’attente et tâches de fond', body: 'E-mails, rapports et traitements lourds sans ralentir l’application.' },
      { title: 'Intégrations tierces', body: 'Paiement, e-mail, CRM, ERP et toute API externe.' },
      { title: 'Montée en charge et maintenance', body: 'Monitoring, cache et optimisation des performances à mesure que le trafic augmente.' },
    ],
    faq: [
      {
        q: 'Qu’est-ce que le développement backend ?',
        a: 'C’est le développement du serveur derrière une application : API, logique métier, base de données, authentification et intégrations. Invisible pour l’utilisateur, il détermine la vitesse et la sécurité.',
      },
      {
        q: 'Pouvez-vous créer une API pour mon application mobile ?',
        a: 'Oui. Nous créons des API REST documentées pour applications iOS, Android et React Native, avec authentification, notifications push et back-office.',
      },
      {
        q: 'Pouvez-vous corriger ou faire évoluer un backend existant ?',
        a: 'Oui. Nous auditons d’abord le code, les performances et la sécurité, puis livrons un plan écrit et priorisé avant toute modification.',
      },
    ],
    keywords: [
      'développeur backend freelance',
      'développement API',
      'création API REST',
      'développeur Node.js',
      'développeur Python backend',
      'intégration de systèmes',
    ],
  },

  'ui-ux-design': {
    name: 'Design UI/UX',
    metaTitle: 'Agence design UI/UX | Designers web et mobile',
    metaDescription:
      'Recherche UX, wireframes, prototypes Figma et design systems pour applications web, SaaS et mobiles. Designers UI/UX à distance.',
    h1: 'Design UI/UX',
    summary: 'Recherche, wireframes, prototypes Figma et design systems pour applications web et mobiles.',
    intro: [
      'Le design UI/UX définit le fonctionnement et le ressenti d’un produit avant l’écriture du code : qui sont les utilisateurs, ce qu’ils doivent accomplir et la façon la plus claire de le leur permettre. Nos designers créent des parcours utilisateurs, des wireframes, des prototypes Figma interactifs et un design system pour votre application web, votre SaaS ou votre application mobile.',
      'Designers et développeurs travaillent dans la même équipe, donc les maquettes sont directement réalisables.',
    ],
    whoFor: [
      'Les fondateurs qui veulent concevoir leur MVP avant le développement',
      'Les produits SaaS dont l’activation est faible ou les tableaux de bord confus',
      'Les entreprises qui refondent une application ou un site vieillissant',
      'Les équipes de développement qui ont besoin de maquettes claires et réalisables',
    ],
    includes: [
      { title: 'Recherche UX et parcours utilisateurs', body: 'Comprendre les utilisateurs, leurs objectifs et les étapes qu’ils suivent.' },
      { title: 'Wireframes', body: 'La structure des écrans avant le design visuel, pour tester les idées rapidement.' },
      { title: 'Design UI et prototypes', body: 'Maquettes Figma finales et prototypes cliquables pour les tests utilisateurs.' },
      { title: 'Design systems', body: 'Couleurs, typographie et composants unifiés pour un produit cohérent.' },
      { title: 'Design d’applications mobiles', body: 'Interfaces iOS et Android conformes aux règles de chaque plateforme.' },
      { title: 'Audit UX et refonte', body: 'Identifier les points faibles d’un produit existant et les améliorer par priorité.' },
    ],
    faq: [
      {
        q: 'Quelle est la différence entre design UI et design UX ?',
        a: 'Le design UX définit le fonctionnement : parcours, étapes et architecture de l’information. Le design UI définit l’apparence : couleurs, typographie et composants. Nous faisons les deux.',
      },
      {
        q: 'Pouvez-vous aussi développer le produit ?',
        a: 'Oui. Designers et développeurs font partie de la même équipe, ce qui permet de réaliser les maquettes sans perte de détails.',
      },
      {
        q: 'Qu’est-ce qu’un audit UX ?',
        a: 'Une analyse structurée de votre produit pour repérer les problèmes d’utilisabilité, avec une liste priorisée d’améliorations concrètes.',
      },
    ],
    keywords: [
      'agence UI UX',
      'designer UX freelance',
      'design d’application mobile',
      'designer Figma',
      'design SaaS',
      'audit UX',
    ],
  },

  'software-testing-qa': {
    name: 'Tests logiciels et QA',
    metaTitle: 'Tests logiciels et QA | Équipe QA à distance',
    metaDescription:
      'Tests manuels, automatisation des tests, tests d’API, de régression et de charge pour applications web et mobiles. Équipe QA à distance.',
    h1: 'Tests logiciels et assurance qualité',
    summary: 'QA manuelle, automatisation des tests, tests d’API, de régression et de performance.',
    intro: [
      'Les tests logiciels et la QA trouvent les bugs avant vos utilisateurs. Nos ingénieurs QA testent les applications web, mobiles et les API manuellement et avec des suites de tests automatisés, pour vérifier chaque version : fonctionnalités cassées, régressions, problèmes de performance et failles de sécurité.',
      'Nous testons aussi des applications développées par une autre équipe et mettons en place des tests automatisés qui s’exécutent à chaque modification du code.',
    ],
    whoFor: [
      'Les équipes qui livrent souvent sans ingénieur QA dédié',
      'Les produits où chaque nouvelle version casse autre chose',
      'Les startups qui préparent un lancement, une démo investisseurs ou un audit',
      'Les entreprises qui veulent des tests automatisés dans leur CI',
    ],
    includes: [
      { title: 'Tests manuels et exploratoires', body: 'Scénarios réels et cas limites que les tests automatisés ne voient pas.' },
      { title: 'Automatisation des tests', body: 'Tests de bout en bout avec Playwright ou Cypress à chaque push.' },
      { title: 'Tests d’API', body: 'Vérifier réponses, permissions et cas d’erreur de chaque endpoint.' },
      { title: 'Tests de régression', body: 'S’assurer que l’existant fonctionne toujours après chaque changement.' },
      { title: 'Tests de performance et de charge', body: 'Mesurer le comportement sous charge avec k6 et JMeter.' },
      { title: 'Tests d’applications mobiles', body: 'Tests iOS et Android sur différents appareils et tailles d’écran.' },
    ],
    faq: [
      {
        q: 'Que comprennent les services de tests logiciels ?',
        a: 'Tests manuels et automatisés, tests d’API, de régression, de performance et mobiles, avec des rapports de bugs clairs et les étapes pour les reproduire.',
      },
      {
        q: 'Pouvez-vous tester une application développée par une autre équipe ?',
        a: 'Oui. Nous prenons connaissance du produit, rédigeons un plan de test, l’exécutons et livrons un rapport classé par gravité.',
      },
      {
        q: 'Quelle différence entre tests manuels et automatisés ?',
        a: 'Les tests manuels trouvent les problèmes d’usage et l’inattendu ; les tests automatisés répètent rapidement les mêmes vérifications à chaque version. Les deux ensemble donnent le meilleur résultat.',
      },
    ],
    keywords: [
      'société de test logiciel',
      'externalisation QA',
      'automatisation des tests',
      'assurance qualité logicielle',
      'test d’application mobile',
      'test de charge',
    ],
  },

  'web-development': {
    name: 'Développement web',
    metaTitle: 'Agence de développement web | Applications sur mesure',
    metaDescription:
      'Applications web sur mesure, portails, tableaux de bord, e-commerce et SaaS avec Laravel, React et Next.js. Équipe de développement web à distance.',
    h1: 'Développement web sur mesure',
    summary: 'Applications web, tableaux de bord, portails et produits SaaS sur mesure avec Laravel, React et Next.js.',
    intro: [
      'Nous réalisons des sites et applications web sur mesure : nous concevons la base de données, développons le backend et l’API, livrons un frontend React ou Next.js rapide, puis le déployons et remettons le code et la documentation. Vous échangez directement avec l’ingénieur qui écrit le code, pas avec un chargé de compte.',
      'Nous développons des portails clients, des outils internes qui remplacent les tableurs et les tâches manuelles, des boutiques en ligne et des sites multilingues.',
    ],
    whoFor: [
      'Les fondateurs qui ont besoin d’une vraie application web ou d’un MVP SaaS',
      'Les entreprises qui veulent remplacer tableurs et tâches manuelles par un logiciel sur mesure',
      'Les agences qui cherchent un développeur fiable pour le backend et la logique métier',
      'Les équipes dont le site existant a besoin de nouvelles fonctionnalités ou d’une refonte',
    ],
    includes: [
      { title: 'Applications web sur mesure', body: 'Portails, outils internes et tableaux de bord adaptés à vos processus.' },
      { title: 'Sites multilingues', body: 'Sites en plusieurs langues avec un SEO propre pour chacune.' },
      { title: 'Développement e-commerce', body: 'Boutiques en ligne avec paiement, gestion des produits et des commandes.' },
      { title: 'Progressive Web Apps (PWA)', body: 'Des sites qui se comportent comme une application, avec notifications et mode hors ligne.' },
      { title: 'Intégrations', body: 'Paiement, e-mail, cartes, CRM et toute API externe.' },
      { title: 'Déploiement et maintenance', body: 'Mise en ligne, remise du code et de la documentation, support après le lancement.' },
    ],
    faq: [
      {
        q: 'Que comprend votre service de développement web ?',
        a: 'Conception de la base de données, développement du backend et des API, frontend, intégrations, tests, déploiement et remise du code et de la documentation.',
      },
      {
        q: 'Combien coûte une application web sur mesure ?',
        a: 'Le prix dépend des fonctionnalités, des intégrations et du calendrier. Après un court appel, vous recevez un périmètre écrit avec un prix par jalon, sans surprise.',
      },
      {
        q: 'Le code source m’appartient-il ?',
        a: 'Oui. Le code, l’hébergement et les accès vous appartiennent entièrement dès le premier jour.',
      },
    ],
    keywords: [
      'agence de développement web',
      'développement application web sur mesure',
      'développeur web freelance',
      'création site e-commerce',
      'développement web offshore',
      'société de développement web',
    ],
  },

  'app-development': {
    name: 'Développement d’applications',
    metaTitle: 'Développement d’applications mobiles iOS et Android',
    metaDescription:
      'Développement d’applications iOS et Android avec React Native, applications SaaS et MVP, backend et back-office inclus. Équipe à distance.',
    h1: 'Développement d’applications mobiles et web',
    summary: 'Applications SaaS et MVP, applications mobiles React Native et les backends et API associés.',
    intro: [
      'Nous développons des applications pour startups et entreprises : applications SaaS et web, applications mobiles multiplateformes iOS et Android avec React Native, ainsi que le backend, la base de données et les API dont chaque application a besoin.',
      'Une seule équipe gère le produit de bout en bout, de sorte que l’application, l’API et le back-office sont conçus pour fonctionner ensemble.',
    ],
    whoFor: [
      'Les startups qui valident une idée avec un MVP',
      'Les entreprises qui veulent leur propre application plutôt qu’une plateforme louée',
      'Les équipes mobiles qui ont besoin d’un backend, d’une API et d’un back-office fiables',
      'Les porteurs de produit dont l’application est lente, instable ou difficile à faire évoluer',
    ],
    includes: [
      { title: 'Développement de MVP et d’applications SaaS', body: 'La plus petite version utile pour tester l’idée avec de vrais clients.' },
      { title: 'Applications React Native iOS et Android', body: 'Un seul code pour les deux plateformes, avec des performances proches du natif.' },
      { title: 'Backend d’applications mobiles', body: 'API, authentification, notifications push et stockage de fichiers.' },
      { title: 'Back-offices et tableaux de bord', body: 'Gestion des utilisateurs, contenus, commandes et rapports.' },
      { title: 'Fonctionnalités d’IA', body: 'Assistants, recherche ou reconnaissance d’images dans l’application.' },
      { title: 'Publication et maintenance', body: 'Publication sur l’App Store et Google Play, mises à jour continues.' },
    ],
    faq: [
      {
        q: 'Quels types d’applications développez-vous ?',
        a: 'Des applications SaaS et web, des applications mobiles iOS et Android avec React Native, ainsi que leurs backends et back-offices.',
      },
      {
        q: 'Combien coûte le développement d’une application ?',
        a: 'Cela dépend du nombre d’écrans, des fonctionnalités et des intégrations. Nous définissons le périmètre lors d’un appel, puis vous recevez un devis écrit avec un prix par jalon.',
      },
      {
        q: 'Pouvez-vous développer uniquement le backend de mon application ?',
        a: 'Oui. Nous créons l’API et le back-office d’une application développée par une autre équipe, avec une documentation complète pour l’intégration.',
      },
    ],
    keywords: [
      'développement application mobile',
      'agence développement application',
      'développeur React Native',
      'création application iOS Android',
      'développement MVP',
      'développeur d’applications freelance',
    ],
  },

  'ai-automation': {
    name: 'Automatisation IA',
    metaTitle: 'Automatisation IA et experts n8n | Automatiser vos processus',
    metaDescription:
      'Automatisez les tâches répétitives avec des workflows n8n, des agents IA et des intégrations : e-mails, documents, leads et CRM. Auto-hébergé et conforme RGPD.',
    h1: 'Automatisation IA avec n8n',
    summary: 'Workflows n8n, agents IA et intégrations qui suppriment le travail répétitif de votre entreprise.',
    intro: [
      'L’automatisation IA relie les outils que votre entreprise utilise déjà et confie à l’IA les étapes répétitives entre eux : lire les e-mails et documents, qualifier les leads, mettre à jour le CRM, rédiger des réponses et produire des rapports.',
      'Nous construisons ces automatisations avec n8n, du code sur mesure et l’API OpenAI. Elles tournent sur une infrastructure que vous contrôlez, par exemple un serveur en Europe, et vos données restent chez vous.',
    ],
    whoFor: [
      'Les petites entreprises qui passent des heures chaque semaine à recopier des données',
      'Les équipes commerciales et support qui veulent des réponses plus rapides et un CRM propre',
      'Les équipes opérationnelles qui traitent factures, formulaires ou documents à la main',
      'Les entreprises dont la facture Zapier ou Make augmente plus vite que l’usage',
    ],
    includes: [
      { title: 'Automatisation de workflows n8n', body: 'Des workflows qui relient e-mail, tableurs, CRM et comptabilité automatiquement.' },
      { title: 'Agents IA pour l’entreprise', body: 'Des agents qui lisent les demandes, agissent et transmettent les cas complexes à un humain.' },
      { title: 'Automatisation des leads et du CRM', body: 'Capter, qualifier et enregistrer les leads des formulaires et e-mails dans le CRM.' },
      { title: 'Traitement des documents et e-mails', body: 'Extraire les données des factures, contrats et formulaires.' },
      { title: 'Intégrations API et webhooks', body: 'Relier tout système doté d’une API au reste de vos outils.' },
      { title: 'Migration de Zapier et Make vers n8n', body: 'Transférer vos workflows vers n8n auto-hébergé pour réduire les coûts.' },
    ],
    faq: [
      {
        q: 'Qu’est-ce que l’automatisation IA ?',
        a: 'Des workflows qui relient vos outils et utilisent l’IA pour lire les données et prendre des décisions simples, afin que les tâches répétitives se fassent sans intervention manuelle.',
      },
      {
        q: 'Pourquoi utiliser n8n ?',
        a: 'n8n est flexible et peut être auto-hébergé. Vos données restent sous votre contrôle et le coût est souvent bien inférieur à celui des outils facturés à l’exécution.',
      },
      {
        q: 'Mes données sont-elles en sécurité ?',
        a: 'n8n peut tourner sur votre propre serveur, chaque intégration reçoit le minimum de droits, et nous définissons clairement quelles données sont envoyées aux modèles d’IA. Cela facilite la conformité au RGPD.',
      },
    ],
    keywords: [
      'automatisation IA',
      'expert n8n',
      'automatisation des processus',
      'agence n8n',
      'agents IA entreprise',
      'alternative Zapier n8n',
    ],
  },

  'ai-chatbot-development': {
    name: 'Développement de chatbot IA',
    metaTitle: 'Création de chatbot IA sur mesure | Agence chatbot',
    metaDescription:
      'Chatbots IA sur mesure avec OpenAI et RAG, qui répondent à partir de vos propres contenus : support, ventes et connaissances internes. Pour la France et l’Europe.',
    h1: 'Développement de chatbot IA',
    summary: 'Chatbots OpenAI sur mesure, entraînés sur vos contenus, pour le support, la vente et la connaissance interne.',
    intro: [
      'Nous créons des chatbots IA sur mesure qui répondent à partir de vos propres contenus : pages d’aide, données produit, politiques et anciens tickets. Grâce à la génération augmentée par récupération (RAG) avec OpenAI ou d’autres modèles de langage, le chatbot recherche la bonne information avant de répondre. Les réponses restent exactes et propres à votre entreprise.',
      'Le chatbot peut fonctionner sur votre site, votre application ou WhatsApp, répondre en français et dans d’autres langues, et passer la main à un conseiller si nécessaire.',
    ],
    whoFor: [
      'Les équipes support qui répondent chaque jour aux mêmes questions',
      'Les sites qui veulent des réponses instantanées et collecter les coordonnées des visiteurs',
      'Les entreprises dont la documentation interne est difficile à parcourir',
      'Les produits SaaS qui ajoutent un assistant IA dans l’application',
    ],
    includes: [
      { title: 'Chatbot sur mesure', body: 'Un chatbot à la voix de votre marque qui répond uniquement à partir de vos contenus.' },
      { title: 'RAG sur votre base de connaissances', body: 'Recherche dans vos documents avant chaque réponse pour limiter les erreurs.' },
      { title: 'Chatbots site web et WhatsApp', body: 'Intégration sur votre site, votre application ou WhatsApp Business.' },
      { title: 'Actions et appels d’outils', body: 'Prendre rendez-vous, retrouver une commande ou créer un ticket depuis la conversation.' },
      { title: 'Intégration de LLM dans vos applications', body: 'Ajouter des fonctionnalités d’IA à votre produit existant.' },
      { title: 'Garde-fous et transfert vers un humain', body: 'Des limites claires, un transfert à votre équipe et une amélioration continue.' },
    ],
    faq: [
      {
        q: 'Qu’est-ce qu’un chatbot IA sur mesure ?',
        a: 'Un chatbot qui utilise un modèle de langage comme GPT mais répond uniquement à partir des contenus de votre entreprise, au lieu de réponses génériques issues d’Internet.',
      },
      {
        q: 'Qu’est-ce qu’un chatbot RAG ?',
        a: 'Un chatbot qui, avant chaque réponse, recherche les passages pertinents dans vos documents et s’appuie dessus. Les réponses sont plus précises et vérifiables.',
      },
      {
        q: 'Combien coûte le développement d’un chatbot IA ?',
        a: 'Cela dépend des sources de contenu, des canaux et des actions souhaitées. Après un court appel, vous recevez un périmètre écrit avec un prix par jalon et une estimation du coût mensuel du modèle.',
      },
    ],
    keywords: [
      'création chatbot IA',
      'développement chatbot',
      'chatbot ChatGPT entreprise',
      'chatbot RAG',
      'chatbot WhatsApp',
      'agence chatbot',
    ],
  },

  'laravel-development': {
    name: 'Développement Laravel',
    metaTitle: 'Développeur Laravel freelance | Agence Laravel à distance',
    metaDescription:
      'Applications Laravel sur mesure, API REST, back-offices, migrations de version et maintenance de projets existants. Développeur Laravel à distance.',
    h1: 'Développement Laravel',
    summary: 'Applications Laravel sur mesure, API REST, rôles et permissions, files d’attente, tests et mises à niveau.',
    intro: [
      'Nous proposons le développement Laravel : applications web sur mesure, API REST, back-offices et backends SaaS, ainsi que la mise à niveau et la correction de projets Laravel existants. Le code suit les conventions Laravel, est couvert par des tests et documenté, pour que n’importe quel développeur Laravel puisse le reprendre.',
      'Laravel convient particulièrement aux applications métier, portails, boutiques et produits SaaS qui doivent être développés vite tout en restant sûrs et maintenables.',
    ],
    whoFor: [
      'Les entreprises qui veulent une application web ou un SaaS sur mesure en Laravel',
      'Les équipes qui ont besoin d’une API REST Laravel pour un frontend web ou mobile',
      'Les propriétaires d’une ancienne application Laravel à mettre à niveau ou stabiliser',
      'Les agences qui cherchent un développeur Laravel pour le backend',
    ],
    includes: [
      { title: 'Applications web Laravel sur mesure', body: 'Portails, outils internes, tableaux de bord et plateformes SaaS.' },
      { title: 'Développement d’API REST Laravel', body: 'API documentées pour applications mobiles et frontends avec Sanctum ou Passport.' },
      { title: 'Authentification, rôles et permissions', body: 'Rôles et permissions à plusieurs niveaux avec Spatie Permission.' },
      { title: 'Migration et mise à niveau Laravel', body: 'Mise à jour sûre des anciennes versions vers la version actuelle, sans perte de données.' },
      { title: 'Maintenance et support Laravel', body: 'Corrections de bugs, optimisation des performances et mises à jour de sécurité.' },
      { title: 'E-commerce et CMS Laravel', body: 'Boutiques en ligne et gestion de contenu avec paiement intégré.' },
    ],
    faq: [
      {
        q: 'Que comprend votre service de développement Laravel ?',
        a: 'Applications Laravel sur mesure, API REST, authentification et permissions, files d’attente, tests automatisés, ainsi que mise à niveau et maintenance de projets existants.',
      },
      {
        q: 'Pouvez-vous mettre à niveau un ancien projet Laravel ?',
        a: 'Oui. Nous auditons le projet, le mettons à jour par étapes et exécutons les tests à chaque étape jusqu’à la version actuelle.',
      },
      {
        q: 'Combien coûte un projet Laravel ?',
        a: 'Cela dépend du périmètre, des intégrations et du calendrier. Après un appel, vous recevez un devis écrit par jalon, ou vous pouvez engager un développeur Laravel dédié au mois.',
      },
    ],
    keywords: [
      'développeur Laravel freelance',
      'agence Laravel',
      'développement Laravel',
      'développeur PHP Laravel',
      'migration Laravel',
      'maintenance Laravel',
    ],
  },

  'mern-stack-development': {
    name: 'Développement MERN',
    metaTitle: 'Développeur MERN Stack | Équipe à distance',
    metaDescription:
      'Applications web avec MongoDB, Express, React et Node.js, avec temps réel et API propres. Développeurs MERN à distance pour startups.',
    h1: 'Développement MERN Stack',
    summary: 'Applications MongoDB, Express, React et Node.js avec fonctionnalités temps réel et API propres.',
    intro: [
      'Le développement MERN consiste à construire une application web entièrement en JavaScript : MongoDB pour les données, Express et Node.js pour l’API et React pour l’interface. Nous réalisons des applications MERN de bout en bout, du modèle de données et de l’API jusqu’au frontend React et au déploiement.',
      'La stack MERN convient aux produits avec du temps réel (chat, mises à jour en direct, notifications) et aux projets qui prévoient une application web et une application React Native.',
    ],
    whoFor: [
      'Les startups qui construisent un produit ou un SaaS en JavaScript',
      'Les produits avec chat, mises à jour en direct ou notifications',
      'Les équipes qui prévoient une application web et une application React Native ensemble',
      'Les applications MERN ou Node.js existantes qui ont besoin d’évolutions ou de corrections',
    ],
    includes: [
      { title: 'Applications MERN complètes', body: 'Du modèle de données au déploiement, par une seule équipe.' },
      { title: 'API Node.js et Express', body: 'API REST sécurisées et documentées avec authentification JWT.' },
      { title: 'Frontends React', body: 'Interfaces rapides et responsives avec une gestion d’état claire.' },
      { title: 'Applications temps réel avec Socket.io', body: 'Chat, notifications et tableaux de bord en direct.' },
      { title: 'Modélisation MongoDB', body: 'Structure des documents et index adaptés à vos requêtes.' },
      { title: 'MVP et SaaS en MERN', body: 'Lancer rapidement une première version puis la faire évoluer.' },
    ],
    faq: [
      {
        q: 'Qu’est-ce que le développement MERN ?',
        a: 'Le développement d’une application web avec MongoDB, Express, React et Node.js, c’est-à-dire du JavaScript à tous les niveaux, de la base de données à l’interface.',
      },
      {
        q: 'Quand choisir MERN plutôt que Laravel ?',
        a: 'MERN convient aux applications temps réel et aux produits qui partagent du code avec une application React Native. Laravel convient aux applications métier avec beaucoup de relations entre les données. Nous vous aidons à choisir.',
      },
      {
        q: 'Travaillez-vous sur des applications Node.js ou React existantes ?',
        a: 'Oui. Nous examinons d’abord le code existant, puis réalisons évolutions, corrections ou optimisations par ordre de priorité.',
      },
    ],
    keywords: [
      'développeur MERN',
      'développement MERN stack',
      'développeur Node.js freelance',
      'développeur React',
      'développement JavaScript',
      'agence MERN',
    ],
  },

  'computer-vision-development': {
    name: 'Vision par ordinateur',
    metaTitle: 'Développement vision par ordinateur | Détection YOLO',
    metaDescription:
      'Systèmes de vision par ordinateur sur mesure : détection d’objets YOLO, reconnaissance d’images, analyse vidéo, OCR et contrôle qualité, en API ou sur appareil.',
    h1: 'Développement en vision par ordinateur',
    summary: 'Détection d’objets YOLO sur mesure, reconnaissance d’images et analyse vidéo, déployées en API.',
    intro: [
      'Nous développons des systèmes de vision par ordinateur sur mesure qui détectent, comptent et suivent des objets dans les images et les vidéos. Avec YOLO et OpenCV, nous annotons vos données, entraînons un modèle, mesurons sa précision sur des exemples réels et le déployons derrière une API ou sur un appareil.',
      'Cas d’usage courants : contrôle qualité visuel en production, analyse vidéo et lecture automatique de documents. Le système peut alimenter des alertes, des tableaux de bord ou vos logiciels existants.',
    ],
    whoFor: [
      'Les entreprises qui doivent détecter automatiquement des objets, défauts ou événements',
      'Les équipes qui visionnent aujourd’hui les vidéos de caméras à la main',
      'Les produits qui ajoutent la reconnaissance d’images comme fonctionnalité',
      'Les chercheurs et startups qui transforment un prototype en système utilisable',
    ],
    includes: [
      { title: 'Collecte et annotation de données', body: 'Rassembler et annoter les images avec précision pour l’entraînement.' },
      { title: 'Entraînement de modèles YOLO sur mesure', body: 'Un modèle de détection entraîné sur vos données, avec une précision mesurée.' },
      { title: 'Contrôle qualité visuel', body: 'Détecter automatiquement défauts et anomalies en production.' },
      { title: 'Analyse vidéo', body: 'Compter et suivre personnes, véhicules et événements en vidéo en direct.' },
      { title: 'OCR et IA documentaire', body: 'Lire le texte des documents, panneaux et images.' },
      { title: 'Déploiement cloud ou edge', body: 'Exécution via API ou sur des appareils proches des caméras.' },
    ],
    faq: [
      {
        q: 'Qu’est-ce que le développement en vision par ordinateur ?',
        a: 'La création de systèmes qui comprennent les images et vidéos : détecter, compter et suivre des objets, lire du texte, puis déployer cette capacité en API ou sur un appareil.',
      },
      {
        q: 'Qu’est-ce que la détection d’objets YOLO ?',
        a: 'YOLO est une famille de modèles rapides qui déterminent la position et le type de chaque objet d’une image en une seule étape, en temps réel sur la vidéo.',
      },
      {
        q: 'Combien d’images faut-il pour entraîner un modèle ?',
        a: 'Cela dépend de la difficulté et du nombre de classes. Nous commençons souvent avec un petit jeu de données, mesurons la précision, puis décidons combien de données supplémentaires sont nécessaires.',
      },
    ],
    keywords: [
      'vision par ordinateur',
      'détection d’objets YOLO',
      'reconnaissance d’images IA',
      'contrôle qualité par IA',
      'analyse vidéo IA',
      'développement OCR',
    ],
  },
}
