/**
 * Lightweight slug/name list for client components (footer, home), so the full
 * service copy in lib/services.ts never ships in the client bundle.
 * Keep in sync with SERVICES in lib/services.ts.
 */
export const SERVICE_LINKS = [
  { slug: 'full-stack-development', name: 'Full-Stack Development' },
  { slug: 'frontend-development', name: 'Frontend Development' },
  { slug: 'backend-development', name: 'Backend Development' },
  { slug: 'ui-ux-design', name: 'UI/UX Design' },
  { slug: 'software-testing-qa', name: 'Software Testing & QA' },
  { slug: 'web-development', name: 'Web Development' },
  { slug: 'app-development', name: 'App Development' },
  { slug: 'ai-automation', name: 'AI Automation' },
  { slug: 'ai-chatbot-development', name: 'AI Chatbot Development' },
  { slug: 'laravel-development', name: 'Laravel Development' },
  { slug: 'mern-stack-development', name: 'MERN Stack Development' },
  { slug: 'computer-vision-development', name: 'Computer Vision' },
] as const
