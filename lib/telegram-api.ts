// lib/telegram-api.ts

interface TelegramConfig {
  botToken: string;
  chatId: string; // Your chat ID or channel ID
}

class TelegramAPI {
  private config: TelegramConfig;

  constructor(config: TelegramConfig) {
    this.config = config;
  }

  /**
   * Send a text message to Telegram
   */
  async sendMessage(message: string): Promise<boolean> {
    try {
      const response = await fetch(`https://api.telegram.org/bot${this.config.botToken}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: this.config.chatId,
          text: message,
          parse_mode: 'HTML', // or 'Markdown'
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        console.error('Telegram API error:', data);
        return false;
      }

      return data.ok;
    } catch (error) {
      console.error('Failed to send Telegram message:', error);
      return false;
    }
  }

  /**
   * Send a formatted chat message to Telegram
   */
  async sendChatMessage(
    userId: string,
    userName: string,
    message: string,
    timestamp: Date
  ): Promise<boolean> {
    const formattedMessage = `
<b>💬 New Chat Message</b>

<b>User:</b> ${userName} (${userId})
<b>Time:</b> ${timestamp.toLocaleString()}
<b>Message:</b> ${message}
    `.trim();

    return this.sendMessage(formattedMessage);
  }

  /**
   * Send an error notification to Telegram
   */
  async sendErrorNotification(error: string, context?: string): Promise<boolean> {
    const formattedMessage = `
<b>🚨 Error Notification</b>

<b>Error:</b> ${error}
${context ? `<b>Context:</b> ${context}` : ''}
<b>Time:</b> ${new Date().toLocaleString()}
    `.trim();

    return this.sendMessage(formattedMessage);
  }

  /**
   * Send a user activity notification
   */
  async sendUserActivity(
    userId: string,
    activity: 'joined' | 'left' | 'message_sent',
    details?: string
  ): Promise<boolean> {
    const activityEmojis = {
      joined: '👋',
      left: '👋',
      message_sent: '💬'
    };

    const formattedMessage = `
<b>${activityEmojis[activity]} User Activity</b>

<b>User ID:</b> ${userId}
<b>Activity:</b> ${activity.replace('_', ' ')}
${details ? `<b>Details:</b> ${details}` : ''}
<b>Time:</b> ${new Date().toLocaleString()}
    `.trim();

    return this.sendMessage(formattedMessage);
  }
}

// Initialize with hardcoded values
const telegramAPI = new TelegramAPI({
  botToken: '5888330594:AAHDeBuU_fGop5VyXbdF-p3CFR0MPjrtGIo',
  chatId: '1223413825',
});

export { telegramAPI, TelegramAPI };
export type { TelegramConfig };