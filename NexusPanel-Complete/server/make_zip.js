import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const src = 'c:/Users/ryanr/Downloads/NexusPanel-Team';
const staging = 'c:/Users/ryanr/Downloads/NexusPanel-Team-Staging';
const zipOutput = 'c:/Users/ryanr/Downloads/NexusPanel-Team.zip';

console.log('Cleaning old staging folder...');
if (fs.existsSync(staging)) fs.rmSync(staging, { recursive: true, force: true });

console.log('Copying project files (excluding node_modules, .git, scratch)...');
fs.cpSync(src, staging, {
  recursive: true,
  filter: (source) => {
    const rel = path.relative(src, source);
    if (!rel) return true;
    const parts = rel.split(path.sep);
    if (parts.includes('node_modules') || parts.includes('.git') || parts.includes('.system_generated') || parts.includes('scratch') || parts.includes('dist')) {
      return false;
    }
    return true;
  }
});

console.log('Compressing to zip...');
if (fs.existsSync(zipOutput)) fs.rmSync(zipOutput, { force: true });
execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${staging}\\*' -DestinationPath '${zipOutput}' -Force"`);

console.log('Cleaning staging...');
fs.rmSync(staging, { recursive: true, force: true });

const stat = fs.statSync(zipOutput);
console.log(`Successfully created updated zip: ${zipOutput} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
