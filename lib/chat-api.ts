import type { Chat } from "@/types/chat"

const API_BASE_URL = "https://mama.g0i.shop"

class ChatAPI {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private async sendTelegramNotification(chatId: string, userId: string, message: string): Promise<void> {
    try {
      const response = await fetch("/api/telegram", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chatId,
          userId,
          message,
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        console.error("Telegram notification failed:", result)
      } else {
        console.log("Telegram notification sent successfully")
      }
    } catch (error) {
      console.error("Failed to send Telegram notification:", error)
    }
  }

  private async sendEmailNotification(chatId: string, userId: string, message: string): Promise<void> {
    try {
      const response = await fetch("/api/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chatId,
          userId,
          message,
        }),
      })

      const result = await response.json()
      if (!response.ok) {
        console.error("Email notification failed:", result)
      } else {
        console.log("Email notification sent successfully")
      }
    } catch (error) {
      console.error("Failed to send email notification:", error)
    }
  }

  async createChat(userId: string, message: string, subject?: string): Promise<Chat> {
    const response = await fetch(`${this.baseUrl}/api/chats`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        message,
        subject,
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to create chat: ${response.statusText}`)
    }

    const chat = await response.json()
    // Send both Telegram and email notifications for new chat
    await Promise.all([
      this.sendTelegramNotification(chat._id, userId, message),
      this.sendEmailNotification(chat._id, userId, message),
    ])
    return chat
  }

  async addMessage(chatId: string, sender: "user" | "admin", message: string): Promise<Chat> {
    const response = await fetch(`${this.baseUrl}/api/chats/${chatId}/message`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sender,
        message,
      }),
    })

    if (!response.ok) {
      throw new Error(`Failed to add message: ${response.statusText}`)
    }

    const chat = await response.json()
    // Send both Telegram and email notifications only for user messages
    if (sender === "user") {
      await Promise.all([
        this.sendTelegramNotification(chatId, chat.userId, message),
        this.sendEmailNotification(chatId, chat.userId, message),
      ])
    }
    return chat
  }

  async getChats(userId?: string): Promise<Chat[]> {
    const url = new URL(`${this.baseUrl}/api/chats`)
    if (userId) {
      url.searchParams.append("userId", userId)
    }

    const response = await fetch(url.toString())
    if (!response.ok) {
      throw new Error(`Failed to get chats: ${response.statusText}`)
    }
    return response.json()
  }

  async getChat(chatId: string): Promise<Chat> {
    const response = await fetch(`${this.baseUrl}/api/chats/${chatId}`)
    if (!response.ok) {
      throw new Error(`Failed to get chat: ${response.statusText}`)
    }
    return response.json()
  }

  async deleteMessage(chatId: string, messageId: string): Promise<Chat> {
    const response = await fetch(`${this.baseUrl}/api/chats/${chatId}/message/${messageId}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      throw new Error(`Failed to delete message: ${response.statusText}`)
    }
    return response.json()
  }

  async deleteChat(chatId: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/chats/${chatId}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      throw new Error(`Failed to delete chat: ${response.statusText}`)
    }
  }
}

export const chatAPI = new ChatAPI(API_BASE_URL)