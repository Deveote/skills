---
name: deveote-backend
description:
  Deveote's opinionated NestJS backend standards for deveote-be and similar
  NestJS/Prisma/PostgreSQL projects. Covers module structure (core vs infrastructure),
  Prisma schema conventions, controller/service patterns, guard usage, DTO rules,
  sanitization, event system, BullMQ workers, Redis cache, Swagger documentation,
  and all coding constraints. Use this skill whenever adding a module, endpoint,
  service, Prisma model, worker, or event to a NestJS project owned by Deveote.
---

# Deveote Backend Standards

Apply these standards in any NestJS/Prisma/PostgreSQL project by Deveote unless the
project's own `CLAUDE.md` explicitly overrides a rule.

## Package Manager

Always use `pnpm`. Never `npm` or `yarn`.

## Module Structure

```
src/
  modules/
    core/           # Business features (auth, users, payments, …)
    infrastructure/ # Cross-cutting (events, notification, scheduler, workers, health)
  common/           # Guards, decorators, DTOs, filters, interceptors, constants
  infrastructure/   # PrismaModule, CacheModule, LoggerModule, QueueModule
  config/           # Joi-validated env config
```

New feature modules go under `src/modules/core/<feature>/` with this internal layout:

```
<feature>/
  controllers/
  services/
  dtos/
  types/
  swagger/
  constants.ts
  <feature>.module.ts
  index.ts
```

Infrastructure concerns (events, jobs, notifications) go under `src/modules/infrastructure/`.

## Path Aliases

Always use `@/` aliases. Never deep relative paths.

```
@/common         → src/common
@/infrastructure → src/infrastructure
@/modules        → src/modules
@/config         → src/config
```

## Service Pattern

```typescript
@Injectable()
export class FeatureService {
  constructor(
    private readonly database: PrismaService,
    private readonly cache: CacheService,
    private readonly eventBus: EventBusService,
  ) {}

  async doThing(userId: string): Promise<ResultType> {
    const record = await this.database.model.findUnique({ ... });
    if (!record) throw new NotFoundException(ErrorMessage.RESOURCE_NOT_FOUND('thing'));
    // ... logic ...
    this.eventBus.publish(new ThingDoneEvent(...));
    return result;
  }
}
```

- Constructor DI, `private readonly` for all injected services.
- Inject `PrismaService` as `database`, never as `prisma`.
- No business logic in controllers.
- Throw NestJS exceptions with `ErrorMessage` constants.
- Publish events **after** the DB write, never inside the transaction.

## Controller Pattern

```typescript
@Controller("feature")
@ApiTags("Feature")
@UseGuards(JwtAuthGuard, RoleGuard)
export class FeatureController extends BaseController {
  constructor(
    private readonly featureService: FeatureService,
    protected readonly cookieService: CookieService,
  ) {
    super(cookieService);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Role("admin")
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @FeatureSwagger.create
  async create(@Body() dto: CreateFeatureDto, @Req() req: Request) {
    const user = req.user as User;
    return this.featureService.create(user.id, dto);
  }
}
```

- Always extend `BaseController` for auth controllers.
- `@ApiTags` on every controller.
- `@HttpCode` on every endpoint that is not a default 200.
- Swagger decorator from the co-located `swagger/` folder on every endpoint.
- Extract `req.user as User` in the controller; pass `user.id` to the service.
- Use `req['deviceInfo'] as DeviceInfo` for device context when needed.

## Auth & Guards

| Decorator                             | When to use                                         |
| ------------------------------------- | --------------------------------------------------- |
| `@UseGuards(JwtAuthGuard, RoleGuard)` | Default on all authenticated controllers            |
| `@Public()`                           | Unauthenticated endpoints (login, register, health) |
| `@Role('admin')`                      | Restrict to a specific role                         |
| `@Permissions('perm.code')`           | Fine-grained permission check                       |
| `@Throttle(...)`                      | On any endpoint that accepts user input             |

## DTO Rules

- `class-validator` for all validation.
- `@ApiProperty` / `@ApiPropertyOptional` on every field.
- Extend `PageOptionsDto` for any paginated query DTO.
- Use `@Sanitize()` from `@/common/decorators` on all free-text `@IsString()` fields.
- Use `@Transform` for normalization (trim, lowercase) on structured fields like email.
- Never validate optional fields as required.

```typescript
import { Sanitize } from "@/common/decorators";

export class CreateFeatureDto {
  @ApiProperty({ example: "My title" })
  @IsString()
  @IsNotEmpty()
  @Sanitize()
  title: string;

  @ApiPropertyOptional({ example: "Some notes..." })
  @IsString()
  @IsOptional()
  @Sanitize()
  notes?: string;
}
```

`@Sanitize()` strips all HTML tags and removes script/style block bodies entirely. It
does not escape — content is removed. Apply it to any field where a user may type
arbitrary text (names, titles, descriptions, notes, messages). Do not apply it to
fields with strict format constraints (email, password, enum values, IDs).

## Prisma / Database Rules

- Every model: `@id @default(uuid())`.
- All DB column names: `@map("snake_case")`, table names: `@@map("snake_case_plural")`.
- Timestamps: `@db.Timestamptz`, named `createdAt` / `updatedAt`.
- Prefer `onDelete: Cascade` on FK relations unless there is a specific reason not to.
- `@@unique` for business-unique constraints; `@@index` for query-optimised fields.
- One `.prisma` file per domain in `prisma/models/`. Never a monolithic schema.
- Use `select: { ... }` in queries, not `include`. Avoid N+1.

## Cache Pattern

Use `CacheService.getOrSet` for cache-aside reads. Inject as `cache`.

```typescript
const data = await this.cache.getOrSet(
  `key:${id}`,
  () => this.database.model.findUnique({ ... }),
  300,
);
```

Invalidate with `this.cache.delete('key:id')` after mutations.

## Event System

- Publish via `EventBusService.publish(new SomeDomainEvent(...))`.
- Always publish **after** the DB write, never inside the transaction.
- Event name constants live in `src/common/constants/event.constant.ts`.
- Event classes live in `src/modules/infrastructure/events/`.
- Handlers co-located with events, subscribed via `@nestjs/event-emitter`.

## BullMQ / Workers

- Queue definitions and processors live in `src/modules/infrastructure/workers/`.
- Enqueue via the queue service; processors decorated with `@Processor`.
- Log errors when jobs fail. Never silently swallow processor exceptions.

## Response Shape

Never manually construct `{ status, message, data }`. All responses are wrapped
automatically by `TransformResponseInterceptor`. Return data directly from the service.

## Error Handling

```typescript
throw new NotFoundException(ErrorMessage.RESOURCE_NOT_FOUND("feature"));
throw new ConflictException("Human-readable message");
throw new UnauthorizedException(ErrorMessage.SESSION_EXPIRED);
```

Use constants from `src/common/constants/error.message.ts`. Never inline raw strings
for common error cases.

## Swagger

- Every endpoint needs a Swagger decorator from the co-located `swagger/` folder.
- Every DTO property needs `@ApiProperty` or `@ApiPropertyOptional`.
- After every change to a response shape, update the Swagger decorator accordingly.
- Swagger UI is dev/local only — never expose in production.

## Logging

- Use `PinoLogger` everywhere. Inject via `InjectPinoLogger()`.
- No `console.log` anywhere. `console.info/warn/error` allowed only in seeders.
- Always log errors when calling external or third-party APIs.

## Coding Constraints

- `===` always. Never `==`.
- `const` by default. `let` only when reassignment is needed. No `var`.
- No file over **350 lines**. Split into smaller files in the same directory.
- No em-dashes (`—`). Hyphens are fine when necessary.
- No `console.log`. No comments unless the WHY is non-obvious.
- Unused variables must start with `_` or be deleted entirely.
- Do not add error handling for scenarios that cannot happen.
- Follow DRY, KISS, YAGNI coding principles.

## Naming Conventions

| Element    | Convention                | Example                                  |
| ---------- | ------------------------- | ---------------------------------------- |
| Files      | kebab-case                | `login.controller.ts`, `auth.service.ts` |
| Classes    | PascalCase                | `LoginController`, `AuthService`         |
| Methods    | camelCase                 | `refreshAccessToken()`                   |
| Constants  | UPPER_SNAKE_CASE          | `IS_PUBLIC_KEY`                          |
| DB columns | snake_case                | `first_name`, `created_at`               |
| DTOs       | PascalCase + `Dto` suffix | `LoginDto`, `PageOptionsDto`             |

## Git & Commits

Branch pattern:
`feat|fix|chore|refactor|docs|style|test|hotfix|release|perf|ci|build|experimental|revert/<name>`

Commits follow Conventional Commits format (enforced by commitlint).

## Running the Project

```bash
pnpm install
pnpm start:dev
pnpm db:migrate-dev
pnpm db:seed
pnpm typecheck
pnpm lint
```
