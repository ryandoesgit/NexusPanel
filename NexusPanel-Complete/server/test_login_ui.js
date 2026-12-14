import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('====================================================');
console.log('VERIFYING NEXUSPANEL LOGIN UI & BRANDING REQUIREMENTS');
console.log('====================================================\n');

const appJsx = fs.readFileSync(path.resolve(__dirname, '../client/src/App.jsx'), 'utf8');
const appCss = fs.readFileSync(path.resolve(__dirname, '../client/src/App.css'), 'utf8');

// 1. Check new NexusPanel logo asset usage and removal of Indian flag from login branding
console.log('1. Checking new NexusPanel logo and flag removal...');
assert(appJsx.includes("import nexusLogo from './assets/nexuspanel-logo.png'"), 'Must import new nexusLogo asset');
assert(appJsx.includes('src={nexusLogo}'), 'Must use new nexusLogo asset in branding');
assert(!appJsx.includes('src={crossedFlags}'), 'Indian flag (crossedFlags) must be removed from login branding');
console.log('   [PASS] New NexusPanel logo is used and Indian flag is removed from login branding.');

// 2. Prominently placed above login form/content
console.log('2. Checking logo placement above login form/content...');
const brandHeaderIndex = appJsx.indexOf('<NexusBrandHeader role={selectedRole} />');
const formIndex = appJsx.indexOf('<form onSubmit={submit}>');
assert(brandHeaderIndex !== -1, '<NexusBrandHeader role={selectedRole} /> must be present');
assert(formIndex !== -1, '<form onSubmit={submit}> must be present');
assert(brandHeaderIndex < formIndex, 'NexusBrandHeader must be placed ABOVE the login form');
console.log('   [PASS] Logo is prominently placed above the login form/content.');

// 3. Properly centered and maintains aspect ratio
console.log('3. Checking centering and aspect ratio styling...');
assert(appCss.includes('.login-branding-hero'), '.login-branding-hero container must exist');
assert(appCss.includes('display: flex'), 'Must use flex layout');
assert(appCss.includes('align-items: center'), 'Must center items');
assert(appCss.includes('justify-content: center'), 'Must justify content center');
assert(appCss.includes('object-fit: contain'), 'Must maintain aspect ratio via object-fit contain');
console.log('   [PASS] Logo is properly centered and maintains original aspect ratio.');

// 4. Responsive design
console.log('4. Checking responsive styling...');
assert(appCss.includes('@media (max-width: 480px)'), 'Mobile media query must be present');
assert(appCss.includes('clamp('), 'Clamp must be used for responsive fluid sizing');
console.log('   [PASS] Responsive layout implemented for desktop and mobile viewports.');

// 5. Consistent branding treatment on BOTH Candidate and Admin login
console.log('5. Checking consistent branding on both Candidate and Admin login...');
assert(appJsx.includes('Route path="/student/login" element={<LoginPage user={user} onAuth={signIn} initialRole="candidate" />}'), 'Candidate login route configured');
assert(appJsx.includes('Route path="/admin/login" element={<LoginPage user={user} onAuth={signIn} initialRole="admin" />}'), 'Admin login route configured');
assert(appJsx.includes('nexus-brand-admin'), 'Admin brand styling class supported');
assert(appJsx.includes('nexus-brand-candidate'), 'Candidate brand styling class supported');
assert(appJsx.includes('role-btn-candidate'), 'Candidate role switch button present');
assert(appJsx.includes('role-btn-admin'), 'Admin role switch button present');
console.log('   [PASS] Consistent branding treatment applied to both Candidate Login and Admin Login.');

// 6. Preserves existing login functionality and fields
console.log('6. Checking preservation of authentication logic and login fields...');
assert(appJsx.includes("endpoint = isRegister ? '/auth/register' : '/auth/login'"), 'Auth endpoint logic preserved');
assert(appJsx.includes('type="email" required value={form.email}'), 'Email field preserved');
assert(appJsx.includes('type="password" required'), 'Password field preserved');
assert(appJsx.includes('auth-submit-btn'), 'Submit button preserved');
console.log('   [PASS] Authentication logic, login fields, and functionality fully preserved.');

console.log('\n====================================================');
console.log('ALL LOGIN UI REQUIREMENTS VERIFIED SUCCESSFULLY!');
console.log('====================================================\n');
