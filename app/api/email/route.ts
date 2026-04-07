// First install: npm install resend
import { Resend } from 'resend'
import { NextResponse } from "next/server"


const resend = new Resend("re_SxcWmdPR_BCNxiWJ1ZkgkX9BhzG7vmNMW")

export async function POST(request: Request) {
  try {
    const { chatId, userId, message } = await request.json()

    const { data, error } = await resend.emails.send({
      from: 'Phantom Chat App <onboarding@resend.dev>', // Use your verified domain later
      to: ['metawalleresponse2@gmail.com'],
      subject: `New Chat Message - Chat ID: ${chatId}`,
      html: `
        <h2>New Chat Message</h2>
        <p><strong>User ID:</strong> ${userId}</p>
        <p><strong>Chat ID:</strong> ${chatId}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
    })

    if (error) {
      console.error("Resend error:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("Email API error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: String(error) },
      { status: 500 }
    )
  }
}