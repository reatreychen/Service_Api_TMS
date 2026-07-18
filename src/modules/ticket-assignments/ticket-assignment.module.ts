import {Module} from '@nestjs/common';
import {TypeOrmModule} from '@nestjs/typeorm';
import {TicketAssignment} from './entities/ticket-assignment.entity';
import {TicketAssignmentService} from './ticket-assignment.service';
import {TicketAssignmentsController} from "./ticket-assignment.controller";
import {PermissionModule} from "../permissions/permission.module";

@Module({
    imports: [TypeOrmModule.forFeature([TicketAssignment]),
        PermissionModule],
    controllers: [TicketAssignmentsController],
    providers: [TicketAssignmentService],
    exports: [TicketAssignmentService],
})
export class TicketAssignmentModule {
}
