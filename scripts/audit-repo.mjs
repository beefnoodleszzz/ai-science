import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const auditDir = path.resolve(process.cwd(), 'audit');
if (!fs.existsSync(auditDir)) {
  fs.mkdirSync(auditDir, { recursive: true });
}

const summaryPath = path.join(auditDir, 'summary.txt');
fs.writeFileSync(summaryPath, '== baseline audit ==\n\n');

// 1. Directory tree
fs.appendFileSync(summaryPath, '== tree ==\n');
try {
  const tree = execSync('find . -maxdepth 4 -not -path "*/.*" -not -path "*/node_modules/*"', { encoding: 'utf8' });
  fs.appendFileSync(summaryPath, tree + '\n');
} catch (err) {
  fs.appendFileSync(summaryPath, `Failed to run find: ${err.message}\n\n`);
}

// 2. package.json information
fs.appendFileSync(summaryPath, '== package.json ==\n');
try {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const pkgInfo = {
    name: pkg.name,
    version: pkg.version,
    packageManager: pkg.packageManager,
    workspaces: pkg.workspaces,
    scripts: pkg.scripts,
    dependencies: pkg.dependencies,
    devDependencies: pkg.devDependencies,
  };
  fs.appendFileSync(summaryPath, JSON.stringify(pkgInfo, null, 2) + '\n\n');
} catch (err) {
  fs.appendFileSync(summaryPath, `Failed to read package.json: ${err.message}\n\n`);
}

// 3. Suspicious patterns grep
fs.appendFileSync(summaryPath, '== suspicious patterns ==\n');
try {
  const pattern = "nodeIntegration\\s*:\\s*true|contextIsolation\\s*:\\s*false|sandbox\\s*:\\s*false|ipcRenderer\\.sendSync|shell\\.openExternal|eval\\(|new Function\\(|execSync\\(|spawnSync\\(|readFileSync\\(|writeFileSync\\(|API_KEY|sk-[A-Za-z0-9]|Bearer\\s+[A-Za-z0-9._-]+";
  const grepResult = execSync(`git grep -nE "${pattern}" || true`, { encoding: 'utf8' });
  fs.appendFileSync(summaryPath, grepResult + '\n');
} catch (err) {
  fs.appendFileSync(summaryPath, `Failed to grep patterns: ${err.message}\n\n`);
}

// 4. Workflow files
fs.appendFileSync(summaryPath, '== workflow files ==\n');
try {
  const workflows = execSync('find .github/workflows -maxdepth 1 -type f 2>/dev/null || true', { encoding: 'utf8' });
  fs.appendFileSync(summaryPath, workflows + '\n');
} catch (err) {
  fs.appendFileSync(summaryPath, `Failed to find workflows: ${err.message}\n\n`);
}

// 5. Env files
fs.appendFileSync(summaryPath, '== env files ==\n');
try {
  const envFiles = execSync('find . -maxdepth 3 -type f | grep -E "\\.env(\\.example|\\.sample)?$" || true', { encoding: 'utf8' });
  fs.appendFileSync(summaryPath, envFiles + '\n');
} catch (err) {
  fs.appendFileSync(summaryPath, `Failed to find env files: ${err.message}\n\n`);
}

console.log('Baseline audit summary created at audit/summary.txt');
