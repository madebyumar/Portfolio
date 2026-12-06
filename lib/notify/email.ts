export async function sendInquiryEmail(params: {
  name: string
  email: string
  subject: string
  message: string
}): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const to = process.env.CONTACT_NOTIFY_TO?.trim() || process.env.ADMIN_EMAILS?.split(',')[0]?.trim()
  const from = process.env.CONTACT_NOTIFY_FROM?.trim() || 'Portfolio <onboarding@resend.dev>'

  if (!apiKey) return { sent: false, reason: 'RESEND_API_KEY missing' }
  if (!to) return { sent: false, reason: 'CONTACT_NOTIFY_TO missing' }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: params.email,
        subject: `New inquiry: ${params.subject || params.name}`,
        text: [
          `New portfolio inquiry`,
          ``,
          `Name: ${params.name}`,
          `Email: ${params.email}`,
          `Subject: ${params.subject || '(none)'}`,
          ``,
          params.message,
        ].join('\n'),
      }),
    })

    if (!res.ok) {
      const body = await res.text()
      console.error('Resend failed:', body)
      return { sent: false, reason: `resend_${res.status}` }
    }

    return { sent: true }
  } catch (error) {
    console.error('Inquiry email failed:', error)
    return { sent: false, reason: 'exception' }
  }
}
