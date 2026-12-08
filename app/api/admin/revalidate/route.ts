import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { isAllowedAdminEmail } from '@/lib/auth/admin'
import { allPublicUrls, submitIndexNow } from '@/lib/seo/indexnow'

export async function POST() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user || !isAllowedAdminEmail(user.email)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    revalidatePath('/', 'layout')
    revalidatePath('/')
    revalidatePath('/blog')
    revalidatePath('/project')
    revalidatePath('/hire')
    revalidatePath('/sitemap.xml')
    revalidatePath('/llms.txt')
    revalidatePath('/llms-full.txt')

    // Tell Bing/IndexNow engines the content changed (Bing feeds ChatGPT search and Copilot).
    const indexNow = await submitIndexNow(await allPublicUrls())
    return NextResponse.json({ ok: true, indexNow })
  } catch (err) {
    console.error('Revalidate failed:', err)
    return NextResponse.json({ error: 'Unable to revalidate' }, { status: 500 })
  }
}
