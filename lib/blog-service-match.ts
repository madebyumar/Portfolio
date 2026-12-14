/**
 * Maps a blog post to the service page a reader of that post is most likely
 * to hire for. Kept separate from lib/services.ts so client components can use
 * it without shipping the full service copy to the browser.
 */
export interface BlogServiceCta {
  slug: string
  name: string
  headline: string
  body: string
}

const CTAS: Record<string, BlogServiceCta> = {
  'computer-vision-development': {
    slug: 'computer-vision-development',
    name: 'Computer Vision Development',
    headline: 'Need a computer vision system built?',
    body: 'My team builds custom YOLO detection, video analytics and image AI trained on your data, deployed as an API. Remote, for businesses in the US, UK, UAE and worldwide.',
  },
  'ai-automation': {
    slug: 'ai-automation',
    name: 'AI Automation',
    headline: 'Want this automation built for your business?',
    body: 'My team builds n8n workflows, AI agents and OpenAI integrations that remove manual work from sales, support and operations. Remote, for businesses in the US, UK, UAE and worldwide.',
  },
  'ai-chatbot-development': {
    slug: 'ai-chatbot-development',
    name: 'AI Chatbot Development',
    headline: 'Need an AI chatbot or OpenAI integration built?',
    body: 'My team builds custom GPT and RAG chatbots trained on your data, for websites, support and internal tools. Remote, for businesses in the US, UK, UAE and worldwide.',
  },
  'mern-stack-development': {
    slug: 'mern-stack-development',
    name: 'MERN Stack Development',
    headline: 'Need a MERN app built?',
    body: 'My team builds MongoDB, Express, React and Node.js web apps, APIs and real-time features. Remote, for businesses in the US, UK, UAE and worldwide.',
  },
  'laravel-development': {
    slug: 'laravel-development',
    name: 'Laravel Development',
    headline: 'Need a Laravel app or API built?',
    body: 'My team builds production Laravel web apps, SaaS products, APIs and admin panels: secure, tested and fast. Remote, for businesses in the US, UK, UAE and worldwide.',
  },
  'full-stack-development': {
    slug: 'full-stack-development',
    name: 'Full-Stack Development',
    headline: 'Need this built for your product?',
    body: 'My team handles design, frontend, backend, QA and launch for web apps, SaaS and AI products. Remote, for businesses in the US, UK, UAE and worldwide.',
  },
}

/** Ordered rules: the first matching keyword in the post slug wins. */
const RULES: Array<[RegExp, string]> = [
  [/yolo|ultralytics|cheating|computer-vision/, 'computer-vision-development'],
  [/n8n|automation/, 'ai-automation'],
  [/chatbot|openai|llm|rag-|ollama|ai-engineer|function-calling|flask-ml/, 'ai-chatbot-development'],
  [/mern/, 'mern-stack-development'],
  [/laravel/, 'laravel-development'],
]

export function serviceCtaForPost(slug: string): BlogServiceCta {
  const s = slug.toLowerCase()
  for (const [re, service] of RULES) if (re.test(s)) return CTAS[service]
  return CTAS['full-stack-development']
}
