import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NotificationService } from './notification.service';
import { QueryNotificationsDto } from './dto/query-notifications.dto';
import { Notification } from './entities/notification.entity';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationService) {}

  @Get()
  @ApiOperation({ summary: "List current user's notifications (paginated)" })
  @ApiOkResponse({ type: [Notification] })
  findAll(@Req() req, @Query() query: QueryNotificationsDto) {
    const userId = req.user?.userId || req.user?.id;
    return this.notificationsService.findAllForUser(userId, query);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count (fast scalar query)' })
  @ApiOkResponse({ schema: { properties: { count: { type: 'number' } } } })
  getUnreadCount(@Req() req) {
    const userId = req.user?.userId || req.user?.id;
    return this.notificationsService.getUnreadCount(userId);
  }

  /**
   * Mark ALL unread notifications as read in a single UPDATE.
   * NOTE: must appear before :id/read so NestJS does not treat 'read-all' as a UUID param.
   */
  @Patch('read-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Mark all of current user's notifications as read" })
  @ApiOkResponse({ schema: { properties: { updated: { type: 'number' } } } })
  markAllAsRead(@Req() req) {
    const userId = req.user?.userId || req.user?.id;
    return this.notificationsService.markAllAsRead(userId);
  }

  /** Mark a single notification as read (idempotent) */
  @Patch(':id/read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark a notification as read' })
  @ApiParam({ name: 'id', description: 'Notification UUID' })
  @ApiOkResponse({ type: Notification })
  markAsRead(
    @Req() req,
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    const userId = req.user?.userId || req.user?.id;
    return this.notificationsService.markAsRead(userId, id);
  }

  /** Delete a notification permanently */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a notification' })
  @ApiParam({ name: 'id', description: 'Notification UUID' })
  @ApiNoContentResponse({ description: 'Notification deleted' })
  remove(
    @Req() req,
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    const userId = req.user?.userId || req.user?.id;
    return this.notificationsService.remove(userId, id);
  }
}