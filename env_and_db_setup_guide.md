# Environment and Database Setup Guide

This guide details the differences between your current environment and the required settings, along with instructions to set up your PostgreSQL database.

## 🔍 .env Comparison (apps/api/.env)

| Key | Current Value | New Value (Updated) | Rationale |
| :--- | :--- | :--- | :--- |
| `CASDOOR_ENDPOINT` | `http://localhost:8000` | `http://192.168.0.102:8000` | Targeted network endpoint. |
| `CASDOOR_ALLOWED_ISSUERS` | (Missing) | `http://localhost:8000,http://192.168.0.102:8000` | Security: Explicitly trust these JWT issuers. |
| `CASDOOR_ALLOWED_CLIENT_IDS` | (Missing) | `api-app-client-id,mobile-app-client-id,web-app-client-id` | Whitelist for multi-client support. |
| `DATABASE_PORT` | `5433` | `5432` | Standard PostgreSQL port. |
| `DATABASE_USER` | `casdoor` | `postgres` | Standard administrative user. |
| `DATABASE_PASSWORD` | `casdoor` | `pass` | Updated credential. |
| `DATABASE_NAME` | `casdoor` | `citadel_nexgen` | Specific database for this project. |
| `DB_URI` | (Missing) | `postgresql://postgres:pass@localhost:5432/citadel_nexgen` | Direct connection string for TypeORM. |

---

## 🛠 Database Setup Instructions

### Option 1: Using the Existing Infra Structure (Recommended)
The project already has an `infra` directory designed for this. You should use the resources in `c:\OITS\INFINET\Coderepo\OITS_POC\infra\postgres`.

> [!NOTE]
> **Project Root** refers to: `c:\OITS\INFINET\Coderepo\OITS_POC`.

**Run command from Project Root:**
```powershell
docker-compose -f infra/postgres/docker-compose.yml up -d
```
*(If a compose file doesn't exist there, you can create one or use the `infra/start-services.sh` script).*

### Option 2: Manual Setup (pgAdmin)
1. Open pgAdmin and connect to your Server.
2. Right-click **Databases** > **Create** > **Database...**.
3. Name it `citadel_nexgen`.
4. Ensure the owner is `postgres`.
5. Under **Login/Group Roles**, ensure the user `postgres` has the password `pass`.

---

## 🔗 GraphQL Services Sync
The database values and environment settings listed above are used by the following components:

- **apps/api**: Connects to Postgres via TypeORM to store and retrieve Security Points, Roles, and Menu Items.
- **packages/core**: Contains the `@repo/core` domain logic and schemas that validate the data coming from the database.
- **apps/web**: Uses the API's GraphQL endpoint to fetch dynamic menus. The `FRONTEND_URL` in `.env` must match your web app's URL for CORS.
- **apps/mobile**: Similarly consumes the GraphQL services from the API.

---

## 🏗 Understanding DDL & DML in this Project

### 1. DDL (Data Definition Language)
**How Schema is Created:**
In this NestJS backend, we use **TypeORM** with a feature called `synchronize`.
- **Location**: `apps/api/src/config/database.config.ts`
- **Mechanism**: In `development` mode, TypeORM compares your `@Entity()` classes (like `User`, `MenuItem`, `Permission`) with the database tables every time the server starts.
- **Auto-Update**: If you add a field to a TypeScript entity, TypeORM automatically runs the `ALTER TABLE` commands to update the Postgres schema. You don't need to write manual SQL scripts for schema changes during development.

### 2. DML (Data Manipulation Language)
**How Data is Handled:**
Data operations (Insert, Update, Delete) are managed via **Repositories**.
- **Location**: Services like `apps/api/src/menu/services/menu.service.ts`.
- **Mechanism**: We inject repositories (e.g., `@InjectRepository(MenuItem)`) into our services.
- **GraphQL Integration**:
    1. A **Query/Mutation** is called in a Resolver.
    2. The Resolver calls a **Service**.
    3. The Service uses the **Repository** (e.g., `this.menuItemRepository.save(data)`) to generate and execute the SQL `INSERT`/`UPDATE` commands.
- **DML Example**: When you run the `createMenuItem` mutation, the backend uses DML to insert a new row into the Postgres table.

---

## 🔄 User & Menu Synchronization (Double Sync)

To ensure that your custom logic doesn't break Casdoor authentication, we use a **Gateway Architecture**:

### 1. User Management
- When you create a user in the **Custom API**:
    1. The API creates a record in `citadel_nexgen` (storing custom profile data).
    2. The API triggers a call to **Casdoor's API** to create the user in the `casdoor` database.
    3. This ensures the user can still log in via Casdoor while your system maintains its own metadata.

### 2. Menu & Permissions
- **Menu Items** exist in `citadel_nexgen`.
- **Permissions** (Security Points) exist in **Casdoor**.
- **Sync Flow**:
    - Creating a Menu Item in the API is linked to a `SecurityPoint`.
    - The API ensures that this `SecurityPoint` is registered as a Permission in Casdoor.
    - This allows Casdoor to handle the "Can user 'X' access menu 'Y'?" check during token generation/validation.

# GraphQL & TanStack Query Integration Guide (Detailed)

## 🔍 Initial Integration Guidelines

This guide provides the exact code-level changes required for the GraphQL integration, separated by developer role.

---

## 🛠 Backend Developer (NestJS API)

The backend needs to expose user permissions via GraphQL so the frontend can dynamically build the menu.

### 1. Update Types
**File**: `apps/api/src/auth/types/auth.graphql.ts`

```typescript
// Add permissions to UserGraphQL
@ObjectType()
export class UserGraphQL {
  // ... existing fields (id, email, fullName, etc.)

  @Field(() => [String], { defaultValue: [] })
  permissions: string[];
}
```

### 2. Update Resolver Logic
**File**: `apps/api/src/auth/resolvers/auth.resolver.ts`

```typescript
// Update the 'me' query and 'verifyToken' mutation to populate permissions
@UseGuards(CasdoorAuthGuard)
@Query(() => MeResponse)
me(@CurrentUser() user: any) {
  // Extract permissions from roles
  const permissions = user.roles?.flatMap(role => 
    role.permissions?.map(p => p.name) || []
  ) || [];

  const userGraphQL: UserGraphQL = {
    // ... map existing fields
    permissions,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };

  return { user: userGraphQL };
}
```

---

## 💻 Frontend Developer (React WebApp)

The frontend developer needs to set up the automation and consume the typed hooks.

### 1. Codegen Configuration
**File**: `apps/web/codegen.ts` [NEW]

```typescript
import { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "../api/schema.gql", // Point to backend schema
  documents: ["src/api/**/*.graphql"], // Where your query files live
  generates: {
    "./src/api/generated/": {
      preset: "client",
      plugins: [],
    },
    "./src/api/generated/hooks.ts": {
      plugins: [
        "typescript",
        "typescript-operations",
        "typescript-react-query"
      ],
      config: {
        fetcher: "../api-client#fetcher", // Import our custom fetcher
        exposeQueryKeys: true,
        exposeFetcher: true,
      },
    },
  },
};
export default config;
```

### 2. Define Queries
**File**: `apps/web/src/api/queries.graphql` [NEW]

```graphql
query Me {
  me {
    user {
      id
      email
      fullName
      role
      status
      permissions
    }
  }
}
```

### 3. Custom Fetcher for Codegen
**File**: `apps/web/src/lib/api-client.ts`

```typescript
import { GraphQLClient } from 'graphql-request';
import AppConfig from '../config/app.config';
import { getCasdoorToken } from './casdoor';

const client = new GraphQLClient(AppConfig.apiUrl);

// This function signature is required by codegen
export const fetcher = <TData, TVariables>(query: string, variables?: TVariables) => {
  return async (): Promise<TData> => {
    const token = getCasdoorToken();
    if (token) {
      client.setHeader('authorization', `Bearer ${token}`);
    }
    return await client.request<TData>(query, variables);
  };
};
```

### 4. Consuming the Dynamic Menu
**File**: `apps/web/src/hooks/use-navigation-menu.ts`

```typescript
import { useMeQuery } from "../api/generated/hooks";
import { STRIP_MENU_CONFIG } from "@repo/core";

export function useNavigationMenu() {
    const { data, isLoading, error } = useMeQuery();
    
    // The menu items are still defined in core, 
    // but the permissions check now uses the API response
    const permissions = data?.me.user.permissions || [];

    return { 
        menuItems: STRIP_MENU_CONFIG, 
        permissions,
        isLoading, 
        error 
    };
}
```

---

## 🚀 Branch: SP-01-Authorization (Enhancements)

The `SP-01-Authorization` branch already contains a specialized **Menu system**. Instead of custom logic, the frontend should leverage the existing `getMenuItems` query.

### 1. Updated Backend Note (SP-01-Authorization)
Developers on this branch should check the `apps/api/src/menu` directory. Most of the work for **NEX-69** is already implemented. If you need to add a new menu item, do it through the `createMenuItem` mutation rather than hardcoding it in the frontend.

### 2. Frontend: Consolidated Menu Query
**File**: `apps/web/src/api/menu.graphql` [NEW]

```graphql
query GetMenuItems {
  getMenuItems {
    menuItems {
      id
      titleKey
      route
      icon
      priority
      permissionIds
    }
  }
}
```

### 3. Frontend: Enhanced Hook usage
**File**: `apps/web/src/hooks/use-navigation-menu.ts`

```typescript
import { useGetMenuItemsQuery } from "../api/generated/hooks";

export function useNavigationMenu() {
    // Calling the specialized menu query from the backend
    const { data, isLoading, error } = useGetMenuItemsQuery();
    
    // Map the backend's titleKey and route to the frontend's label and path
    const menuItems = (data?.getMenuItems.menuItems || []).map(item => ({
        id: item.id,
        label: item.titleKey,
        path: item.route,
        icon: item.icon
    }));

    return { 
        menuItems,
        isLoading, 
        error 
    };
}
```

---

## 🔄 Workflow Summary

1.  **Backend Developer** updates the NestJS entities/resolvers.
2.  **Backend Developer** runs the API (which updates `schema.gql`).
3.  **Frontend Developer** runs `pnpm gql` to generate types and hooks.
4.  **Frontend Developer** uses the generated hooks in React components.
