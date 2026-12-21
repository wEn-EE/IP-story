/**
 * Anti-Frankenstein Architecture Boundary Checker (§15)
 * Verifies:
 *  1. packages/contracts has zero internal workspace dependencies (pure schemas)
 *  2. packages/core depends ONLY on packages/contracts (zero UI/adapter leaks)
 *  3. packages/capsules/* never cross-import sibling capsules
 *  4. Single UI base library (@douyinfe/semi-ui) — no conflicting UI kit (antd/mui/chakra)
 *  5. Dark stage never uses pure #000000 in design tokens
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const errors = [];

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

// 1. Check contracts purity
const contractsPkgPath = path.join(ROOT, 'packages/contracts/package.json');
if (fs.existsSync(contractsPkgPath)) {
  const pkg = readJson(contractsPkgPath);
  const internalDeps = Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies }).filter((d) =>
    d.startsWith('@ip-hua/'),
  );
  if (internalDeps.length > 0) {
    errors.push(`packages/contracts must not depend on internal packages: ${internalDeps.join(', ')}`);
  }
}

// 2. Check core purity (only @ip-hua/contracts allowed internally)
const corePkgPath = path.join(ROOT, 'packages/core/package.json');
if (fs.existsSync(corePkgPath)) {
  const pkg = readJson(corePkgPath);
  const forbidden = Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies }).filter(
    (d) => d.startsWith('@ip-hua/') && d !== '@ip-hua/contracts',
  );
  if (forbidden.length > 0) {
    errors.push(`packages/core may only depend on @ip-hua/contracts, found: ${forbidden.join(', ')}`);
  }
}

// 3. Check no conflicting UI kits anywhere
const FORBIDDEN_UI_KITS = ['antd', '@mui/material', '@chakra-ui/react', 'element-plus'];
for (const sub of ['apps', 'packages']) {
  const dir = path.join(ROOT, sub);
  if (!fs.existsSync(dir)) continue;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const pkgPath = path.join(dir, entry.name, 'package.json');
    if (!fs.existsSync(pkgPath)) continue;
    const pkg = readJson(pkgPath);
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    for (const bad of FORBIDDEN_UI_KITS) {
      if (deps.includes(bad)) {
        errors.push(`Conflicting UI kit "${bad}" found in ${sub}/${entry.name} (Semi Design is the single base).`);
      }
    }
  }
}

// 4. Check capsules isolation (if packages/capsules exists)
const capsulesDir = path.join(ROOT, 'packages/capsules');
if (fs.existsSync(capsulesDir)) {
  for (const entry of fs.readdirSync(capsulesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const srcDir = path.join(capsulesDir, entry.name, 'src');
    if (!fs.existsSync(srcDir)) continue;
    const walk = (d) => {
      for (const f of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, f.name);
        if (f.isDirectory()) walk(full);
        else if (/\.(ts|tsx|js|jsx)$/.test(f.name)) {
          const text = fs.readFileSync(full, 'utf8');
          const matches = text.matchAll(/from\s+['"](@ip-hua\/capsule-[^'"]+)['"]/g);
          for (const m of matches) {
            if (m[1] !== `@ip-hua/capsule-${entry.name}`) {
              errors.push(`Cross-capsule import forbidden in ${full}: ${m[1]}`);
            }
          }
        }
      }
    };
    walk(srcDir);
  }
}

// 5. Check design tokens never use pure #000000 for dark stage
const tokensFile = path.join(ROOT, 'packages/design-tokens/src/tokens.ts');
if (fs.existsSync(tokensFile)) {
  const content = fs.readFileSync(tokensFile, 'utf8');
  if (/stageBg\s*:\s*['"]#000000['"]/i.test(content)) {
    errors.push('packages/design-tokens must not use pure #000000 for dark stage (§8).');
  }
}

if (errors.length > 0) {
  console.error('[check-boundaries] FAILED:\n  - ' + errors.join('\n  - '));
  process.exit(1);
}
console.log('[check-boundaries] PASS — All tree/seam/anti-Frankenstein boundaries verified.');
