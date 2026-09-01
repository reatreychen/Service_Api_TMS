import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

export interface TelegramBotInfo {
  id: number;
  isBot: boolean;
  firstName: string;
  username: string;
}

@Injectable()
export class TelegramService implements OnModuleInit {
  private readonly logger = new Logger(TelegramService.name);
  private token: string =
    process.env.TELEGRAM_BOT_TOKEN ||
    '8863849215:AAHJAUZp19IzHQUjmtnT-FqgcqmDTSJCol0';
  private targetChatId: string | null = process.env.DEFAULT_TELEGRAM_CHAT_ID || '5037427308';
  private botInfo: TelegramBotInfo | null = null;

  async onModuleInit() {
    this.token =
      process.env.TELEGRAM_BOT_TOKEN ||
      '8863849215:AAHJAUZp19IzHQUjmtnT-FqgcqmDTSJCol0';
    this.targetChatId = process.env.DEFAULT_TELEGRAM_CHAT_ID || '5037427308';
    await this.fetchBotInfo();
    await this.autoDiscoverChatId();
  }

  /**
   * Fetch bot info via getMe
   */
  async fetchBotInfo(): Promise<TelegramBotInfo | null> {
    try {
      const res = await fetch(`https://api.telegram.org/bot${this.token}/getMe`);
      const data = await res.json();
      if (data.ok && data.result) {
        this.botInfo = {
          id: data.result.id,
          isBot: data.result.is_bot,
          firstName: data.result.first_name,
          username: data.result.username,
        };
        this.logger.log(`Telegram Bot connected: @${this.botInfo.username}`);
        return this.botInfo;
      }
    } catch (err) {
      this.logger.error(`Failed to fetch Telegram bot info: ${err}`);
    }
    return null;
  }

  /**
   * Auto discover target chat ID from recent messages sent to the bot
   */
  async autoDiscoverChatId(forceRefresh = false): Promise<string | null> {
    if (this.targetChatId && !forceRefresh) return this.targetChatId;
    try {
      const res = await fetch(`https://api.telegram.org/bot${this.token}/getUpdates`);
      const data = await res.json();
      if (data.ok && Array.isArray(data.result) && data.result.length > 0) {
        // Find the last update with a valid chat id
        for (let i = data.result.length - 1; i >= 0; i--) {
          const item = data.result[i];
          const chat =
            item?.message?.chat ||
            item?.edited_message?.chat ||
            item?.channel_post?.chat ||
            item?.my_chat_member?.chat;

          if (chat && chat.id) {
            this.targetChatId = String(chat.id);
            this.logger.log(`Discovered Telegram Chat ID: ${this.targetChatId}`);
            return this.targetChatId;
          }
        }
      }
    } catch (err) {
      this.logger.warn(`Failed to auto-discover Telegram chat ID: ${err}`);
    }
    return this.targetChatId;
  }

  setChatId(chatId: string) {
    this.targetChatId = chatId.trim();
    this.logger.log(`Set Telegram target Chat ID to: ${this.targetChatId}`);
  }

  getChatId(): string | null {
    return this.targetChatId;
  }

  getBotDetails() {
    return {
      connected: !!this.botInfo,
      botInfo: this.botInfo,
      targetChatId: this.targetChatId,
    };
  }

  /**
   * Core send message function
   */
  async sendMessage(
    text: string,
    chatId?: string,
    parseMode: 'HTML' | 'Markdown' = 'HTML',
  ): Promise<boolean> {
    let target: string | null = chatId || this.targetChatId;

    if (!target) {
      target = await this.autoDiscoverChatId(true);
    }

    if (!target) {
      this.logger.warn('No Telegram target chat_id configured or discovered. Skipping message dispatch.');
      return false;
    }

    try {
      const res = await fetch(`https://api.telegram.org/bot${this.token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: target,
          text,
          parse_mode: parseMode,
          disable_web_page_preview: true,
        }),
      });

      const data = await res.json();
      if (!data.ok) {
        this.logger.error(`Telegram API error: ${data.description}`);
        return false;
      }
      return true;
    } catch (err) {
      this.logger.error(`Failed to send Telegram message: ${err}`);
      return false;
    }
  }

  /**
   * Formatted notification handlers
   */
  async notifyNewTicket(ticket: any) {
    const ticketId = ticket.ticketNumber || ticket.id?.slice(0, 8) || 'N/A';
    const message = [
      `<b>🎟️ NEW TICKET CREATED</b>`,
      `━━━━━━━━━━━━━━━━━━`,
      `<b>Ticket ID:</b> <code>#${this.escapeHtml(ticketId)}</code>`,
      `<b>Subject:</b> ${this.escapeHtml(ticket.subject || 'No Subject')}`,
      `<b>Priority:</b> ${this.escapeHtml(ticket.priority || 'MEDIUM')}`,
      `<b>Category:</b> ${this.escapeHtml(ticket.category?.name || 'General')}`,
      `<b>Customer:</b> ${this.escapeHtml(ticket.customer?.fullName || ticket.customer?.name || 'Customer')}`,
      ticket.description
        ? `\n<b>Description:</b>\n<i>${this.escapeHtml(ticket.description.slice(0, 200))}</i>`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    await this.sendMessage(message);
  }

  async notifyStatusUpdate(ticket: any, oldStatus: string, newStatus: string) {
    const ticketId = ticket.ticketNumber || ticket.id?.slice(0, 8) || 'N/A';
    const message = [
      `<b>🔄 TICKET STATUS CHANGED</b>`,
      `━━━━━━━━━━━━━━━━━━`,
      `<b>Ticket ID:</b> <code>#${this.escapeHtml(ticketId)}</code>`,
      `<b>Subject:</b> ${this.escapeHtml(ticket.subject || 'Ticket')}`,
      `<b>Status:</b> <s>${this.escapeHtml(oldStatus)}</s> ➡️ <b>${this.escapeHtml(newStatus)}</b>`,
    ].join('\n');

    await this.sendMessage(message);
  }

  async notifyNewComment(ticket: any, authorName: string, commentText: string) {
    const ticketId = ticket.ticketNumber || ticket.id?.slice(0, 8) || 'N/A';
    const message = [
      `<b>💬 NEW TICKET REPLY</b>`,
      `━━━━━━━━━━━━━━━━━━`,
      `<b>Ticket ID:</b> <code>#${this.escapeHtml(ticketId)}</code>`,
      `<b>Subject:</b> ${this.escapeHtml(ticket.subject || 'Ticket')}`,
      `<b>Author:</b> ${this.escapeHtml(authorName)}`,
      `\n<b>Message:</b>\n<i>"${this.escapeHtml(commentText.slice(0, 250))}"</i>`,
    ].join('\n');

    await this.sendMessage(message);
  }

  async notifyAssignment(ticket: any, agentName: string) {
    const ticketId = ticket.ticketNumber || ticket.id?.slice(0, 8) || 'N/A';
    const message = [
      `<b>👨‍💻 TICKET ASSIGNED</b>`,
      `━━━━━━━━━━━━━━━━━━`,
      `<b>Ticket ID:</b> <code>#${this.escapeHtml(ticketId)}</code>`,
      `<b>Subject:</b> ${this.escapeHtml(ticket.subject || 'Ticket')}`,
      `<b>Assigned Agent:</b> <b>${this.escapeHtml(agentName)}</b>`,
    ].join('\n');

    await this.sendMessage(message);
  }

  async notifyUserRegistration(user: any) {
    const roleName = typeof user.role === 'string' ? user.role : user.role?.name || 'User';
    const message = [
      `<b>👤 NEW USER REGISTERED</b>`,
      `━━━━━━━━━━━━━━━━━━`,
      `<b>Name:</b> ${this.escapeHtml(user.fullName || user.name || 'User')}`,
      `<b>Email:</b> <code>${this.escapeHtml(user.email || 'N/A')}</code>`,
      `<b>Role:</b> ${this.escapeHtml(roleName)}`,
      `<b>Time:</b> ${new Date().toLocaleString()}`,
    ].join('\n');

    await this.sendMessage(message);
  }

  async notifyUserLogin(user: any) {
    const roleName = typeof user.role === 'string' ? user.role : user.role?.name || 'User';
    const message = [
      `<b>🔑 USER LOGGED IN</b>`,
      `━━━━━━━━━━━━━━━━━━`,
      `<b>Name:</b> ${this.escapeHtml(user.fullName || user.name || 'User')}`,
      `<b>Email:</b> <code>${this.escapeHtml(user.email || 'N/A')}</code>`,
      `<b>Role:</b> ${this.escapeHtml(roleName)}`,
      `<b>Time:</b> ${new Date().toLocaleString()}`,
    ].join('\n');

    await this.sendMessage(message);
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
