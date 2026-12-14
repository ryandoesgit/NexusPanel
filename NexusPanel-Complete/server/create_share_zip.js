import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const zipName = process.argv[2] || 'NexusPanel-Complete-3Round-System.zip';
const downloadsDir = 'C:\\Users\\rajan\\Downloads';
const downloadZipPath = path.join(downloadsDir, zipName);
const localZipPath = path.join(rootDir, zipName);

console.log('====================================================');
console.log('PACKAGING CLEAN PROJECT ZIP FOR SHARING');
console.log(`Zip Name: ${zipName}`);
console.log('====================================================\n');

const stagingDir = path.join(downloadsDir, 'nexuspanel_staging_temp');
if (fs.existsSync(stagingDir)) {
  fs.rmSync(stagingDir, { recursive: true, force: true });
}
fs.mkdirSync(stagingDir, { recursive: true });

// Copy all clean project files excluding heavy / temporary folders
function copyClean(src, dest) {
  const items = fs.readdirSync(src);
  for (const item of items) {
    if (
      item === 'node_modules' ||
      item === '.git' ||
      item === '.system_generated' ||
      item === 'nexuspanel_staging_temp' ||
      item === 'dist' ||
      item.endsWith('.zip') ||
      item.endsWith('.tmp')
    ) {
      continue;
    }

    const srcPath = path.join(src, item);
    const destPath = path.join(dest, item);
    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyClean(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log('1. Staging clean project files...');
copyClean(rootDir, stagingDir);

console.log('2. Compressing archive with PowerShell...');
if (fs.existsSync(downloadZipPath)) fs.unlinkSync(downloadZipPath);

try {
  execSync(
    `powershell -NoProfile -Command "Compress-Archive -Path '${stagingDir}\\*' -DestinationPath '${downloadZipPath}' -Force"`,
    { stdio: 'inherit' }
  );

  const stats = fs.statSync(downloadZipPath);
  const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`\nSuccessfully created: ${downloadZipPath} (${sizeMb} MB)`);

  // Also make a copy right in project root for easy access
  fs.copyFileSync(downloadZipPath, localZipPath);
  console.log(`Created root copy: ${localZipPath}`);

} catch (err) {
  console.error('Error during compression:', err.message);
  process.exit(1);
} finally {
  console.log('3. Cleaning temporary staging folder...');
  if (fs.existsSync(stagingDir)) {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

console.log('\n====================================================');
console.log('ZIP PACKAGING COMPLETE AND READY TO SHARE!');
console.log('====================================================');
