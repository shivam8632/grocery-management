# Appendix CRM 

A comprehensive, production-ready admin dashboard built with Next.js 16, React 19, and Shadcn UI. Features role-based authentication, multiple dashboard templates, and a rich collection of UI components.

## 🚀 Features

### Core Features
- **Authentication & Authorization**
  - NextAuth.js integration with JWT
  - Role-based access control (RBAC)
  - Protected routes with middleware
  - Session management
  - Login, Register, and Forgot Password flows


- **Application Modules**
  - Kanban Board
  - Notes App
  - Chat Application
  - Social Media Feed
  - Mail Client
  - Todo List
  - Task Management
  - Calendar
  - API Keys Management
  - POS System
  - Course Management

- **User Management**
  - Admin user management with CRUD operations
  - Role-based user filtering
  - Real-time search (Name, Email, Role)
  - User activation/deactivation
  - Self-delete prevention
  - Pagination support


## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 16.0.10
- **UI Library**: React 19.2.3
- **Styling**: Tailwind CSS 4.1.18
- **UI Components**: Shadcn UI (Radix UI primitives)
- **Icons**: Lucide React, Remix Icon
- **Forms**: React Hook Form 7.69.0
- **Validation**: Zod 3.25.76
- **Tables**: TanStack Table 8.21.3
- **Rich Text**: TipTap 3.14.0
- **Charts**: Recharts 2.15.4
- **Date Handling**: date-fns 4.1.0


### Development Tools
- **Language**: TypeScript 5.9.3
- **Linting**: ESLint 9.39.2
- **Formatting**: Prettier 3.7.4
- **Package Manager**: npm/yarn/pnpm

## 📦 Installation

### Prerequisites
- Node.js 20 or above
- npm, yarn, or pnpm

### Steps

1. **Clone the repository**
   ```bash
    git clone git@gitlab.com:parveen-acewebx/appendix-crm.git
    cd appendix-crm
    ```

2. **Install dependencies**
   ```bash
    npm install
    # or
    yarn install
    # or
    pnpm install
    ```

   If you encounter peer dependency issues, use:
   ```bash
    npm install --legacy-peer-deps
    ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   # API Configuration
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   NEXT_PUBLIC_IS_PRODUCTION=false

   # NextAuth Configuration
   NEXTAUTH_SECRET=your-secret-key-here
   NEXTAUTH_URL=http://localhost:3000
   ```

4. **Run the development server**
   ```bash
    npm run dev
    # or
    yarn dev
    # or
    pnpm dev
    ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

