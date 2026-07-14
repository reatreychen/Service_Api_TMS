# Nest Support Desk

A NestJS backend scaffolded directly from the ER diagram (support/ticketing system:
tickets, chat, RBAC, knowledge base, notifications, reports, audit logs).

## Stack
- NestJS 10 + TypeScript
- TypeORM + PostgreSQL
- class-validator / class-transformer for DTO validation

## Structure

```
src/
  main.ts                     # bootstrap, global prefix "api/v1", validation pipe
  app.module.ts                # root module, wires TypeOrmModule + all 17 feature modules
  config/
    typeorm.config.ts          # DB connection factory (reads from .env)
  modules/
    roles/
    permissions/
    role-permissions/
    departments/
    categories/
    users/
    tickets/
    ticket-comments/
    ticket-logs/
    ticket-assignments/
    ticket-attachments/
    chat-sessions/
    chat-messages/
    notifications/
    knowledge-base-articles/
    reports/
    audit-logs/
```

Each module directory follows the standard Nest resource pattern:

```
<module>/
  entities/<name>.entity.ts    # TypeORM entity, columns match the diagram 1:1
  dto/create-<name>.dto.ts
  dto/update-<name>.dto.ts     # PartialType(Create...Dto)
  <name>.service.ts            # CRUD via Repository<Entity>
  <name>.controller.ts         # REST endpoints under /api/v1/<table-name>
  <name>.module.ts             # TypeOrmModule.forFeature + wiring
```

## Table -> Module map

| Diagram table            | Module folder              | Entity class          |
|---------------------------|-----------------------------|------------------------|
| roles                     | modules/roles               | Role                   |
| permissions               | modules/permissions         | Permission             |
| role_permissions          | modules/role-permissions    | RolePermission         |
| departments               | modules/departments         | Department             |
| categories                | modules/categories          | Category               |
| users                     | modules/users               | User                   |
| tickets                   | modules/tickets             | Ticket (+ TicketPriority, TicketStatus enums) |
| ticket_comments           | modules/ticket-comments     | TicketComment          |
| ticket_logs               | modules/ticket-logs         | TicketLog              |
| ticket_assignments        | modules/ticket-assignments  | TicketAssignment       |
| ticket_attachments        | modules/ticket-attachments  | TicketAttachment       |
| chat_sessions             | modules/chat-sessions       | ChatSession            |
| chat_messages             | modules/chat-messages       | ChatMessage            |
| notifications             | modules/notifications       | Notification           |
| knowledge_base_articles   | modules/knowledge-base-articles | KnowledgeBaseArticle |
| reports                   | modules/reports             | Report (+ ExportFormat enum) |
| audit_logs                | modules/audit-logs          | AuditLog               |

Notes:
- `id` columns use `uuid` with `@PrimaryGeneratedColumn('uuid')`, matching the `uuid` type in the diagram.
- Foreign key columns (e.g. `customer_id`, `assigned_agent_id`, `category_id`) are stored as plain `uuid` columns rather than TypeORM `@ManyToOne` relations, so you can drop in `@ManyToOne`/`@JoinColumn` decorators once you decide which relations should be eagerly loaded.
- `tickets.priority` and `tickets.status` and `reports.export_format` are implemented as native Postgres enums, matching the `enum(...)` types in the diagram.
- Timestamps use `@CreateDateColumn` / `@UpdateDateColumn` where the diagram shows `created_at` / `updated_at`.

## Getting started

```bash
npm install
cp .env.local .env
# adjust DB credentials in .env, then:
npm run start:dev
```

The API will be available at `http://localhost:3000/api/v1`, with one REST resource
per table, e.g.:

- `GET/POST /api/v1/tickets`
- `GET/PATCH/DELETE /api/v1/tickets/:id`
- `GET/POST /api/v1/chat-messages`
- `GET/POST /api/v1/knowledge-base-articles`
- ...and so on for every module listed above.

## Next steps you'll likely want
1. Add `@ManyToOne` relations (e.g. `Ticket.customer -> User`, `Ticket.category -> Category`) where you want TypeORM to join automatically.
2. Add auth (JWT + Guards) using the existing `roles` / `permissions` / `role_permissions` tables for RBAC.
3. Add migrations instead of `synchronize: true` before using this against real data.
