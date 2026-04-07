// lib/services/telegram-service.ts

import { telegramAPI } from '../telegram-api';
import type { Message, Chat } from '@/types/chat';

export class TelegramService {
  /**
   * Send new chat message notification to Telegram
   */
  static async notifyNewMessage(
    userId: string,
    userName: string,
    message: Message,
    chatId: string
  ): Promise<void> {
    try {
      await telegramAPI.sendChatMessage(
        userId,
        userName || 'Anonymous User',
        message.message,
        message.timestamp ?? new Date()
      );
    } catch (error) {
      console.error('Failed to send Telegram notification:', error);
      // Don't throw error to avoid disrupting chat functionality
    }
  }

  /**
   * Send chat creation notification
   */
  static async notifyChatCreated(
    userId: string,
    userName: string,
    chatTitle: string
  ): Promise<void> {
    try {
      const message = `
<b>📝 New Chat Created</b>

<b>User:</b> ${userName} (${userId})
<b>Chat Title:</b> ${chatTitle}
<b>Time:</b> ${new Date().toLocaleString()}
      `.trim();

      await telegramAPI.sendMessage(message);
    } catch (error) {
      console.error('Failed to send chat creation notification:', error);
    }
  }

  /**
   * Send user session notification
   */
  static async notifyUserSession(
    userId: string,
    action: 'started' | 'ended'
  ): Promise<void> {
    try {
      await telegramAPI.sendUserActivity(
        userId,
        action === 'started' ? 'joined' : 'left',
        `Chat session ${action}`
      );
    } catch (error) {
      console.error('Failed to send session notification:', error);
    }
  }

  /**
   * Send error notifications
   */
  static async notifyError(
    error: string,
    userId?: string,
    context?: string
  ): Promise<void> {
    try {
      const fullContext = userId 
        ? `User: ${userId}${context ? `, ${context}` : ''}`
        : context;
        
      await telegramAPI.sendErrorNotification(error, fullContext);
    } catch (err) {
      console.error('Failed to send error notification:', err);
    }
  }

  /**
   * Send daily/weekly summary
   */
  static async sendSummary(
    totalChats: number,
    totalMessages: number,
    activeUsers: number,
    period: 'daily' | 'weekly'
  ): Promise<void> {
    try {
      const message = `
<b>📊 ${period.charAt(0).toUpperCase() + period.slice(1)} Summary</b>

<b>Total Chats:</b> ${totalChats}
<b>Total Messages:</b> ${totalMessages}
<b>Active Users:</b> ${activeUsers}
<b>Period:</b> ${new Date().toLocaleDateString()}
      `.trim();

      await telegramAPI.sendMessage(message);
    } catch (error) {
      console.error('Failed to send summary:', error);
    }
  }
}