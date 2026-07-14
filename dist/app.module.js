"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_config_1 = require("./config/typeorm.config");
const auth_module_1 = require("./modules/auth/auth.module");
const user_module_1 = require("./modules/users/user.module");
const role_module_1 = require("./modules/roles/role.module");
const permission_module_1 = require("./modules/permissions/permission.module");
const role_permission_module_1 = require("./modules/role-permissions/role-permission.module");
const department_module_1 = require("./modules/departments/department.module");
const category_module_1 = require("./modules/categories/category.module");
const ticket_module_1 = require("./modules/tickets/ticket.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRootAsync({ useFactory: typeorm_config_1.typeOrmConfig }),
            category_module_1.CategoryModule,
            department_module_1.DepartmentModule,
            permission_module_1.PermissionModule,
            role_permission_module_1.RolePermissionModule,
            role_module_1.RoleModule,
            ticket_module_1.TicketsModule,
            user_module_1.UsersModule,
            auth_module_1.AuthModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map