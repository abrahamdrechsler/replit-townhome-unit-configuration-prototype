#!/usr/bin/env node
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('Building for static deployment...');

// Step 1: Build frontend
console.log('Building frontend...');
execSync('vite build', { stdio: 'inherit' });

// Step 2: Prepare for static deployment by moving files
console.log('Preparing files for static deployment...');
const publicDir = path.join('dist', 'public');
const distDir = 'dist';

if (fs.existsSync(publicDir)) {
  // Copy all files from dist/public to dist root
  const files = fs.readdirSync(publicDir);
  
  files.forEach(file => {
    const sourcePath = path.join(publicDir, file);
    const targetPath = path.join(distDir, file);
    
    if (fs.statSync(sourcePath).isDirectory()) {
      // Copy directory recursively
      fs.cpSync(sourcePath, targetPath, { recursive: true });
    } else {
      // Copy file
      fs.copyFileSync(sourcePath, targetPath);
    }
  });
  
  // Remove the public directory to clean up
  fs.rmSync(publicDir, { recursive: true, force: true });
  console.log('Static deployment build complete!');
  console.log('Files are ready in the dist directory');
} else {
  console.error('Error: dist/public directory not found');
  process.exit(1);
}

console.log('Build successful - ready for static deployment');