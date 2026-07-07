# Unit Configurator

A precision-engineered Unit Configurator that provides architects and designers with a powerful 2D grid-based canvas for modular unit assembly.

## Development

```bash
npm run dev
```

## Static Deployment Build

For static deployment (like Replit Static deployments), use the custom build script:

```bash
node build.js
```

This script:
1. Builds the frontend using Vite
2. Moves all files from `dist/public/` to `dist/` root
3. Ensures `index.html` is in the correct location for static deployment

The built files in the `dist/` directory are ready for static deployment.

## Features

- Visual unit configurator with 2D canvas
- Grid-based alignment system
- Unit creation and management
- Preset system for saving configurations
- Import/export functionality
- Responsive design

## Technology Stack

- React + TypeScript
- Vite build system
- Tailwind CSS + shadcn/ui
- Zustand for state management
- TanStack Query for data fetching
- Express.js backend (for development)