import { Controller, Get, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { TelegramService } from './telegram.service';

@Controller('telegram')
export class TelegramController {
  constructor(private readonly telegramService: TelegramService) {}

  @Get('status')
  async getStatus() {
    const details = this.telegramService.getBotDetails();
    if (!details.connected) {
      await this.telegramService.fetchBotInfo();
    }
    return this.telegramService.getBotDetails();
  }

  @Get('discover')
  async discoverChatId() {
    const chatId = await this.telegramService.autoDiscoverChatId(true);
    return {
      discovered: !!chatId,
      chatId,
      details: this.telegramService.getBotDetails(),
    };
  }

  @Post('chat-id')
  @HttpCode(HttpStatus.OK)
  setChatId(@Body() body: { chatId: string }) {
    if (body.chatId) {
      this.telegramService.setChatId(body.chatId);
    }
    return {
      success: true,
      chatId: this.telegramService.getChatId(),
    };
  }

  // @Post('test')
  // @HttpCode(HttpStatus.OK)
  // async sendTestMessage(@Body() body: { chatId?: string }) {
  //   let targetChatId = body.chatId || this.telegramService.getChatId() || undefined;

  //   if (!targetChatId) {
  //     targetChatId = (await this.telegramService.autoDiscoverChatId(true)) || undefined;
  //   }

  //   if (body.chatId) {
  //     this.telegramService.setChatId(body.chatId);
  //   }

  //   const testMessage = [
  //     `<b>🔔 TELEGRAM BOT TEST NOTIFICATION</b>`,
  //     `━━━━━━━━━━━━━━━━━━`,
  //     `<b>Status:</b> ✅ Connected successfully!`,
  //     `<b>Bot:</b> @${this.telegramService.getBotDetails().botInfo?.username || 'TmsmessageBot'}`,
  //     `<b>Target Chat ID:</b> <code>${targetChatId || 'Not Set'}</code>`,
  //     `\n<i>Kinetic Enterprise TMS Ticket Notifications system is ready.</i>`,
  //   ].join('\n');

  //   const sent = await this.telegramService.sendMessage(testMessage, targetChatId);

  //   return {
  //     success: sent,
  //     chatId: targetChatId || this.telegramService.getChatId(),
  //     message: sent
  //       ? 'Test message sent successfully to Telegram!'
  //       : 'Bot message dispatch failed. Please open Telegram app, search for @TmsmessageBot, and click START.',
  //   };
  // }
}
