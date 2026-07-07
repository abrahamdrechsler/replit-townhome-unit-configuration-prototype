# Unit Configurator

## Overview

This is a visual unit configurator application built with React, Express, and PostgreSQL. It allows users to create modular unit types (like townhomes) and assemble them into linear building configurations on a 2D canvas. The application provides a grid-based alignment system for spatial accuracy and includes preset management for saving and reusing configurations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Build Tool**: Vite for development and production builds
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: Zustand for global state management
- **Data Fetching**: TanStack Query (React Query) for server state
- **Routing**: Wouter for lightweight client-side routing

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Neon Database serverless
- **ORM**: Drizzle ORM for database operations
- **Session Management**: Express sessions with PostgreSQL store

### Database Schema
The application uses three main tables:
- `users` - User authentication and management
- `units` - Unit definitions with properties (name, color, dimensions, door position)
- `presets` - Saved configuration states

## Key Components

### Canvas System
- Interactive 2D canvas for visual unit arrangement
- Grid-based alignment system (measurements in feet)
- Real-time visual feedback with color-coded units
- Ghost unit visualization for unassigned or deleted units

### Unit Management
- Create, edit, and delete unit types
- Properties: name, color, width, length, door position
- Validation for whole number dimensions only
- Confirmation dialogs for destructive actions

### Configuration System
- Linear arrangement of 1-10 unit slots
- Unit assignment with dropdown selection
- Auto-fill with ghost units for empty slots
- Real-time canvas updates

### Preset System
- Save and load configuration presets
- Named preset management
- Overwrite protection with confirmation dialogs

### Data Management
- Export entire app data (units and presets) to JSON file
- Import app data from JSON file
- Portable data format for backup and sharing
- Validation on import with error handling

## Data Flow

1. **Initial Load**: Application fetches units and presets from API
2. **Unit Creation**: Form validation → API call → Database update → UI refresh
3. **Configuration**: User assigns units → State update → Canvas re-render
4. **Preset Save**: Current configuration → API call → Database storage
5. **Preset Load**: Database retrieval → State update → Canvas refresh

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless** - Neon Database connection
- **drizzle-orm** - Database ORM and query builder
- **express** - Web server framework
- **@tanstack/react-query** - Server state management
- **zustand** - Client state management
- **wouter** - Lightweight routing

### UI Dependencies
- **@radix-ui/react-*** - Accessible component primitives
- **tailwindcss** - Utility-first CSS framework
- **lucide-react** - Icon library
- **class-variance-authority** - Component styling variants

## Deployment Strategy

### Development
- Vite dev server for hot module replacement
- TypeScript compilation with strict mode
- ESBuild for server bundling
- Environment variables for database connection

### Production
- Vite build for optimized client bundle
- ESBuild for server bundling with external packages
- Static deployment support with proper file structure
- PostgreSQL database with connection pooling

### Build Process
#### Static Deployment (Recommended)
1. Run: `node build.js`
2. Files built to `dist/` directory with `index.html` in root
3. Ready for static deployment services

#### Full-Stack Deployment
1. Client build: `vite build` → `dist/public`
2. Server build: `esbuild` → `dist/index.js`
3. Database migrations: `drizzle-kit push`
4. Production start: `node dist/index.js`

The application follows a traditional full-stack architecture with clear separation between client and server concerns, utilizing modern tooling for development efficiency and production performance.