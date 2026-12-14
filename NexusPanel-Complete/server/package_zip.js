import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const downloadsDir = 'C:\\Users\\ryanr\\Downloads';

console.log('Packaging updated files and full project zip...');

// 1. Pack updated files zip
const updatedZip = path.join(downloadsDir, 'NexusPanel-Updated-Files.zip');
if (fs.existsSync(updatedZip)) fs.unlinkSync(updatedZip);

const updatedFiles = [
  'client/src/App.jsx',
  'client/src/App.css',
  'server/src/index.js',
  'start.bat',
  'start-server.bat',
  'start-client.bat',
  'README-HOW-TO-RUN.txt'
];

const tempDir = path.join(__dirname, 'temp_updated');
if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
fs.mkdirSync(tempDir, { recursive: true });

for (const file of updatedFiles) {
  const src = path.join(rootDir, file);
  const dest = path.join(tempDir, file);
  if (fs.existsSync(src)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

try {
  execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${tempDir}\\*' -DestinationPath '${updatedZip}' -Force"`, { stdio: 'inherit' });
  console.log('Created:', updatedZip);
} catch (e) {
  console.error('Failed to create updated zip:', e.message);
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

// 2. Pack full project zip (excluding node_modules, .git, and dist)
const fullZip = path.join(downloadsDir, 'NexusPanel-Team-Full-Project.zip');
if (fs.existsSync(fullZip)) fs.unlinkSync(fullZip);

const fullTempDir = path.join(__dirname, 'temp_full');
if (fs.existsSync(fullTempDir)) fs.rmSync(fullTempDir, { recursive: true, force: true });
fs.mkdirSync(fullTempDir, { recursive: true });

// Copy all project files except node_modules and .git
function copyClean(source, target) {
  const items = fs.readdirSync(source);
  for (const item of items) {
    if (item === 'node_modules' || item === '.git' || item === 'temp_full' || item === 'temp_updated') continue;
    const srcPath = path.join(source, item);
    const tgtPath = path.join(target, item);
    const stat = fs.statSync(srcPath);
    if (stat.isDirectory()) {
      fs.mkdirSync(tgtPath, { recursive: true });
      copyClean(srcPath, tgtPath);
    } else {
      fs.copyFileSync(srcPath, tgtPath);
    }
  }
}

console.log('Staging clean project tree...');
copyClean(rootDir, fullTempDir);

try {
  execSync(`powershell -NoProfile -Command "Compress-Archive -Path '${fullTempDir}\\*' -DestinationPath '${fullZip}' -Force"`, { stdio: 'inherit' });
  console.log('Created:', fullZip);
} catch (e) {
  console.error('Failed to create full project zip:', e.message);
} finally {
  fs.rmSync(fullTempDir, { recursive: true, force: true });
}

console.log('Zip packaging completed successfully!');
