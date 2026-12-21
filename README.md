<p align="center">
  <a href="https://github.com/duongtrungnguyenrc/nestplatform">
    <img src="docs/assets/nestplatform-logo.png" width="520" alt="NestPlatform" />
  </a>
</p>

<p align="center">
  NestJS support libraries for transactions, distributed locks, Redis, cache decorators, and declarative HTTP clients.
</p>

<p align="center">
  <a href="https://github.com/duongtrungnguyenrc/nestplatform/actions/workflows/package-compatibility.yml"><img src="https://img.shields.io/github/actions/workflow/status/duongtrungnguyenrc/nestplatform/package-compatibility.yml?branch=main&label=compatibility&style=flat-square" alt="Package compatibility workflow status" /></a>
  <a href="https://github.com/duongtrungnguyenrc/nestplatform/actions/workflows/npm-release.yml"><img src="https://img.shields.io/github/actions/workflow/status/duongtrungnguyenrc/nestplatform/npm-release.yml?branch=main&label=release&style=flat-square" alt="NPM release workflow status" /></a>
  <a href="https://www.npmjs.com/package/@nestplatform/transactional"><img src="https://img.shields.io/npm/v/@nestplatform/transactional?style=flat-square" alt="NPM version" /></a>
  <a href="https://www.npmjs.com/package/@nestplatform/transactional"><img src="https://img.shields.io/npm/dm/@nestplatform/transactional?label=downloads%2Fmonth&style=flat-square" alt="NPM downloads per month" /></a>
  <a href="https://github.com/duongtrungnguyenrc/nestplatform/stargazers"><img src="https://img.shields.io/github/stars/duongtrungnguyenrc/nestplatform?style=flat-square" alt="GitHub stars" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/duongtrungnguyenrc/nestplatform?style=flat-square" alt="License" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20.19-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js >= 20.19" />
</p>

# @nestplatform Monorepo

This monorepo contains a collection of NestJS support libraries focused on high-level application patterns: transaction boundaries, distributed locks, Redis modules, declarative caching, declarative HTTP clients, and shared NestJS utilities.

## Highlights

- **Application-owned integrations**: NestJS, ORM, cache, Redis, PostgreSQL, and reflection packages are declared as peers where applications should control the runtime version.
- **Broad NestJS coverage**: the transactional packages support NestJS 8 through 12; `@nestjs/drizzle` integration is supported by NestJS 11 and 12. Other integrations retain their package-specific peer ranges.
- **TypeScript coverage**: CI validates TypeScript 5 and TypeScript 6 compiler lines.
- **Transaction-first runtime checks**: TypeORM and Mongoose use service-backed examples; the Drizzle adapter tests integration with Nest's official `@nestjs/drizzle` provider.
- **Release-safe publishing**: npm releases support dry runs, provenance, production audit, monorepo build gates, and already-published version skips.

## Packages

Versions in this table are the release versions prepared in this checkout.

| Package                                             | Current | Description                                                                            | Documentation                                                    |
| --------------------------------------------------- | ------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `@nestplatform/common`                              | 1.1.1   | Shared utilities, decorators, and base module helpers.                                 | [README](packages/common/README.md)                              |
| `@nestplatform/transactional`                       | 2.0.1   | ORM-agnostic transactional management core for NestJS.                                 | [README](packages/transactional/README.md)                       |
| `@nestplatform/transactional-typeorm`               | 2.0.1   | TypeORM adapter for `@nestplatform/transactional`.                                     | [README](packages/transactional-typeorm/README.md)               |
| `@nestplatform/transactional-mongoose`              | 2.0.1   | Mongoose adapter for `@nestplatform/transactional`.                                    | [README](packages/transactional-mongoose/README.md)              |
| `@nestplatform/transactional-drizzle`               | 1.0.0   | Drizzle ORM adapter, including integration with the official `@nestjs/drizzle` module. | [README](packages/transactional-drizzle/README.md)               |
| `@nestplatform/transactional-pg`                    | 2.0.1   | Raw PostgreSQL transaction adapter using node-postgres.                                | [README](packages/transactional-pg/README.md)                    |
| `@nestplatform/cacheable`                           | 1.1.x   | Spring-like declarative caching decorators for NestJS based on `cache-manager`.        | [README](packages/cacheable/README.md)                           |
| `@nestplatform/distribution-lock`                   | 1.1.x   | Shared distributed lock abstractions for NestJS applications.                          | [README](packages/distribution-lock/README.md)                   |
| `@nestplatform/distribution-postgres-advisory-lock` | 1.1.x   | PostgreSQL advisory lock implementation for distributed locks.                         | [README](packages/distribution-postgres-advisory-lock/README.md) |
| `@nestplatform/redis`                               | 1.1.x   | Redis module helpers backed by application-owned `ioredis`.                            | [README](packages/redis/README.md)                               |
| `@nestplatform/distribution-redlock`                | 1.1.x   | Redis Redlock implementation for distributed locks.                                    | [README](packages/distribution-redlock/README.md)                |
| `@nestplatform/feign`                               | 1.1.x   | Declarative HTTP client library for NestJS inspired by Spring Cloud OpenFeign.         | [README](packages/feign/README.md)                               |

## Installation

Install only the packages needed by your application. Peer dependencies remain owned by the application so that NestJS, TypeScript, ORM, cache, and infrastructure versions stay aligned with your product.

```bash
npm install @nestplatform/transactional @nestplatform/transactional-typeorm typeorm @nestjs/typeorm
```

```bash
npm install @nestplatform/transactional @nestplatform/transactional-mongoose mongoose @nestjs/mongoose
```

```bash
npm install @nestplatform/transactional @nestplatform/transactional-pg pg
```

```bash
npm install @nestplatform/transactional @nestplatform/transactional-drizzle drizzle-orm
```

For integration with Nest's official Drizzle module, also install `@nestjs/drizzle`:

```bash
npm install @nestjs/drizzle
```

```bash
npm install @nestplatform/cacheable @nestjs/cache-manager cache-manager
```

```bash
npm install @nestplatform/redis @nestplatform/distribution-redlock ioredis
```

## Monorepo Management

This project uses **Lerna** and **npm workspaces**.

### Prerequisites

- Node.js 22.22.3+, 24.15+, or 26+ (see the root package engine range)
- npm >= 9

### Getting Started

Install all dependencies:

```bash
npm install
```

Build all packages:

```bash
npm run build
```

Run package compatibility checks locally through the same build targets used by CI:

```bash
npm run build -w @nestplatform/common
npm run build -w @nestplatform/transactional
npm run build -w @nestplatform/transactional-typeorm
npm run build -w @nestplatform/transactional-mongoose
npm run build -w @nestplatform/transactional-pg
npm test -w @nestplatform/transactional-drizzle
```

## CI/CD

| Workflow              | Trigger                                                                           | Purpose                                                                                                                   |
| --------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Package Compatibility | Pull requests and pushes to `main` touching package sources or workspace metadata | Builds supported packages across NestJS 8–12 and TypeScript 5, 6; runs the Drizzle adapter integration test on NestJS 12. |
| NPM Release           | Manual dispatch or published GitHub Release                                       | Builds, audits, and publishes public `@nestplatform/*` packages to npm.                                                   |

### Release To NPM

Publishing is handled by the **NPM Release** GitHub Actions workflow.

Required repository secret:

```text
NPM_TOKEN=<npm automation token with publish access to @nestplatform>
```

Release options:

1. Run the workflow manually with `dry_run=true` to verify packaging.
2. Run the workflow manually with `dry_run=false` to publish unpublished package versions.
3. Publish a GitHub Release to trigger the same npm publish flow automatically.

The workflow builds the monorepo, runs a production audit, publishes only packages under `packages/*`, skips versions already available on npm, and uses npm provenance from GitHub Actions.

Release checklist:

1. Confirm package versions and changelog entries.
2. Run the NPM Release workflow with `dry_run=true`.
3. Create or publish the GitHub Release when the dry run is clean.
4. Confirm npm package pages and provenance after publish. The workflow includes `@nestplatform/transactional-drizzle`.

### TypeScript Compatibility

Published packages are validated against TypeScript 5 and TypeScript 6 in GitHub Actions. The transactional examples also run runtime checks against PostgreSQL and MongoDB service containers.

### Supported Versions

Published `@nestplatform/*` libraries declare NestJS packages as peer dependencies. Applications provide their own Nest runtime versions.

| Package                                             | NestJS           | Integration Package                                                    | TypeScript |
| --------------------------------------------------- | ---------------- | ---------------------------------------------------------------------- | ---------- |
| `@nestplatform/common`                              | 8, 9, 10, 11, 12 | n/a                                                                    | 5, 6       |
| `@nestplatform/transactional`                       | 8, 9, 10, 11, 12 | n/a                                                                    | 5, 6       |
| `@nestplatform/transactional-typeorm`               | 8, 9, 10, 11, 12 | `@nestjs/typeorm` 9, 10, 11, 12; TypeORM 0.3, 1.x (Nest TypeORM 11/12) | 5, 6       |
| `@nestplatform/transactional-mongoose`              | 8, 9, 10, 11, 12 | `@nestjs/mongoose` 9, 10, 11, 12; Mongoose 6, 7, 8, 9                  | 5, 6       |
| `@nestplatform/transactional-drizzle`               | 8, 9, 10, 11, 12 | Drizzle ORM 0.x; optional `@nestjs/drizzle` 0.0.2 on 11, 12            | 5, 6       |
| `@nestplatform/transactional-pg`                    | 8, 9, 10, 11, 12 | `pg` 8 peer                                                            | 5, 6       |
| `@nestplatform/cacheable`                           | 9, 10, 11        | `@nestjs/cache-manager` 1, 2, 3; `cache-manager` 5, 6, 7               | 5, 6       |
| `@nestplatform/distribution-lock`                   | 8, 9, 10, 11     | n/a                                                                    | 5, 6       |
| `@nestplatform/distribution-postgres-advisory-lock` | 8, 9, 10, 11     | `pg` 8 peer                                                            | 5, 6       |
| `@nestplatform/redis`                               | 8, 9, 10, 11     | `ioredis` 5 peer                                                       | 5, 6       |
| `@nestplatform/distribution-redlock`                | 8, 9, 10, 11     | `ioredis` 5 peer                                                       | 5, 6       |
| `@nestplatform/feign`                               | 8, 9, 10, 11     | n/a                                                                    | 5, 6       |

The compatibility matrix is enforced by GitHub Actions for published packages. The official `@nestjs/drizzle` package itself supports NestJS 11 and 12 and requires Node.js >= 20.19; using the adapter without that module is supported across the wider NestJS peer range. Transaction examples are pinned runnable apps and use concrete NestJS 11 dependencies.

## Production Notes

- Install peer dependencies explicitly in the application, not through transitive dependencies from this monorepo.
- Keep NestJS package versions aligned across `@nestjs/common`, `@nestjs/core`, and integration packages such as `@nestjs/typeorm`, `@nestjs/mongoose`, or `@nestjs/cache-manager`.
- Use `@nestplatform/transactional` 2.x with the matching 2.x TypeORM or Mongoose adapter packages.
- For Drizzle, register the database with `DrizzleModule.forRoot()` and provide `getDrizzleToken()` to `TransactionalModule.registerAsync()`; see the adapter documentation for default and named connections.
- Treat distributed locks as infrastructure-sensitive components: configure Redis or PostgreSQL connectivity, retry behavior, and observability according to your deployment model.
- Run the example applications against real PostgreSQL, MongoDB, or Redis services before adopting the matching integration in production.

## Example Projects

There are several example NestJS projects to demonstrate the usage of these libraries:

1. **`example/transactional-typeorm`**: Demonstrates @Transactional with TypeORM.
2. **`example/transactional-mongoose`**: Demonstrates @Transactional with Mongoose.
3. [Drizzle example](example/transactional-drizzle/README.md): Demonstrates the official `@nestjs/drizzle` integration with PostgreSQL.
4. [Raw PostgreSQL example](example/transactional-pg/README.md): Demonstrates `pg.Pool` transaction binding without an ORM.
5. **`example/cacheable`**: Demonstrates declarative caching with @Cacheable, @CachePut, and @CacheEvict.
6. **`example/feign`**: Demonstrates declarative HTTP clients.

The Drizzle and raw PostgreSQL examples follow the NestJS module/controller/service structure. Start either with `npm run start:dev` or run its HTTP and database verification with `npm run test:runtime` (see linked guides).

To run an example:

1. Build the monorepo: `npm run build`
2. Configure your environment in the example's directory if needed (e.g. `.env`)
3. Start the example: `cd example/<name> && npm run start:dev`

## License

MIT
