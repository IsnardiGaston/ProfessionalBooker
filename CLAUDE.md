# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ProfessionalBooker is a **generic appointment booking system** with serverless architecture on AWS. Users can make reservations through:
- **Web interface**: React frontend for managing availability, professionals, and booking configurations
- **Conversational chatbot**: Amazon Lex bot integrated with WhatsApp for natural language booking interactions

Built entirely with TypeScript and Node.js for both backend and infrastructure.

**Author**: Gastón Isnardi
**License**: PROPRIETARY - All rights reserved

## Repository Structure

This is a monorepo with three main workspaces managed by pnpm:

- **FrontEnd/** - React 18 + TypeScript + Vite + Tailwind CSS web application
- **BackEnd/** - Serverless backend with Clean Architecture + DDD
  - **layers/db/** - Database layer with domain logic, use cases, and repositories
  - **lambda/** - AWS Lambda function handlers
- **INFRA/** - AWS CDK infrastructure as code

## Build & Development Commands

### Root Level
```bash
pnpm install                # Install all dependencies
pnpm build:layer           # Build database layer (BackEnd/layers/db)
pnpm build:lambda          # Build Lambda functions (BackEnd/lambda)
pnpm build                 # Build both layer and lambda
pnpm deploy                # Deploy infrastructure (runs CDK deploy)
```

### Frontend (FrontEnd/)
```bash
pnpm dev                   # Start Vite dev server
pnpm build                 # Build for production
pnpm preview               # Preview production build
pnpm lint                  # Run ESLint
```

### Backend - Database Layer (BackEnd/layers/db/)
```bash
pnpm build                 # Clean, compile TypeScript, prepare layer package
pnpm clean                 # Remove dist/layer directory
```

The build process:
1. Cleans `../../dist/layer`
2. Compiles TypeScript
3. Copies package.json to dist
4. Removes devDependencies from dist package.json
5. Installs production dependencies in dist

### Backend - Lambda (BackEnd/lambda/)
```bash
pnpm build                 # Compile TypeScript, remove dist/layers
pnpm watch                 # Watch mode for development
```

### Infrastructure (INFRA/)
```bash
pnpm build                 # Compile CDK TypeScript
pnpm test                  # Run Jest tests
pnpm cdk                   # Deploy all stacks (--all --require-approval never)

# CDK commands (requires prior pnpm build)
cdk deploy --all           # Deploy all stacks
cdk diff                   # Show infrastructure changes
cdk synth                  # Generate CloudFormation templates
cdk destroy --all          # Destroy all stacks
```

**Important**: Always run `pnpm build` in INFRA/ before running CDK commands.

## Architecture

### Backend Architecture - Clean Architecture + DDD

The backend follows Clean Architecture principles with clear separation of concerns:

**Domain Layer** (`BackEnd/layers/db/src/Core/`):
- `domain/entities.ts` - Core entities: User, Professional, Booking, Slot, MonthlyAvailability, DialogState
- `domain/value-objects.ts` - Type aliases for ISODate, ISODateTime, ISOTime, TimeRange, TZ
- `ports/repositories.ts` - Repository interfaces defining contracts
- `services/` - Domain services for availability, booking, and dialog management

**Application Layer** (`BackEnd/layers/db/src/app/`):
- `usecases/` - Use case implementations (create-professional, reserve-appointment, etc.)
- `responses/response.ts` - Standard response wrappers

**Infrastructure Layer** (`BackEnd/layers/db/src/infra/`):
- `dynamo/entities/` - ElectroDB entity schemas
- `adapters/electrodb-repos/` - Repository implementations using ElectroDB

**Lambda Handlers** (`BackEnd/lambda/src/`):
- Thin handlers that call use cases from the database layer
- Organized by domain: profesional/, availability/, slots/

### Key Domain Concepts

**Professional**: Service providers with multiple specialties/categories, configurable slot durations (15/20/30/45/60 min). Generic model that can represent any type of professional (doctors, lawyers, consultants, etc.)

**MonthlyAvailability**: Defines weekly schedules per professional with exceptions for specific dates

**Slot**: Individual time slots with status (FREE/HELD/BOOKED). Indexed by profId + date for fast queries.

**Booking**: Appointments with TTL support for temporary holds. Uses HELD → CONFIRMED flow to prevent double-bookings.

**DialogState**: Conversational state management for Amazon Lex chatbot flows, integrated with WhatsApp for customer interactions

**User**: Identified by WhatsApp ID (waId) for chatbot interactions

### DynamoDB Single-Table Design

One table (`turnos-{region}`) with three GSIs:

- **GSI1** (GSI1PK, GSI1SK): Bookings by user (waId)
- **GSI2** (GSI2PK, GSI2SK): Slots by professional + date for availability queries
- **GSI3** (GSI3PK, GSI3SK): Professionals by specialty (junction table pattern)

ElectroDB manages all access patterns through entity definitions in `infra/dynamo/entities/`.

### Infrastructure Stacks

Three CDK stacks defined in `INFRA/bin/infra.ts`:

1. **DbStack** (`stored-stack.ts`): DynamoDB table with GSIs and TTL
2. **ComputedStack** (`computed-stack.ts`): Lambda functions with layers and permissions
3. **ApiStack** (`api-stack.ts`): API Gateway REST API with Lambda integrations

Stacks are deployed in order with cross-stack references.

### Chatbot Architecture (Amazon Lex + WhatsApp)

**Amazon Lex**: Provides natural language understanding (NLU) for booking conversations
- Intent recognition for booking, canceling, and querying appointments
- Slot filling for capturing required booking information (date, time, professional, specialty)
- DialogState entity tracks conversation context across messages

**WhatsApp Integration**: Messaging channel for customer interactions
- Users identified by WhatsApp ID (waId)
- Bi-directional messaging through AWS services
- Conversational flows managed through DialogState and Amazon Lex intents

## Important Patterns

### Use Case Pattern
All business logic lives in use cases (`BackEnd/layers/db/src/app/usecases/`). Lambda handlers are thin wrappers that:
1. Parse input
2. Call use case
3. Return formatted response

### Repository Pattern
Domain code depends only on repository interfaces (`Core/ports/repositories.ts`). ElectroDB implementations are in `infra/adapters/electrodb-repos/`.

### Multi-Specialty Support
Professionals can have multiple specialties. The system maintains a junction table pattern using GSI3 for efficient specialty-based queries.

### Slot Generation
Slots are pre-generated from MonthlyAvailability using the `generate-slots` use case, which creates individual time slots based on weekly schedules and exceptions.

## Testing

Currently minimal test infrastructure exists. When adding tests:
- INFRA uses Jest (`pnpm test` in INFRA/)
- Follow existing patterns in other workspaces

## Environment Variables

Lambda functions receive:
- `TABLE_NAME` - DynamoDB table name
- `GSI1_NAME`, `GSI2_NAME`, `GSI3_NAME` - Index names
- `LOG_LEVEL` - Set to "debug" by default

Set in `computed-stack.ts` and passed via Lambda environment.

## Dependencies

Key dependencies:
- **electrodb** (^3.4.5) - DynamoDB data modeling with single-table design
- **@aws-lambda-powertools** - Logging, metrics, tracing for Lambda functions
- **aws-cdk-lib** (2.205.0) - Infrastructure as code definition
- **react** (^18.3.1) + **vite** (^5.4.1) - Frontend framework and build tool
- **tailwindcss** (^3.4.13) - Utility-first CSS framework
- **Amazon Lex** (AWS managed service) - Conversational AI for chatbot
- **WhatsApp Business API** - Messaging integration (planned/in-progress)

## Common Workflows

### Adding a New Use Case
1. Define domain logic in `BackEnd/layers/db/src/app/usecases/[name].ts`
2. Create Lambda handler in `BackEnd/lambda/src/[domain]/[name].ts`
3. Register Lambda in `INFRA/lib/lambdas/index.ts`
4. Build layer and lambda: `pnpm build` (from root)
5. Deploy: `cd INFRA && pnpm build && pnpm cdk`

### Adding a New Entity
1. Define domain entity in `BackEnd/layers/db/src/Core/domain/entities.ts`
2. Create ElectroDB schema in `BackEnd/layers/db/src/infra/dynamo/entities/[name].entities.ts`
3. Add repository interface to `BackEnd/layers/db/src/Core/ports/repositories.ts`
4. Implement repository in `BackEnd/layers/db/src/infra/adapters/electrodb-repos/[name].repo.ts`
5. Update CDK if new GSI needed in `INFRA/lib/stored-stack.ts`

### Modifying Infrastructure
1. Update stack definitions in `INFRA/lib/`
2. Build: `cd INFRA && pnpm build`
3. Check changes: `cdk diff`
4. Deploy: `pnpm cdk` or `cdk deploy --all`

## Node.js and Package Manager

- **Node.js**: Version 18+
- **Package Manager**: pnpm (workspaces enabled)
- All commands should use `pnpm`, not `npm`
