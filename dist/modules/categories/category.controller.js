"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoriesController = exports.CategoriesPublicController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const create_category_dto_1 = require("./dto/create-category.dto");
const update_category_dto_1 = require("./dto/update-category.dto");
const query_category_dto_1 = require("./dto/query-category.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const category_service_1 = require("./category.service");
const require_permission_guard_1 = require("../auth/guards/require-permission.guard");
const category_response_dto_1 = require("./dto/category-response.dto");
const category_list_response_dto_1 = require("./dto/category-list-response.dto");
let CategoriesPublicController = class CategoriesPublicController {
    constructor(categoriesService) {
        this.categoriesService = categoriesService;
    }
    async findAllPublic(query) {
        return await this.categoriesService.findAll(query);
    }
};
exports.CategoriesPublicController = CategoriesPublicController;
__decorate([
    (0, common_1.Get)('public'),
    (0, swagger_1.ApiOperation)({ summary: 'List all categories publicly (no auth required)' }),
    (0, swagger_1.ApiOkResponse)({ description: 'List of categories', type: category_list_response_dto_1.CategoryListResponseDto }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_category_dto_1.QueryCategoryDto]),
    __metadata("design:returntype", Promise)
], CategoriesPublicController.prototype, "findAllPublic", null);
exports.CategoriesPublicController = CategoriesPublicController = __decorate([
    (0, swagger_1.ApiTags)('Categories'),
    (0, common_1.Controller)('categories'),
    __metadata("design:paramtypes", [category_service_1.CategoriesService])
], CategoriesPublicController);
let CategoriesController = class CategoriesController {
    constructor(categoriesService) {
        this.categoriesService = categoriesService;
    }
    async create(dto) {
        return await this.categoriesService.create(dto);
    }
    async findAll(query) {
        return await this.categoriesService.findAll(query);
    }
    async findOne(id) {
        return await this.categoriesService.findOne(id);
    }
    async update(id, dto) {
        return await this.categoriesService.update(id, dto);
    }
    async remove(id) {
        return await this.categoriesService.remove(id);
    }
};
exports.CategoriesController = CategoriesController;
__decorate([
    (0, common_1.Post)(),
    (0, require_permission_guard_1.RequirePermissions)('categories:create'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new category' }),
    (0, swagger_1.ApiCreatedResponse)({
        description: 'Category created successfully',
        type: category_response_dto_1.CategoryResponseDto,
    }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Department not found' }),
    (0, swagger_1.ApiConflictResponse)({
        description: 'Category name already exists in this department',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_category_dto_1.CreateCategoryDto]),
    __metadata("design:returntype", Promise)
], CategoriesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, require_permission_guard_1.RequirePermissions)('categories:read'),
    (0, swagger_1.ApiOperation)({ summary: 'List categories (paginated, filterable, searchable)' }),
    (0, swagger_1.ApiOkResponse)({
        description: 'Paginated list of categories',
        type: category_list_response_dto_1.CategoryListResponseDto,
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [query_category_dto_1.QueryCategoryDto]),
    __metadata("design:returntype", Promise)
], CategoriesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, require_permission_guard_1.RequirePermissions)('categories:read'),
    (0, swagger_1.ApiOperation)({ summary: 'Get a category by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Category UUID' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Category found', type: category_response_dto_1.CategoryResponseDto }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Category not found' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CategoriesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, require_permission_guard_1.RequirePermissions)('categories:update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update a category' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Category UUID' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Category updated', type: category_response_dto_1.CategoryResponseDto }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Category or department not found' }),
    (0, swagger_1.ApiConflictResponse)({
        description: 'Category name already exists in this department',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_category_dto_1.UpdateCategoryDto]),
    __metadata("design:returntype", Promise)
], CategoriesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, require_permission_guard_1.RequirePermissions)('categories:delete'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a category' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Category UUID' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Category deleted', type: category_response_dto_1.CategoryResponseDto }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Category not found' }),
    (0, swagger_1.ApiConflictResponse)({
        description: 'Category has tickets assigned and cannot be deleted',
    }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CategoriesController.prototype, "remove", null);
exports.CategoriesController = CategoriesController = __decorate([
    (0, swagger_1.ApiTags)('Categories'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiUnauthorizedResponse)({ description: 'Missing or invalid access token' }),
    (0, swagger_1.ApiForbiddenResponse)({ description: 'User lacks the required permission' }),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('categories'),
    __metadata("design:paramtypes", [category_service_1.CategoriesService])
], CategoriesController);
//# sourceMappingURL=category.controller.js.map