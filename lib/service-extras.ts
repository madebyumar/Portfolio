/**
 * Extra sub-services, FAQs and keywords per service page, added from the
 * phrases that top-ranking competitor service pages target (Dec 2026 SERP
 * research: Toptal, Upwork, ScienceSoft, Itransition, Webkul, MindInventory,
 * Clutch). Merged into SERVICES in lib/services.ts.
 */
type Item = { title: string; body: string }
type Faq = { q: string; a: string }
export interface ServiceExtra {
  includes: Item[]
  faq: Faq[]
  keywords: string[]
}

const remoteFaq = (name: string): Faq => ({
  q: `Do you work with clients in the US, UK, UAE and Saudi Arabia?`,
  a: `Yes. My team works remotely with businesses worldwide, including the United States, United Kingdom, UAE (Dubai, Abu Dhabi), Saudi Arabia, Qatar, Kuwait, Europe and Australia. ${name} projects run on a shared schedule with regular calls, written updates and milestone demos, so the time difference does not slow delivery.`,
})

const hireFaq = (role: string): Faq => ({
  q: `Can I hire a dedicated ${role} or a full team?`,
  a: `Yes. You can hire one dedicated ${role} on a monthly basis, a small team for a fixed-scope project, or hourly help for fixes and small features. All engagements start with a short scoping call and a written quote.`,
})

export const SERVICE_EXTRAS: Record<string, ServiceExtra> = {
  'full-stack-development': {
    includes: [
      { title: 'Dedicated full-stack developers', body: 'Hire a dedicated full-stack developer or an offshore team that works as an extension of your in-house team, monthly or per project.' },
      { title: 'MVP and SaaS product development', body: 'From idea to a launched MVP in milestones, then scaling the product with new features, billing and multi-tenant accounts.' },
      { title: 'Legacy app modernisation', body: 'Rebuilding or migrating old PHP, jQuery or monolithic apps to a modern Laravel, Node.js, React or Next.js stack.' },
      { title: 'Maintenance and support', body: 'Ongoing bug fixes, security updates, monitoring and small features after launch, on a monthly support plan.' },
    ],
    faq: [hireFaq('full-stack developer'), remoteFaq('Full-stack')],
    keywords: ['hire full stack developer', 'offshore full stack development', 'dedicated full stack developers', 'MVP development services', 'full stack development company', 'hire full stack developer UAE', 'full stack developer for startups'],
  },
  'frontend-development': {
    includes: [
      { title: 'Figma to React and Next.js', body: 'Pixel-accurate conversion of Figma or Adobe XD designs into responsive React or Next.js components.' },
      { title: 'Frontend performance and Core Web Vitals', body: 'Speeding up slow frontends: bundle size, image optimisation, server rendering and Core Web Vitals fixes.' },
      { title: 'Frontend migration', body: 'Migrating jQuery, AngularJS or old React apps to modern React, Next.js and TypeScript.' },
      { title: 'Dedicated frontend developers', body: 'Hire a dedicated React or Next.js developer to work inside your team on a monthly basis.' },
    ],
    faq: [hireFaq('frontend developer'), remoteFaq('Frontend')],
    keywords: ['hire React developer', 'hire Next.js developer', 'Figma to React', 'React development services', 'Next.js development company', 'frontend development company', 'hire frontend developer UK'],
  },
  'backend-development': {
    includes: [
      { title: 'Third-party API integration', body: 'Connecting payment gateways, CRMs, ERPs, shipping, maps and AI APIs to your backend with retries and logging.' },
      { title: 'Database design and optimisation', body: 'Schema design, indexing and query tuning for MySQL, PostgreSQL and MongoDB as data grows.' },
      { title: 'Cloud deployment and DevOps', body: 'Docker, CI/CD pipelines and deployment to AWS, DigitalOcean or a VPS, with backups and monitoring.' },
      { title: 'Backend maintenance and scaling', body: 'Fixing bottlenecks, adding caching and queues, and keeping dependencies and security patches up to date.' },
    ],
    faq: [hireFaq('backend developer'), remoteFaq('Backend')],
    keywords: ['hire backend developer', 'API development services', 'API integration services', 'backend development company', 'Node.js development services', 'Python backend development', 'hire backend developer USA'],
  },
  'ui-ux-design': {
    includes: [
      { title: 'SaaS and dashboard UX design', body: 'Clear dashboards, onboarding and settings flows for SaaS products and internal tools.' },
      { title: 'Mobile app UI design', body: 'iOS and Android app screens that follow platform conventions and hand over cleanly to developers.' },
      { title: 'UX audit and redesign', body: 'A review of an existing product with prioritised fixes, then a redesign of the screens that lose users.' },
      { title: 'Website and landing page design', body: 'Conversion-focused website and landing page designs, ready for Next.js or WordPress builds.' },
    ],
    faq: [hireFaq('UI/UX designer'), remoteFaq('Design')],
    keywords: ['UI UX design agency', 'hire UI UX designer', 'SaaS UX design', 'mobile app UI design', 'UX audit services', 'Figma design services', 'UI UX design company Dubai'],
  },
  'software-testing-qa': {
    includes: [
      { title: 'Test automation services', body: 'Automated end-to-end tests with Playwright or Cypress, plus API tests, running in your CI pipeline.' },
      { title: 'QA outsourcing', body: 'An outsourced QA engineer or team that tests every release so your developers can focus on building.' },
      { title: 'Mobile app testing', body: 'Functional and regression testing of iOS and Android apps across real devices and screen sizes.' },
      { title: 'Performance and security testing', body: 'Load tests that show where the app slows down, plus checks for common security issues before launch.' },
    ],
    faq: [hireFaq('QA engineer'), remoteFaq('Testing')],
    keywords: ['QA outsourcing', 'test automation services', 'software testing company', 'hire QA engineer', 'automation testing services', 'mobile app testing services', 'manual testing services'],
  },
  'web-development': {
    includes: [
      { title: 'Custom web application development', body: 'Browser-based software built for your workflows: portals, CRMs, booking systems and internal tools.' },
      { title: 'E-commerce development', body: 'Custom online stores and marketplaces with payments, inventory, shipping and admin dashboards.' },
      { title: 'Progressive web apps (PWA)', body: 'Web apps that install on phones, work offline and load fast on slow networks.' },
      { title: 'Website maintenance and support', body: 'Monthly plans for updates, backups, security patches, uptime monitoring and small changes.' },
    ],
    faq: [hireFaq('web developer'), remoteFaq('Web development')],
    keywords: ['custom web application development', 'web development company', 'hire web developer', 'web app development services', 'ecommerce website development', 'web development services USA', 'web development company Dubai'],
  },
  'app-development': {
    includes: [
      { title: 'Cross-platform app development', body: 'One React Native codebase for iOS and Android, so you launch on both stores for less.' },
      { title: 'iOS and Android app development', body: 'Mobile apps published to the App Store and Google Play, with push notifications, payments and offline support.' },
      { title: 'App backend and admin panel', body: 'The API, database and admin dashboard behind your app, built in Laravel or Node.js.' },
      { title: 'App maintenance and updates', body: 'OS updates, bug fixes, store releases and new features after launch.' },
    ],
    faq: [hireFaq('app developer'), remoteFaq('App development')],
    keywords: ['mobile app development company', 'hire app developer', 'React Native development services', 'cross platform app development', 'iOS and Android app development', 'app development company Dubai', 'app development services USA'],
  },
  'ai-automation': {
    includes: [
      { title: 'n8n workflow automation', body: 'n8n workflows, self-hosted or cloud, that connect your apps and move data without manual copy-paste.' },
      { title: 'AI agents for business', body: 'AI agents that qualify leads, answer emails, update CRMs and draft documents using OpenAI or Claude.' },
      { title: 'CRM and lead automation', body: 'Automatic lead capture, enrichment, follow-up emails and CRM updates for HubSpot, Pipedrive or Zoho.' },
      { title: 'Zapier and Make migration', body: 'Moving expensive Zapier or Make automations to n8n to cut monthly costs and remove task limits.' },
    ],
    faq: [hireFaq('automation expert'), remoteFaq('Automation')],
    keywords: ['n8n automation agency', 'hire n8n expert', 'AI agent development', 'business process automation', 'workflow automation services', 'AI automation agency', 'n8n developer for hire'],
  },
  'ai-chatbot-development': {
    includes: [
      { title: 'Custom GPT chatbots', body: 'Chatbots built on OpenAI, Claude or open-source models, trained on your documents, website and FAQs.' },
      { title: 'WhatsApp and website chatbots', body: 'AI assistants for your website, WhatsApp Business and support inbox that hand over to humans when needed.' },
      { title: 'Customer support automation', body: 'AI that answers common tickets, looks up orders and escalates the rest to your team.' },
      { title: 'LLM integration into existing apps', body: 'Adding AI chat, search and summarisation to your current Laravel, Node.js or Python product.' },
    ],
    faq: [hireFaq('AI chatbot developer'), remoteFaq('Chatbot')],
    keywords: ['chatbot development company', 'custom GPT chatbot development', 'hire chatbot developer', 'WhatsApp chatbot development', 'conversational AI development', 'LLM integration services', 'AI chatbot development company UAE'],
  },
  'laravel-development': {
    includes: [
      { title: 'Laravel migration and upgrade services', body: 'Moving legacy PHP or CodeIgniter apps to Laravel, and upgrading old Laravel versions to the latest release.' },
      { title: 'Laravel maintenance and support', body: 'Monthly support for bug fixes, security patches, dependency updates and server monitoring.' },
      { title: 'Laravel e-commerce and CMS development', body: 'Online stores, booking systems and custom admin panels built with Laravel and Filament or Nova.' },
      { title: 'Dedicated Laravel developers', body: 'Hire a dedicated Laravel developer or offshore Laravel team to work inside your project, monthly or per milestone.' },
    ],
    faq: [hireFaq('Laravel developer'), remoteFaq('Laravel')],
    keywords: ['Laravel development company', 'hire dedicated Laravel developer', 'offshore Laravel development', 'Laravel migration services', 'Laravel maintenance and support', 'hire Laravel developer UAE', 'hire Laravel developer USA'],
  },
  'mern-stack-development': {
    includes: [
      { title: 'Dedicated MERN stack developers', body: 'Hire a dedicated MERN developer or team on a monthly basis, working in your tools and sprint process.' },
      { title: 'MERN SaaS and MVP development', body: 'Launch an MVP or SaaS on MongoDB, Express, React and Node.js, built to scale after launch.' },
      { title: 'Migration to the MERN stack', body: 'Moving legacy PHP or monolithic apps to Node.js and React, one module at a time.' },
      { title: 'Real-time apps with Socket.io', body: 'Chat, live dashboards, notifications and collaboration features with WebSockets.' },
    ],
    faq: [hireFaq('MERN stack developer'), remoteFaq('MERN')],
    keywords: ['hire dedicated MERN stack developers', 'MERN stack development company', 'hire Node.js developer', 'hire React developer', 'MERN MVP development', 'MERN stack developer UAE', 'offshore MERN developers'],
  },
  'computer-vision-development': {
    includes: [
      { title: 'Custom object detection models', body: 'YOLO models trained on your images to detect products, defects, people, vehicles or safety gear.' },
      { title: 'Video analytics and CCTV AI', body: 'Real-time analysis of camera feeds for counting, tracking, intrusion alerts and compliance checks.' },
      { title: 'OCR and document AI', body: 'Reading text, number plates, invoices and IDs from images and scans into structured data.' },
      { title: 'Edge and cloud deployment', body: 'Deploying vision models as an API, on a GPU server or on edge devices such as Jetson.' },
    ],
    faq: [hireFaq('computer vision engineer'), remoteFaq('Computer vision')],
    keywords: ['computer vision development company', 'hire computer vision engineer', 'object detection services', 'video analytics solutions', 'YOLO development services', 'OCR development services', 'AI image recognition services'],
  },
}
