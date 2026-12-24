import type { Project } from '@/lib/data/types'
/**
 * Service landing pages (/services/[slug]). Each page targets one commercial keyword
 * cluster, modelled on what ranks for it (Upwork/Clutch/agency pages): answer-first intro,
 * deliverables, use cases, process, stack, related work, FAQ. Keep every claim verifiable:
 * no invented prices, client counts or results.
 */
import { SERVICE_EXTRAS } from './service-extras'

export interface ServiceFaq {
  q: string
  a: string
}

export interface ServiceDef {
  slug: string
  /** Short name used in nav, cards and breadcrumbs. */
  name: string
  /** <title> (the layout appends " — Umar Shoaib"); keep under ~45 chars. */
  metaTitle: string
  metaDescription: string
  h1: string
  eyebrow: string
  /** Main query this page is built to rank for. */
  primaryKeyword: string
  keywords: string[]
  /** Answer-first opening: the first paragraph should answer "what is it / who does it" on its own. */
  intro: string[]
  whoFor: string[]
  includes: { title: string; body: string }[]
  useCases: string[]
  stack: string[]
  /** Lower-case terms matched against project tech/category to show related case studies. */
  techMatch: string[]
  blogSlugs: string[]
  faq: ServiceFaq[]
  ogChips: string[]
  /** One-line summary for the /services hub and the home page. */
  summary: string
}

const BASE_SERVICES: ServiceDef[] = [
  {
    slug: 'full-stack-development',
    name: 'Full-Stack Development',
    metaTitle: 'Hire Full-Stack Developers | Remote Team for US, UK & UAE',
    metaDescription:
      'Hire a full-stack team for your web app, SaaS or AI product: design, frontend, backend, QA and launch. Remote, milestone-based, for US, UK and Gulf businesses.',
    h1: 'Full-Stack Development Services',
    eyebrow: 'DESIGN · FRONTEND · BACKEND · QA · DEVOPS',
    primaryKeyword: 'full stack development services',
    keywords: [
      'full stack development services',
      'full stack development company',
      'hire full stack developer',
      'full stack developers for hire',
      'full stack web development services',
      'end-to-end software development',
      'dedicated development team',
      'full stack development company Pakistan',
      'custom software development services',
      'software development team for hire',
    ],
    intro: [
      'Full-stack development services cover every layer of a software product: UI/UX design, the frontend users interact with, the backend and APIs, the database, testing and deployment. I lead a team of developers, designers and QA engineers that takes your product through all of these stages, so you get one accountable team instead of coordinating several freelancers.',
      'We build web applications, SaaS platforms, dashboards, mobile app backends and AI-powered features with Laravel, the MERN stack, Next.js and Python, and we work remotely with startups and businesses worldwide from Pakistan.',
    ],
    whoFor: [
      'Founders who want one team to design, build and launch their product',
      'Companies that need a dedicated development team without hiring in-house',
      'Agencies that need a reliable white-label development partner',
      'Teams whose product needs design, development and QA working in sync',
    ],
    includes: [
      { title: 'UI/UX design', body: 'User research, wireframes, Figma prototypes and a design system the frontend is built from.' },
      { title: 'Frontend development', body: 'Responsive React and Next.js interfaces that are fast, accessible and match the design pixel for pixel.' },
      { title: 'Backend and API development', body: 'Laravel, Node.js and Python backends with secure, documented REST APIs, authentication and roles.' },
      { title: 'Database architecture', body: 'MySQL, PostgreSQL or MongoDB schemas, indexing and migrations designed for growth.' },
      { title: 'Testing and QA', body: 'Automated unit, API and end-to-end tests plus manual QA before every release.' },
      { title: 'DevOps and deployment', body: 'Docker, CI/CD pipelines, cloud or VPS hosting, monitoring and backups.' },
    ],
    useCases: [
      'SaaS product from first design to paying users',
      'Business platform with admin, staff and customer roles',
      'Web app plus API for a React Native mobile app',
      'Rebuilding a legacy system on a modern stack',
      'AI-powered product with chat, search or automation features',
      'Ongoing development team for an existing product',
    ],
    stack: ['Figma', 'React', 'Next.js', 'TypeScript', 'Laravel', 'Node.js', 'Python', 'MySQL', 'PostgreSQL', 'MongoDB', 'Playwright', 'Docker'],
    techMatch: ['mern stack', 'laravel', 'react.js', 'node.js', 'full stack developer', 'rest api'],
    blogSlugs: [
      'mern-vs-laravel-backend-guide',
      'freelance-full-stack-developer-tips',
      'laravel-rest-api-best-practices',
      'mysql-vs-postgresql-web-apps',
    ],
    faq: [
      { q: 'What are full-stack development services?', a: 'Building a complete software product, covering design, frontend, backend, APIs, database, testing and deployment, with one team responsible for all of it.' },
      { q: 'Do you work alone or with a team?', a: 'I lead a team of developers, UI/UX designers and QA engineers. I stay your main point of contact and technical lead, and the team scales with the size of the project.' },
      { q: 'Which tech stack do you use for full-stack development?', a: 'Mainly Laravel or Node.js on the backend, React and Next.js on the frontend, and MySQL, PostgreSQL or MongoDB for data, with Python for AI features. We choose the stack per project.' },
      { q: 'Can I hire a dedicated full-stack team?', a: 'Yes. Besides fixed-scope projects, you can engage the team on a monthly basis to work on your product as an extension of your own team.' },
      { q: 'How much do full-stack development services cost?', a: 'It depends on scope, the number of roles involved and the timeline. We send a written scope with milestone pricing after a discovery call, so every phase has an agreed cost.' },
      { q: 'Do you provide support after launch?', a: 'Yes. Maintenance, monitoring, bug fixes and new features after launch are available as a support plan agreed with the project.' },
    ],
    ogChips: ['UI/UX', 'Frontend', 'Backend', 'QA'],
    summary: 'One team for design, frontend, backend, APIs, testing and deployment.',
  },
  {
    slug: 'frontend-development',
    name: 'Frontend Development',
    metaTitle: 'Hire Frontend Developers | React & Next.js for US, UK, UAE',
    metaDescription:
      'Hire React and Next.js frontend developers for fast, responsive, SEO-friendly sites and dashboards. Remote team for businesses in the US, UK and UAE.',
    h1: 'Frontend Development Services',
    eyebrow: 'REACT · NEXT.JS · TYPESCRIPT',
    primaryKeyword: 'frontend development services',
    keywords: [
      'frontend development services',
      'front end development company',
      'React development services',
      'Next.js development services',
      'hire React developer',
      'hire frontend developer',
      'Figma to React',
      'website speed optimization',
      'Core Web Vitals optimization',
      'responsive web design development',
    ],
    intro: [
      'Frontend development services turn designs into the fast, responsive interfaces your users actually touch. My team builds React and Next.js frontends from Figma designs, connects them to your APIs, and tunes them for speed, accessibility and search visibility.',
      'We handle new builds, redesigns of existing products, admin dashboards and performance fixes for slow sites that fail Core Web Vitals.',
    ],
    whoFor: [
      'Startups with designs ready that need a production-quality frontend',
      'Backend teams that need a strong React or Next.js frontend',
      'Businesses whose site is slow, outdated or broken on mobile',
      'SaaS products that need a cleaner, faster dashboard',
    ],
    includes: [
      { title: 'Figma to React / Next.js', body: 'Pixel-accurate, responsive implementation of your designs as reusable components.' },
      { title: 'Web app and dashboard UIs', body: 'Data tables, charts, forms and multi-step flows with solid state management.' },
      { title: 'Next.js and SEO-ready frontends', body: 'Server rendering, metadata and structured data so pages are fast and indexable.' },
      { title: 'Performance optimisation', body: 'Bundle, image and font optimisation to improve LCP, INP and CLS scores.' },
      { title: 'Accessibility', body: 'Semantic markup, keyboard support and contrast checks aligned with WCAG.' },
      { title: 'API integration', body: 'Connecting the UI to REST or GraphQL APIs with loading, error and empty states handled.' },
    ],
    useCases: [
      'Marketing site rebuilt in Next.js for speed and SEO',
      'SaaS dashboard with charts, filters and role-based views',
      'Design system and component library for a product team',
      'Converting a Figma prototype into a working web app',
      'Fixing a slow site that fails Core Web Vitals',
      'Migrating a jQuery or legacy frontend to React',
    ],
    stack: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Vue.js', 'Redux / Zustand', 'React Query', 'HTML5 / CSS3', 'Figma', 'Storybook', 'Playwright'],
    techMatch: ['react.js', 'vue', 'next.js', 'website', 'react'],
    blogSlugs: ['mern-vs-laravel-backend-guide', 'freelance-full-stack-developer-tips', 'laravel-ai-chatbot-openai-streaming'],
    faq: [
      { q: 'What do frontend development services include?', a: 'Turning designs into responsive interfaces, building components and dashboards, connecting them to APIs, and optimising speed, accessibility and SEO.' },
      { q: 'Why use React or Next.js for the frontend?', a: 'React has the largest ecosystem for building interactive interfaces, and Next.js adds server rendering, routing and image optimisation, which make sites faster and easier for search engines to index.' },
      { q: 'Can you convert my Figma designs into code?', a: 'Yes. We build responsive, reusable React components from Figma and match spacing, typography and states closely, including hover, loading and error states.' },
      { q: 'Can you speed up my existing website?', a: 'Yes. We measure Core Web Vitals, then fix the main causes, which are usually large JavaScript bundles, unoptimised images and fonts, and layout shifts.' },
      { q: 'Do you build accessible interfaces?', a: 'Yes. We use semantic HTML, keyboard navigation, focus states, alt text and colour contrast checks as part of the build, not as an afterthought.' },
      { q: 'Do you also design the UI?', a: 'Yes. Our UI/UX designers can create the designs first, or we can build from designs you already have.' },
    ],
    ogChips: ['React', 'Next.js', 'TypeScript', 'Performance'],
    summary: 'React and Next.js interfaces from Figma, dashboards and Core Web Vitals fixes.',
  },
  {
    slug: 'backend-development',
    name: 'Backend Development',
    metaTitle: 'Hire Backend Developers | APIs & Systems for US, UK & UAE',
    metaDescription:
      'Hire backend developers for secure APIs, databases, integrations and scalable systems in Laravel, Node.js and Python. Remote team for US, UK and Gulf clients.',
    h1: 'Backend Development Services',
    eyebrow: 'APIS · DATABASES · LARAVEL · NODE.JS · PYTHON',
    primaryKeyword: 'backend development services',
    keywords: [
      'backend development services',
      'backend development company',
      'API development services',
      'REST API development',
      'hire backend developer',
      'Node.js backend development',
      'Python backend development',
      'database design services',
      'third-party API integration services',
      'scalable backend architecture',
    ],
    intro: [
      'Backend development services build the server side of an application: the APIs, business logic, database, authentication, background jobs and integrations that every web and mobile app relies on. Backend work is my core speciality, and my team builds backends in Laravel, Node.js and Python that are secure, tested and documented.',
      'We design APIs for web frontends, mobile apps and partner integrations, and we fix, scale and modernise existing backends that have become slow or fragile.',
    ],
    whoFor: [
      'Mobile and frontend teams that need a reliable API',
      'Products whose backend is slow, insecure or hard to change',
      'Businesses connecting several systems through APIs',
      'Startups that need a backend designed to scale past launch',
    ],
    includes: [
      { title: 'REST API development', body: 'Versioned, documented APIs with validation, pagination, rate limiting and consistent errors.' },
      { title: 'Database design and optimisation', body: 'Schemas, indexes, query tuning and migrations for MySQL, PostgreSQL and MongoDB.' },
      { title: 'Authentication and security', body: 'Token and session auth, roles and permissions, encryption and OWASP-aligned hardening.' },
      { title: 'Queues and background jobs', body: 'Emails, imports, reports and AI tasks processed reliably in the background with retries.' },
      { title: 'Third-party integrations', body: 'Payments, CRMs, email, maps, webhooks and AI APIs connected through clean service layers.' },
      { title: 'Scaling and maintenance', body: 'Caching, load handling, monitoring, logging and upgrades for backends already in production.' },
    ],
    useCases: [
      'API backend for a React Native or Flutter app',
      'Multi-tenant SaaS backend with roles and billing',
      'Integration layer between a CRM, ERP and website',
      'Speeding up a slow API with caching and query fixes',
      'Machine learning model served as a production API',
      'Upgrading an outdated backend to a supported framework',
    ],
    stack: ['Laravel', 'PHP 8', 'Node.js', 'Express', 'Python', 'FastAPI', 'Flask', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Docker'],
    techMatch: ['rest api', 'laravel', 'node.js', 'flask', 'mysql', 'multi-role auth'],
    blogSlugs: [
      'laravel-rest-api-best-practices',
      'laravel-sanctum-vs-passport-vs-jwt',
      'laravel-queues-background-jobs-guide',
      'mysql-vs-postgresql-web-apps',
      'deploy-flask-ml-api-production',
    ],
    faq: [
      { q: 'What is backend development?', a: 'Building the server side of software: APIs, business logic, databases, authentication, background jobs and integrations. Users never see it directly, but it decides how fast, secure and reliable the product is.' },
      { q: 'Which backend technologies do you use?', a: 'Laravel (PHP), Node.js with Express, and Python with FastAPI or Flask, with MySQL, PostgreSQL, MongoDB and Redis. We choose based on the product, team and hosting.' },
      { q: 'Can you build an API for my mobile app?', a: 'Yes. We build mobile-ready APIs with token authentication, pagination, push notification hooks and versioning so app updates do not break older versions.' },
      { q: 'How do you keep a backend secure?', a: 'Validated input, parameterised queries, proper authentication and authorisation, encrypted secrets, rate limiting, dependency updates and automated tests on critical paths.' },
      { q: 'Can you fix or scale our existing backend?', a: 'Yes. We start with a code and performance review, then fix the bottlenecks, which are often slow queries, missing indexes, no caching or blocking work that belongs in a queue.' },
      { q: 'Do you document the APIs?', a: 'Yes. APIs come with documentation, such as OpenAPI/Swagger or Postman collections, so frontend and partner developers can integrate quickly.' },
    ],
    ogChips: ['REST APIs', 'Laravel', 'Node.js', 'Python'],
    summary: 'Secure REST APIs, databases, auth, queues and integrations built to scale.',
  },
  {
    slug: 'ui-ux-design',
    name: 'UI/UX Design',
    metaTitle: 'UI/UX Design Services | Hire Designers for US, UK & UAE',
    metaDescription:
      'UI/UX design services for web and mobile apps: research, user flows, wireframes, Figma prototypes and design systems. Remote team for US, UK and UAE businesses.',
    h1: 'UI/UX Design Services',
    eyebrow: 'RESEARCH · WIREFRAMES · FIGMA · DESIGN SYSTEMS',
    primaryKeyword: 'UI/UX design services',
    keywords: [
      'UI/UX design services',
      'UI UX design company',
      'web app design services',
      'SaaS UI UX design',
      'mobile app UI UX design',
      'dashboard design services',
      'Figma design services',
      'UX audit',
      'product design services',
      'UI UX designer for hire',
    ],
    intro: [
      'UI/UX design services shape how a product works and feels before any code is written: who the users are, what they need to do, and the clearest way to let them do it. Our designers create user flows, wireframes, interactive Figma prototypes and a design system for your web app, SaaS dashboard or mobile app.',
      'Because design and development happen in the same team, every screen is designed with real data, states and technical limits in mind, so what you approve is what gets built.',
    ],
    whoFor: [
      'Founders who need an MVP designed before development starts',
      'SaaS products with low activation or confusing dashboards',
      'Businesses redesigning an outdated web app or site',
      'Development teams that need clear, buildable designs',
    ],
    includes: [
      { title: 'UX research and user flows', body: 'Understanding users and goals, then mapping the key journeys through the product.' },
      { title: 'Wireframes', body: 'Low-fidelity layouts to agree on structure and content before visual design.' },
      { title: 'UI design and prototypes', body: 'High-fidelity Figma screens and clickable prototypes for review and user testing.' },
      { title: 'Design systems', body: 'Colours, typography, components and states documented for consistent development.' },
      { title: 'UX audits', body: 'Reviewing an existing product for usability, accessibility and conversion problems with prioritised fixes.' },
      { title: 'Developer handover', body: 'Annotated Figma files, assets and support during implementation.' },
    ],
    useCases: [
      'MVP design for a new SaaS or marketplace',
      'Dashboard and data-heavy admin panel redesign',
      'Mobile app UI for iOS and Android',
      'Onboarding flow redesign to improve activation',
      'Design system for a growing product team',
      'UX audit before a major release',
    ],
    stack: ['Figma', 'FigJam', 'Design systems', 'Prototyping', 'User flows', 'Wireframing', 'Usability testing', 'WCAG accessibility', 'Responsive design', 'Material / iOS guidelines', 'Storybook', 'Tailwind CSS'],
    techMatch: ['website', 'app', 'react.js'],
    blogSlugs: ['freelance-full-stack-developer-tips', 'mern-vs-laravel-backend-guide'],
    faq: [
      { q: 'What is the difference between UI and UX design?', a: 'UX (user experience) design decides how the product works: the flows, structure and ease of completing tasks. UI (user interface) design decides how it looks: layout, colour, typography and components. Good products need both.' },
      { q: 'What do your UI/UX design services include?', a: 'Research and user flows, wireframes, high-fidelity Figma designs, clickable prototypes, a design system and handover to developers, or an audit of an existing product.' },
      { q: 'Which tools do your designers use?', a: 'Figma for design, prototyping and design systems, and FigJam for flows and workshops. Files are shared with you throughout the project.' },
      { q: 'Can you design and also develop the product?', a: 'Yes. Design and development are in the same team, so designs are realistic to build and the developers implement them accurately.' },
      { q: 'Do you design mobile apps?', a: 'Yes. We design iOS and Android app interfaces following platform conventions, as well as responsive web apps and dashboards.' },
      { q: 'What is a UX audit?', a: 'A structured review of an existing product that finds usability, accessibility and conversion issues, with a prioritised list of fixes and redesign suggestions.' },
    ],
    ogChips: ['Figma', 'Prototypes', 'Design Systems', 'UX Audits'],
    summary: 'Research, wireframes, Figma prototypes and design systems for web and mobile apps.',
  },
  {
    slug: 'software-testing-qa',
    name: 'Software Testing & QA',
    metaTitle: 'Software Testing & QA Services | Remote QA Team, US/UK/UAE',
    metaDescription:
      'Software testing and QA services: manual, automated, API, regression and performance testing to ship without bugs. Remote QA team for US, UK and Gulf clients.',
    h1: 'Software Testing & QA Services',
    eyebrow: 'MANUAL · AUTOMATION · API · PERFORMANCE',
    primaryKeyword: 'software testing services',
    keywords: [
      'software testing services',
      'QA services',
      'QA testing company',
      'test automation services',
      'web application testing',
      'API testing services',
      'manual testing services',
      'regression testing',
      'performance testing services',
      'mobile app testing services',
    ],
    intro: [
      'Software testing and QA services find bugs before your users do. Our QA engineers test web apps, mobile apps and APIs manually and with automated test suites, so every release is checked for broken features, regressions, performance problems and security gaps.',
      'We test products we build and products built by other teams, and we set up automated tests in your CI pipeline so quality checks run on every change, not just before launch.',
    ],
    whoFor: [
      'Teams shipping often without a dedicated QA engineer',
      'Products where every release seems to break something',
      'Startups preparing for launch, an investor demo or an audit',
      'Companies that want automated tests running in CI',
    ],
    includes: [
      { title: 'Manual and exploratory testing', body: 'Test plans and cases for key user journeys, run across browsers and devices with clear bug reports.' },
      { title: 'Test automation', body: 'End-to-end tests with Playwright or Cypress and unit or feature tests with Pest, PHPUnit and Jest.' },
      { title: 'API testing', body: 'Functional, contract and negative testing of REST APIs with Postman and automated suites.' },
      { title: 'Regression testing', body: 'Automated suites that confirm existing features still work after every change.' },
      { title: 'Performance and load testing', body: 'Measuring response times and limits under load with k6 or JMeter and pinpointing bottlenecks.' },
      { title: 'CI/CD quality gates', body: 'Tests wired into GitHub Actions or other CI so failing builds never reach production.' },
    ],
    useCases: [
      'Pre-launch QA of a new web or mobile app',
      'Automated regression suite for a growing SaaS',
      'API test suite for a backend used by mobile apps',
      'Load testing before a marketing campaign or launch',
      'Cross-browser and device testing of a web app',
      'Setting up QA processes for a team without testers',
    ],
    stack: ['Playwright', 'Cypress', 'Pest', 'PHPUnit', 'Jest', 'Postman', 'k6', 'JMeter', 'Selenium', 'GitHub Actions', 'BrowserStack', 'Jira'],
    techMatch: ['rest api', 'laravel', 'solid'],
    blogSlugs: ['laravel-api-testing-pest-phpunit', 'laravel-rest-api-best-practices'],
    faq: [
      { q: 'What do software testing and QA services include?', a: 'Test planning, manual and exploratory testing, automated end-to-end, API and regression tests, performance testing and integrating tests into your CI pipeline, with clear bug reports.' },
      { q: 'What is the difference between manual and automated testing?', a: 'Manual testing uses a QA engineer to explore the product like a user and find unexpected problems. Automated testing uses scripts to repeat checks on every change. Most products need both.' },
      { q: 'Can you test an app that another team built?', a: 'Yes. We review the product and requirements, write test cases, and report bugs with steps to reproduce, screenshots and severity so your developers can fix them quickly.' },
      { q: 'Which test automation tools do you use?', a: 'Playwright or Cypress for end-to-end tests, Pest and PHPUnit for Laravel, Jest for JavaScript, Postman for APIs and k6 or JMeter for load testing.' },
      { q: 'Do you test mobile apps?', a: 'Yes. We test mobile apps on real devices and emulators, covering functionality, different screen sizes and the APIs the app depends on.' },
      { q: 'How is QA priced?', a: 'By project for a defined test scope, such as a pre-launch audit, or monthly for ongoing QA alongside your development team. We quote after reviewing the product.' },
    ],
    ogChips: ['Automation', 'Playwright', 'API Testing', 'Performance'],
    summary: 'Manual QA, test automation, API, regression and performance testing.',
  },
  {
    slug: 'web-development',
    name: 'Web Development',
    metaTitle: 'Web Development Services | Hire a Remote Team, US/UK/UAE',
    metaDescription:
      'Custom web development services: fast, secure web apps, dashboards and APIs in Laravel, React and Next.js. Hire a remote team for US, UK and UAE businesses.',
    h1: 'Web Development Services',
    eyebrow: 'CUSTOM WEB APPS · FREELANCE · REMOTE',
    primaryKeyword: 'web development services',
    keywords: [
      'web development services',
      'custom web development',
      'custom web application development',
      'freelance web developer',
      'hire web developer',
      'web developer Pakistan',
      'web application development company',
      'full stack web development',
      'Next.js developer',
      'React developer for hire',
    ],
    intro: [
      'I provide custom web development services as a freelance full-stack developer: I design the database, build the backend and API, and ship a fast React or Next.js frontend, then deploy it and hand over the code and documentation. You work directly with the engineer writing the code, not an account manager.',
      'Typical projects are business web applications, customer portals, admin dashboards, SaaS products and API-driven sites, built on Laravel or the MERN stack and hosted on your own infrastructure. I am based in Pakistan and work remotely with clients worldwide.',
    ],
    whoFor: [
      'Founders who need a working web app or SaaS MVP, not just a landing page',
      'Businesses replacing spreadsheets and manual steps with a custom web application',
      'Agencies that need a dependable developer for the backend and application logic',
      'Teams with an existing site or app that needs new features, fixes or a rebuild',
    ],
    includes: [
      { title: 'Custom web application development', body: 'Business logic, user accounts, roles and permissions, forms, workflows and reporting built around how your team actually works.' },
      { title: 'Frontend development', body: 'Responsive React and Next.js interfaces with server rendering where search visibility matters, accessible markup and fast page loads.' },
      { title: 'Backend and API development', body: 'Laravel or Node.js backends with documented REST APIs, validation, authentication and automated tests.' },
      { title: 'Database design', body: 'MySQL, PostgreSQL or MongoDB schemas with indexes and migrations planned for growth, not just for launch day.' },
      { title: 'Integrations', body: 'Payments, email, CRMs, maps, third-party APIs and AI features connected through clean service layers.' },
      { title: 'Deployment and handover', body: 'Deployment to your VPS or cloud, environment setup, backups and written documentation so you own everything.' },
    ],
    useCases: [
      'SaaS MVP with sign-up, subscriptions and an admin panel',
      'Internal dashboard that replaces spreadsheets and email threads',
      'Customer or client portal with secure document and status access',
      'Booking, ordering or inventory system for a small business',
      'Marketplace or directory with search and user-generated listings',
      'Rebuilding a slow legacy PHP site on a modern, maintainable stack',
    ],
    stack: ['Laravel', 'PHP', 'React', 'Next.js', 'Node.js', 'Express', 'TypeScript', 'MySQL', 'PostgreSQL', 'MongoDB', 'Tailwind CSS', 'Docker'],
    techMatch: ['laravel', 'react.js', 'node.js', 'mern stack', 'website', 'mysql', 'php'],
    blogSlugs: [
      'mern-vs-laravel-backend-guide',
      'mysql-vs-postgresql-web-apps',
      'laravel-rest-api-best-practices',
      'freelance-full-stack-developer-tips',
    ],
    faq: [
      { q: 'What do your web development services include?', a: 'Planning and scoping, database design, backend and API development, the React or Next.js frontend, integrations such as payments or email, deployment and documentation. You can hire me for the full build or for one part of it.' },
      { q: 'Which technologies do you use for web development?', a: 'Mainly Laravel (PHP) and the MERN stack (MongoDB, Express, React, Node.js), with Next.js for search-friendly frontends and MySQL, PostgreSQL or MongoDB for data. I recommend the stack based on your team, budget and hosting, not habit.' },
      { q: 'How much does a custom web application cost?', a: 'It depends on the number of features, user roles, integrations and how polished the interface must be. I send a fixed quote per milestone after a short scoping call. My guide to freelance developer rates in Pakistan explains typical market ranges.' },
      { q: 'How long does it take to build a web app?', a: 'A focused MVP with a few core features usually takes weeks rather than months; larger platforms are planned in milestones you can review as they ship. You get a timeline with the quote, before any work starts.' },
      { q: 'Can you work on my existing website or codebase?', a: 'Yes. I regularly add features, fix bugs, improve performance and upgrade existing Laravel, Node or React projects, after first reviewing the code so the estimate is realistic.' },
      { q: 'Will I own the source code?', a: 'Yes. The code lives in your repository, runs on your hosting, and you receive the credentials and documentation at handover.' },
    ],
    ogChips: ['Laravel', 'React', 'Next.js', 'APIs'],
    summary: 'Custom web apps, dashboards, portals and SaaS products in Laravel, React and Next.js.',
  },
  {
    slug: 'app-development',
    name: 'App Development',
    metaTitle: 'App Development Services | Hire App Developers, US/UK/UAE',
    metaDescription:
      'App development services for web and mobile apps: design, build, API, testing and launch. Hire a remote app development team for US, UK and Gulf businesses.',
    h1: 'App Development Services',
    eyebrow: 'WEB APPS · MOBILE APPS · APP BACKENDS',
    primaryKeyword: 'app development services',
    keywords: [
      'app development services',
      'hire app developer',
      'mobile app backend development',
      'React Native app development',
      'SaaS app development',
      'MVP development services',
      'custom app development',
      'app developer Pakistan',
      'startup app development',
      'cross-platform app development',
    ],
    intro: [
      'I offer app development services for startups and businesses: SaaS and web applications, cross-platform mobile apps with React Native, and the backend, database and APIs every app depends on. One engineer handles the product end to end, so the app, the API and the admin panel are designed to work together.',
      'My strongest area is the part users never see: authentication, data models, real-time features, push notifications and APIs that stay fast as the user base grows. If you already have a mobile or frontend team, I can build or fix just the backend.',
    ],
    whoFor: [
      'Startups validating an idea with an MVP before raising or scaling',
      'Businesses that want their own app instead of renting a generic platform',
      'Mobile teams that need a reliable backend, API and admin panel',
      'Product owners whose existing app is slow, unstable or hard to change',
    ],
    includes: [
      { title: 'MVP and SaaS app development', body: 'A focused first version with sign-up, core features, billing and an admin panel, built so it can grow after launch.' },
      { title: 'React Native mobile apps', body: 'Cross-platform iOS and Android apps sharing one JavaScript codebase, connected to your API.' },
      { title: 'Mobile app backend development', body: 'Authentication, user profiles, file uploads, push notifications, real-time sync and REST APIs built for mobile clients.' },
      { title: 'Admin panels and dashboards', body: 'Web dashboards for your team to manage users, content, orders and reports behind role-based access.' },
      { title: 'AI features in apps', body: 'Chat assistants, smart search, document processing or image recognition added to the app through a secure API.' },
      { title: 'Launch and maintenance', body: 'Deployment, monitoring, bug fixes and new features after release, agreed per project.' },
    ],
    useCases: [
      'Startup MVP for investors and early users',
      'Booking, delivery or service-marketplace app with a web admin',
      'Member or community app with profiles, content and notifications',
      'Field or staff app that syncs data back to a central dashboard',
      'Replacing a no-code prototype with a custom app you own',
      'Backend and API rebuild for an existing mobile app',
    ],
    stack: ['React Native', 'React', 'Next.js', 'Node.js', 'Express', 'Laravel', 'MongoDB', 'PostgreSQL', 'MySQL', 'Firebase / push', 'REST APIs', 'Docker'],
    techMatch: ['react native', 'mobile', 'app', 'rest api', 'multi-role auth', 'node.js'],
    blogSlugs: [
      'mern-vs-laravel-backend-guide',
      'laravel-sanctum-api-authentication',
      'laravel-sanctum-vs-passport-vs-jwt',
      'laravel-queues-background-jobs-guide',
    ],
    faq: [
      { q: 'What kind of apps do you develop?', a: 'SaaS and web applications, cross-platform mobile apps with React Native, and the backends, APIs and admin panels behind them. Backend and API work for mobile apps is my strongest area.' },
      { q: 'Do you build native iOS and Android apps?', a: 'I build cross-platform apps with React Native, which covers iOS and Android from one codebase and suits most business apps. For apps that need deep native platform work, I can build the backend and work alongside a native mobile developer.' },
      { q: 'What does app development cost?', a: 'Cost depends on the platforms, number of screens and features, integrations and the admin tools you need. I quote per milestone after scoping, so you know the price of each part before it is built.' },
      { q: 'Can you build only the backend for my app?', a: 'Yes. Many clients already have a mobile or frontend developer and hire me for the API, database, authentication, notifications and admin panel.' },
      { q: 'What is an MVP and do I need one?', a: 'An MVP is the smallest version of your app that real users can use to prove the idea. Building one first keeps cost down and shows which features are worth investing in next.' },
      { q: 'Do you help after the app launches?', a: 'Yes. Fixes, monitoring and new features after launch are agreed as part of the project, and you keep full access to the code and hosting either way.' },
    ],
    ogChips: ['SaaS / MVP', 'React Native', 'App Backends', 'APIs'],
    summary: 'SaaS and MVP apps, React Native mobile apps and the backends and APIs behind them.',
  },
  {
    slug: 'ai-automation',
    name: 'AI Automation',
    metaTitle: 'AI Automation Services | Hire n8n & AI Experts, US/UK/UAE',
    metaDescription:
      'AI automation services: n8n workflows, AI agents and OpenAI integrations that remove manual work from sales, support and operations. For US, UK and Gulf teams.',
    h1: 'AI Automation Services',
    eyebrow: 'N8N · AI AGENTS · WORKFLOW AUTOMATION',
    primaryKeyword: 'AI automation services',
    keywords: [
      'AI automation services',
      'AI automation agency',
      'AI workflow automation',
      'business process automation',
      'n8n automation services',
      'n8n expert',
      'n8n AI agent development',
      'AI automation for small business',
      'CRM automation',
      'Zapier to n8n migration',
    ],
    intro: [
      'AI automation services connect the tools your business already uses and let AI handle the repetitive steps in between: reading emails and documents, qualifying leads, updating the CRM, drafting replies and producing reports. I build these automations with n8n, custom code and the OpenAI API, so they run reliably on infrastructure you control.',
      'Each automation starts with one manual process that costs your team time every week. I map it, automate it, add checks and alerts for when something fails, and document it so it keeps running after handover.',
    ],
    whoFor: [
      'Small businesses spending hours a week copying data between tools',
      'Sales and support teams that want faster replies and cleaner CRM data',
      'Operations teams processing invoices, forms or documents by hand',
      'Companies with Zapier or Make bills growing faster than their usage',
    ],
    includes: [
      { title: 'n8n workflow automation', body: 'Workflows built in n8n cloud or self-hosted on your server, with error handling, retries and alerts.' },
      { title: 'AI agents', body: 'n8n and code-based agents that use OpenAI or other LLMs with tools to look things up, decide and take action, with human approval where needed.' },
      { title: 'CRM and lead automation', body: 'Capture, enrich, score and route leads; keep CRM records in sync; trigger follow-ups automatically.' },
      { title: 'Document and email processing', body: 'Extract data from emails, PDFs and forms with AI, validate it and push it into your systems.' },
      { title: 'API integrations and webhooks', body: 'Custom connections to tools that have no ready-made integration, through their APIs or webhooks.' },
      { title: 'Self-hosting and migration', body: 'Self-hosted n8n with Docker, Postgres and SSL, and migration of existing Zapier or Make workflows.' },
    ],
    useCases: [
      'Inbound lead qualification and instant personalised follow-up',
      'Support inbox triage with AI-drafted replies for review',
      'Invoice and receipt extraction into accounting or spreadsheets',
      'Daily or weekly reports compiled automatically from several tools',
      'New-customer onboarding across CRM, email and project tools',
      'Content and social workflows with AI drafting and approval steps',
    ],
    stack: ['n8n', 'OpenAI API', 'LangChain', 'Python', 'Node.js', 'Webhooks', 'REST APIs', 'PostgreSQL', 'Docker', 'Google Workspace', 'Slack', 'CRMs'],
    techMatch: ['n8n', 'automation', 'openai api', 'agent', 'agents', 'llms'],
    blogSlugs: [
      'n8n-ai-agent-workflow-examples',
      'n8n-automation-for-developers',
      'self-host-n8n-docker-compose-vps',
      'openai-function-calling-tool-use-guide',
    ],
    faq: [
      { q: 'What are AI automation services?', a: 'Building automated workflows where software moves data between your tools and AI handles steps that used to need a person, such as reading documents, classifying requests or drafting replies. The goal is to remove repetitive work while keeping people in control of important decisions.' },
      { q: 'Why do you use n8n for automation?', a: 'n8n can be self-hosted, has strong AI and code nodes, and does not charge per task when you run it yourself. That keeps costs predictable and keeps your data on your own server. I also write custom code where a workflow tool is not the right fit.' },
      { q: 'Which processes should a business automate first?', a: 'Start with a frequent, rule-based task that has a clear input and output, such as lead capture, invoice processing or support triage. It is quick to prove, easy to measure, and frees time immediately.' },
      { q: 'Is my data safe in AI automations?', a: 'Workflows can run on your own server with self-hosted n8n, credentials are stored encrypted, and only the data a step needs is sent to an AI provider. Sensitive steps can require human approval before anything is sent or changed.' },
      { q: 'Can you migrate our Zapier or Make workflows to n8n?', a: 'Yes. I review the existing workflows, rebuild them in n8n with better error handling, test them side by side and switch over once they match.' },
      { q: 'How much do AI automation services cost?', a: 'It depends on how many tools and steps are involved and whether the workflow needs custom code or AI. I quote after reviewing the process you want automated; ongoing costs are usually just hosting and any AI API usage.' },
    ],
    ogChips: ['n8n', 'AI Agents', 'CRM', 'Integrations'],
    summary: 'n8n workflows, AI agents and integrations that remove repetitive work from your business.',
  },
  {
    slug: 'ai-chatbot-development',
    name: 'AI Chatbot Development',
    metaTitle: 'Hire AI Chatbot Developers | Remote Team for US, UK & UAE',
    metaDescription:
      'Hire AI chatbot developers for custom GPT and RAG chatbots trained on your data, for websites, support and WhatsApp. Remote team for US, UK and UAE businesses.',
    h1: 'AI Chatbot Development Services',
    eyebrow: 'OPENAI · RAG · CUSTOM GPT CHATBOTS',
    primaryKeyword: 'AI chatbot development services',
    keywords: [
      'AI chatbot development services',
      'custom AI chatbot',
      'chatbot development company',
      'OpenAI chatbot developer',
      'RAG chatbot development',
      'custom GPT chatbot for business',
      'customer support chatbot',
      'LLM integration services',
      'OpenAI API integration services',
      'hire chatbot developer',
    ],
    intro: [
      'I build custom AI chatbots that answer from your own content: help docs, product data, policies and past tickets. Using retrieval-augmented generation (RAG) with OpenAI or other large language models, the chatbot looks up the right information before it replies, so answers stay accurate and specific to your business instead of generic.',
      'The chatbot is delivered as a website widget, inside your app, or connected to channels like WhatsApp or Slack, with a dashboard to review conversations and a hand-off to a human when it is unsure.',
    ],
    whoFor: [
      'Support teams answering the same questions every day',
      'Websites that want visitors to get instant, accurate answers and leave their details',
      'Companies with large internal documentation that staff struggle to search',
      'SaaS products adding an AI assistant inside the app',
    ],
    includes: [
      { title: 'Custom chatbot development', body: 'A chatbot designed around your use case, tone and rules, with streaming replies and conversation history.' },
      { title: 'RAG over your knowledge base', body: 'Your documents, pages and data indexed in a vector database so the bot answers from your content and can cite it.' },
      { title: 'Tool calling and actions', body: 'Bots that can check an order, book a slot or create a ticket by calling your APIs, with limits on what they may do.' },
      { title: 'Website and app integration', body: 'An embeddable widget, an in-app assistant, or integrations with WhatsApp, Slack and your CRM.' },
      { title: 'Guardrails and human hand-off', body: 'Topic limits, prompt-injection defences, fallbacks when the answer is unknown and escalation to your team.' },
      { title: 'Monitoring and improvement', body: 'Conversation logs, feedback and usage costs tracked so the bot gets better and costs stay predictable.' },
    ],
    useCases: [
      'Customer support chatbot trained on help-centre articles',
      'Website sales assistant that answers questions and captures leads',
      'Internal knowledge assistant for policies and procedures',
      'In-app AI assistant for a SaaS product',
      'Document Q&A over contracts, manuals or reports',
      'Private chatbot running on a local or self-hosted LLM',
    ],
    stack: ['OpenAI API', 'LangChain', 'Python', 'FastAPI', 'Laravel', 'Node.js', 'Vector databases', 'pgvector', 'Ollama', 'React', 'Streaming (SSE)', 'Docker'],
    techMatch: ['chatbot', 'llms', 'llm', 'openai api', 'semantic search', 'rag', 'langchain'],
    blogSlugs: [
      'how-much-does-ai-chatbot-development-cost',
      'rag-chatbot-python-langchain-openai',
      'laravel-ai-chatbot-openai-streaming',
      'python-llm-chatbot-tutorial',
      'local-llm-chatbot-ollama-python',
    ],
    faq: [
      { q: 'What is a custom AI chatbot?', a: 'A chatbot built for your business that uses a large language model such as GPT together with your own content. Unlike a generic chatbot, it answers questions about your products, policies and data, and follows the rules you set.' },
      { q: 'What is a RAG chatbot?', a: 'RAG (retrieval-augmented generation) means the chatbot first searches your documents for relevant passages and then writes its answer from them. It reduces made-up answers and lets the bot cite where the information came from.' },
      { q: 'How much does AI chatbot development cost?', a: 'It depends on the data sources, integrations, number of channels and the guardrails you need, plus ongoing AI API usage. My guide on how much AI chatbot development costs breaks down the main cost drivers; I quote after a short scoping call.' },
      { q: 'Can the chatbot be trained on our own documents?', a: 'Yes. PDFs, web pages, help-centre articles, spreadsheets and database records can all be indexed. Content is kept up to date with a sync job so answers reflect your latest information.' },
      { q: 'Which AI models do you use?', a: 'Usually OpenAI models, chosen for the right balance of quality, speed and cost. I can also use other providers or run an open-source model locally with Ollama when data must stay on your own servers.' },
      { q: 'Will the chatbot give wrong answers?', a: 'Any language model can make mistakes, so I limit the bot to your content, make it say when it does not know, add human hand-off and review real conversations to keep improving accuracy.' },
    ],
    ogChips: ['OpenAI', 'RAG', 'Support Bots', 'Integrations'],
    summary: 'Custom OpenAI chatbots trained on your own content for support, sales and internal knowledge.',
  },
  {
    slug: 'laravel-development',
    name: 'Laravel Development',
    metaTitle: 'Hire a Laravel Developer | Remote Team for US, UK & UAE',
    metaDescription:
      'Hire a Laravel developer and team for web apps, SaaS, APIs and admin panels: secure, tested and fast. Remote, milestone-based, for US, UK and Gulf businesses.',
    h1: 'Laravel Development Services',
    eyebrow: 'LARAVEL · PHP · REST APIS',
    primaryKeyword: 'Laravel development services',
    keywords: [
      'Laravel development services',
      'hire Laravel developer',
      'freelance Laravel developer',
      'Laravel developer Pakistan',
      'Laravel API development',
      'Laravel web application development',
      'Laravel upgrade services',
      'Laravel maintenance and support',
      'Laravel SaaS development',
      'PHP developer for hire',
    ],
    intro: [
      'I provide Laravel development services as a freelance Laravel developer: custom web applications, REST APIs, admin panels and SaaS backends, plus upgrades and fixes for existing Laravel projects. The code follows Laravel conventions, is covered by tests and is documented, so any Laravel developer can pick it up later.',
      'Most projects combine Laravel with Sanctum authentication, role-based access control, queues for background jobs and a React, Vue or Blade frontend, deployed to a VPS or cloud server you own.',
    ],
    whoFor: [
      'Businesses that want a custom Laravel web application or SaaS',
      'Teams that need a Laravel REST API for a web or mobile frontend',
      'Owners of an older Laravel app that needs upgrading or stabilising',
      'Agencies looking for a Laravel developer to take on backend work',
    ],
    includes: [
      { title: 'Custom Laravel web applications', body: 'Business apps, portals and SaaS platforms built with Laravel, Eloquent and Blade, Livewire, Vue or React frontends.' },
      { title: 'Laravel REST API development', body: 'Versioned, documented APIs with API resources, form request validation, rate limiting and consistent error responses.' },
      { title: 'Authentication and access control', body: 'Sanctum or Passport authentication with roles and permissions using Spatie laravel-permission and policies.' },
      { title: 'Queues and background jobs', body: 'Emails, imports, reports and AI calls moved to queues with retries and Horizon monitoring.' },
      { title: 'Testing and code quality', body: 'Feature and API tests with Pest or PHPUnit so changes ship without breaking what already works.' },
      { title: 'Upgrades, fixes and performance', body: 'Laravel version upgrades, bug fixes, slow-query tuning, caching and security hardening for existing projects.' },
    ],
    useCases: [
      'Multi-role business platform (admin, staff, customers)',
      'REST API backend for a React, Next.js or mobile app',
      'SaaS with subscriptions, teams and permissions',
      'Upgrading an old Laravel version to a supported release',
      'Adding OpenAI-powered features to an existing Laravel app',
      'Fixing a slow Laravel app with query and cache optimisation',
    ],
    stack: ['Laravel', 'PHP 8', 'Eloquent', 'Sanctum', 'Passport', 'Spatie Permission', 'Horizon', 'Pest / PHPUnit', 'Livewire', 'Vue / React', 'MySQL', 'Redis'],
    techMatch: ['laravel', 'php'],
    blogSlugs: [
      'hire-laravel-developer-pakistan-guide',
      'laravel-rest-api-best-practices',
      'laravel-sanctum-vs-passport-vs-jwt',
      'spatie-laravel-permission-tutorial',
      'laravel-api-testing-pest-phpunit',
    ],
    faq: [
      { q: 'What do your Laravel development services cover?', a: 'New Laravel web applications and SaaS products, REST APIs, authentication and permissions, queues and background jobs, automated tests, and upgrades or fixes for existing Laravel projects.' },
      { q: 'Why choose Laravel for a web application?', a: 'Laravel gives you authentication, queues, testing, migrations and a large ecosystem out of the box, so business applications are faster to build and easier to maintain. It also makes it easy to hire other PHP developers later.' },
      { q: 'Can you upgrade an old Laravel project?', a: 'Yes. I review the code and dependencies, upgrade one major version at a time with tests in place, and fix deprecated code so the app runs on a supported Laravel and PHP version.' },
      { q: 'How do I hire a Laravel developer from Pakistan?', a: 'Check real Laravel code, ask how they structure APIs and tests, and agree milestones before starting. My hiring guide for Laravel developers in Pakistan lists the checks and questions I recommend.' },
      { q: 'Do you build Laravel APIs for mobile apps?', a: 'Yes. I build Laravel APIs with Sanctum token authentication, consistent JSON responses, pagination and versioning, designed for React Native, Flutter or native mobile clients.' },
      { q: 'How is a Laravel project priced?', a: 'After scoping I quote per milestone based on the features and integrations involved. Maintenance and support after launch can be agreed separately.' },
    ],
    ogChips: ['Laravel', 'REST APIs', 'Sanctum', 'Upgrades'],
    summary: 'Custom Laravel apps, REST APIs, auth and permissions, queues, tests and upgrades.',
  },
  {
    slug: 'mern-stack-development',
    name: 'MERN Stack Development',
    metaTitle: 'Hire MERN Stack Developers | Remote Team for US, UK & UAE',
    metaDescription:
      'Hire MERN stack developers for MongoDB, Express, React and Node.js web apps, real-time features and APIs. Remote team for businesses in the US, UK and UAE.',
    h1: 'MERN Stack Development Services',
    eyebrow: 'MONGODB · EXPRESS · REACT · NODE.JS',
    primaryKeyword: 'MERN stack development services',
    keywords: [
      'MERN stack development services',
      'hire MERN stack developer',
      'MERN stack developer',
      'freelance MERN developer',
      'Node.js development services',
      'React development services',
      'full stack JavaScript developer',
      'MERN developer Pakistan',
      'real-time web app development',
      'Node.js API development',
    ],
    intro: [
      'MERN stack development means building a web application entirely in JavaScript: MongoDB for data, Express and Node.js for the API, and React for the interface. I build MERN applications end to end as a freelance full-stack developer, from the data model and API to the React frontend and deployment.',
      'MERN is a strong fit for real-time features, single-page dashboards and products that share code between the web app and a React Native mobile app. When a relational database or Laravel suits the project better, I will say so.',
    ],
    whoFor: [
      'Startups building a JavaScript-first product or SaaS',
      'Products that need real-time features such as chat, live updates or notifications',
      'Teams planning a web app and a React Native mobile app together',
      'Existing MERN or Node.js apps that need features, fixes or performance work',
    ],
    includes: [
      { title: 'Full MERN application development', body: 'MongoDB data models, an Express/Node.js API and a React frontend built and deployed as one product.' },
      { title: 'Node.js API development', body: 'REST APIs with validation, JWT or session authentication, rate limiting and documentation.' },
      { title: 'React frontend development', body: 'Component-based React or Next.js interfaces with state management, forms and responsive layouts.' },
      { title: 'Real-time features', body: 'Chat, live notifications and dashboards using WebSockets or Socket.IO.' },
      { title: 'MongoDB data modelling', body: 'Schemas, indexes and aggregation pipelines designed for the queries your app actually runs.' },
      { title: 'Deployment and DevOps', body: 'Docker, CI pipelines, environment configuration and hosting on a VPS or cloud provider.' },
    ],
    useCases: [
      'Real-time dashboard or chat application',
      'SaaS product with a React frontend and Node.js API',
      'Shared backend for a web app and a React Native app',
      'Social or community platform with feeds and notifications',
      'Migrating a slow monolith to a Node.js API and React frontend',
      'Adding AI features to an existing MERN application',
    ],
    stack: ['MongoDB', 'Mongoose', 'Express', 'React', 'Next.js', 'Node.js', 'TypeScript', 'Socket.IO', 'Redux / Zustand', 'JWT', 'Docker', 'React Native'],
    techMatch: ['mern stack', 'mongodb', 'express.js', 'node.js', 'react.js'],
    blogSlugs: [
      'mern-vs-laravel-backend-guide',
      'mysql-vs-postgresql-web-apps',
      'freelance-full-stack-developer-tips',
      'openai-function-calling-tool-use-guide',
    ],
    faq: [
      { q: 'What is MERN stack development?', a: 'Building web applications with MongoDB, Express, React and Node.js, so the database queries, API and interface are all written in JavaScript or TypeScript. One language across the stack makes development and hiring simpler.' },
      { q: 'When should I choose MERN over Laravel?', a: 'MERN suits real-time features, JavaScript-heavy interfaces and products that share code with a React Native app. Laravel is often faster for data-heavy business apps with complex permissions. My MERN vs Laravel guide compares them in detail.' },
      { q: 'Do you use TypeScript in MERN projects?', a: 'Yes, by default for new projects. TypeScript catches errors before they reach users and makes the codebase easier for other developers to work on.' },
      { q: 'Can you work on an existing Node.js or React app?', a: 'Yes. I review the codebase first, then add features, fix bugs, improve performance or upgrade dependencies, with an estimate based on what the code actually looks like.' },
      { q: 'Is MongoDB the right database for my app?', a: 'MongoDB works well for flexible, document-shaped data. If your data is highly relational, with many joins and transactions, PostgreSQL or MySQL may be the better choice, and Node.js works well with both.' },
      { q: 'How is a MERN project priced?', a: 'I quote per milestone after scoping the features, integrations and real-time requirements, so each part has an agreed price before work begins.' },
    ],
    ogChips: ['MongoDB', 'Express', 'React', 'Node.js'],
    summary: 'MongoDB, Express, React and Node.js apps with real-time features and clean APIs.',
  },
  {
    slug: 'computer-vision-development',
    name: 'Computer Vision Development',
    metaTitle: 'Computer Vision Development | Hire CV Experts, US/UK/UAE',
    metaDescription:
      'Computer vision development: custom YOLO object detection, video analytics and image AI, trained on your data, deployed as an API. For US, UK and Gulf clients.',
    h1: 'Computer Vision Development Services',
    eyebrow: 'YOLO · OPENCV · OBJECT DETECTION',
    primaryKeyword: 'computer vision development services',
    keywords: [
      'computer vision development services',
      'custom object detection model',
      'YOLO object detection services',
      'computer vision engineer for hire',
      'image recognition development',
      'video analytics development',
      'computer vision company',
      'OpenCV developer',
      'AI image recognition services',
      'custom YOLO model training',
    ],
    intro: [
      'I build custom computer vision systems that detect, count and track objects in images and video. Using YOLO and OpenCV, I label your data, train a model on it, measure its accuracy on real examples and deploy it behind an API or on a device, so it can feed alerts, dashboards or your existing software.',
      'Custom models are the right choice when off-the-shelf vision APIs do not recognise the objects, defects or behaviours that matter in your setting.',
    ],
    whoFor: [
      'Businesses that need to detect specific objects, defects or events automatically',
      'Teams with camera footage that is reviewed manually today',
      'Products adding image recognition as a feature',
      'Researchers and startups turning a vision prototype into a usable system',
    ],
    includes: [
      { title: 'Data collection and labelling', body: 'Defining classes, labelling images and building train, validation and test sets that reflect real conditions.' },
      { title: 'Custom YOLO model training', body: 'Training and tuning YOLO detection or segmentation models with Ultralytics, with honest accuracy reporting.' },
      { title: 'Video analytics', body: 'Detection and tracking on recorded or live video streams, with counting, zones and event rules.' },
      { title: 'Model deployment', body: 'Models served through a FastAPI or Flask API, in Docker, on a GPU server or optimised for edge devices.' },
      { title: 'Dashboards and alerts', body: 'Web dashboards, reports and notifications that turn detections into decisions.' },
      { title: 'Integration', body: 'Connecting the vision system to your existing apps, databases or automation workflows.' },
    ],
    useCases: [
      'Exam or workplace monitoring with behaviour detection',
      'Object counting for stock, vehicles or people',
      'Safety and PPE detection on site cameras',
      'Product or surface defect detection',
      'Licence plate or label detection for further processing',
      'Image classification inside a web or mobile app',
    ],
    stack: ['Python', 'YOLO (Ultralytics)', 'OpenCV', 'PyTorch', 'FastAPI', 'Flask', 'Roboflow / CVAT', 'ONNX', 'Docker', 'NumPy', 'React dashboards', 'GPU servers'],
    techMatch: ['yolo', 'computer vision', 'opencv', 'detection', 'pytorch'],
    blogSlugs: [
      'train-yolo-custom-dataset-ultralytics',
      'yolo-object-detection-guide',
      'yolo-exam-cheating-detection-system',
      'deploy-flask-ml-api-production',
    ],
    faq: [
      { q: 'What are computer vision development services?', a: 'Building software that understands images and video, such as detecting objects, counting items, spotting defects or recognising behaviour, and integrating it into a product or workflow.' },
      { q: 'What is YOLO object detection?', a: 'YOLO (You Only Look Once) is a family of fast object detection models that find and label objects in an image in a single pass, making them suitable for real-time video. My YOLO object detection guide explains how it works.' },
      { q: 'How much data do I need to train a custom model?', a: 'It depends on how varied the objects and conditions are. A useful first model can often be trained on a modest set of well-labelled images, then improved with more data collected from real use.' },
      { q: 'Can the model run in real time on video?', a: 'Yes. YOLO models can process live video on a GPU server, and smaller exported models can run on edge devices. The right model size is chosen to balance speed and accuracy for your hardware.' },
      { q: 'How do you measure accuracy?', a: 'On a held-out test set the model never saw in training, using precision, recall and mAP, and by reviewing its mistakes on real footage. You get the numbers and the examples, not just a headline score.' },
      { q: 'How is the model deployed?', a: 'Usually as an API in Docker on your server or cloud, or exported to ONNX for edge devices, with a dashboard or webhook to act on detections.' },
    ],
    ogChips: ['YOLO', 'OpenCV', 'Video Analytics', 'APIs'],
    summary: 'Custom YOLO object detection, image recognition and video analytics deployed as APIs.',
  },
]

/** Base copy plus competitor-researched sub-services, FAQs and keywords. */
export const SERVICES: ServiceDef[] = BASE_SERVICES.map((svc) => {
  const extra = SERVICE_EXTRAS[svc.slug]
  if (!extra) return svc
  return {
    ...svc,
    includes: [...svc.includes, ...extra.includes],
    faq: [...svc.faq, ...extra.faq],
    keywords: [...svc.keywords, ...extra.keywords.filter((k) => !svc.keywords.includes(k))],
  }
})

export const SERVICE_PROCESS = [
  { step: 'Discovery call', body: 'You explain the goal, users and deadline. I ask questions until the problem is clear.' },
  { step: 'Scope and quote', body: 'A written scope with features, milestones, timeline and a price for each milestone.' },
  { step: 'Design', body: 'Wireframes and UI designs for the key screens, approved by you before development starts.' },
  { step: 'Build in milestones', body: 'Work ships in small pieces you can test, with written progress updates along the way.' },
  { step: 'Test', body: 'QA and automated tests on every milestone, so issues are caught before your users see them.' },
  { step: 'Launch', body: 'Deployment to your hosting, with code, credentials and documentation handed over.' },
  { step: 'Support', body: 'Fixes and improvements after launch, agreed as part of the project.' },
]

export function getService(slug: string): ServiceDef | undefined {
  return SERVICES.find((s) => s.slug === slug)
}

function escapeRe(v: string) {
  return v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Case studies whose title, category or stack match the service (best match first). */
export function projectsForService(s: ServiceDef, projects: Project[]): Project[] {
  const res = s.techMatch.map((t) => new RegExp(`(^|[^a-z0-9])${escapeRe(t)}($|[^a-z0-9])`, 'i'))
  return projects
    .map((p) => {
      const hay = [p.title, p.category, p.context, ...(p.tech || [])].filter(Boolean).join(' ')
      return { p, score: res.filter((re) => re.test(hay)).length }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((x) => x.p)
}
