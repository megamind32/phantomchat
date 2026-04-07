// app/api/telegram/route.ts

import { type NextRequest, NextResponse } from "next/server"

const TELEGRAM_BOT_TOKEN = '5888330594:AAHDeBuU_fGop5VyXbdF-p3CFR0MPjrtGIo'
const TELEGRAM_CHAT_ID = '1223413825'

export async function POST(request: NextRequest) {
  try {
    const { chatId, userId, message } = await request.json()

    // Format the message for Telegram
    const formattedMessage = `
🔔 <b>New Chat Message</b>
<i>This is from a Phantom user</i>

<b>Chat ID:</b> ${chatId}
<b>User ID:</b> ${userId}
<b>Time:</b> ${new Date().toLocaleString()}

<b>Message:</b>
${message}
    `.trim()

    // Send to Telegram
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: formattedMessage,
          parse_mode: 'HTML',
        }),
      }
    )

    const telegramResult = await telegramResponse.json()

    if (!telegramResponse.ok) {
      console.error('Telegram API error:', telegramResult)
      return NextResponse.json(
        { error: 'Failed to send Telegram message', details: telegramResult },
        { status: 500 }
      )
    }

    console.log('Telegram notification sent successfully:', telegramResult)
    return NextResponse.json({ 
      success: true, 
      message: 'Notification sent successfully',
      telegramResult 
    })

  } catch (error) {
    console.error('Telegram notification error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}