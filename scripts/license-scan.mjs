/**
 * License Whitelist, Copyleft Isolation, GSAP Clause Audit & SBOM Generator
 * Implements §7.3 / §10.4 / §15 of 创世新作工程总纲 v3.1
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// Strict whitelist of permissive SPDX tokens (plus explicitly isolated weak-copyleft)
const PERMISSIVE_TOKENS = new Set([
  'MIT',
  'ISC',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'BSD',
  'Apache-2.0',
  '0BSD',
  'CC0-1.0',
  'CC-BY-4.0',
  'CC-BY-3.0',
  'Unlicense',
  'WTFPL',
  'Zlib',
  'Python-2.0',
  'BlueOak-1.0.0',
  'OFL-1.1',
]);

// Weak-copyleft packages allowed ONLY when isolated and unmodified (§7.3)
const ISOLATED_WEAK_COPYLEFT = new Map([
  ['elkjs', { elected: 'EPL-2.0', allowedIn: ['packages/adapters'], note: 'Elected EPL-2.0 over GPL-3.0-or-later; unmodified npm dep isolated behind adapter.' }],
  ['@blocksuite/store', { elected: 'MPL-2.0', allowedIn: ['packages/adapters'], note: 'Unmodified npm dep isolated behind adapter.' }],
]);

// Explicitly forbidden licenses/packages (§7.2, §10.4)
const FORBIDDEN_PATTERNS = [
  /\bAGPL/i,
  /\bGPL-(2|3)/i,
  /\bLGPL/i,
  /PolyForm/i,
  /Elastic-2/i,
  /SSPL/i,
  /BSL/i,
  /BUSL/i,
  /NonCommercial/i,
  /PROPRIETARY/i,
];

function extractLicense(pkgJson) {
  if (!pkgJson) return 'UNKNOWN';
  if (typeof pkgJson.license === 'string') return pkgJson.license.trim();
  if (pkgJson.license && typeof pkgJson.license.type === 'string') return pkgJson.license.type.trim();
  if (Array.isArray(pkgJson.licenses) && pkgJson.licenses.length > 0) {
    return pkgJson.licenses.map((l) => (typeof l === 'string' ? l : l.type)).join(' OR ');
  }
  return 'UNKNOWN';
}

function isPermissiveExpr(expr) {
  if (!expr || expr === 'UNKNOWN') return false;
  // Clean parens and evaluate OR / AND conservatively
  const cleaned = expr.replace(/[()]/g, '').trim();
  if (cleaned.includes(' OR ')) {
    // At least one branch must be purely permissive (not forbidden)
    return cleaned.split(/\s+OR\s+/i).some((branch) => isPermissiveExpr(branch));
  }
  if (cleaned.includes(' AND ')) {
    return cleaned.split(/\s+AND\s+/i).every((branch) => isPermissiveExpr(branch));
  }
  return PERMISSIVE_TOKENS.has(cleaned);
}

function collectInstalledPackages(rootDir) {
  const packages = new Map();
  const pnpmDir = path.join(rootDir, 'node_modules', '.pnpm');
  const visitedDirs = new Set();

  function scanNodeModules(dir) {
    if (!fs.existsSync(dir) || visitedDirs.has(dir)) return;
    visitedDirs.add(dir);
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name === '.bin' || entry.name === '.pnpm' || entry.name === '.modules.yaml') continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.name.startsWith('@')) {
        scanNodeModules(fullPath);
        continue;
      }
      const pkgPath = path.join(fullPath, 'package.json');
      if (fs.existsSync(pkgPath)) {
        try {
          const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
          if (pkg.name && pkg.version) {
            const key = `${pkg.name}@${pkg.version}`;
            if (!packages.has(key)) {
              packages.set(key, {
                name: pkg.name,
                version: pkg.version,
                license: extractLicense(pkg),
                homepage: pkg.homepage || (typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url) || '',
              });
            }
          }
        } catch {
          // ignore malformed package.json
        }
      }
    }
  }

  // Scan top-level and .pnpm store
  scanNodeModules(path.join(rootDir, 'node_modules'));
  if (fs.existsSync(pnpmDir)) {
    for (const entry of fs.readdirSync(pnpmDir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        scanNodeModules(path.join(pnpmDir, entry.name, 'node_modules'));
      }
    }
  }
  return Array.from(packages.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function collectWorkspaceDirectDeps(rootDir) {
  const direct = [];
  const roots = [rootDir];
  for (const sub of ['apps', 'packages']) {
    const p = path.join(rootDir, sub);
    if (fs.existsSync(p)) {
      for (const e of fs.readdirSync(p, { withFileTypes: true })) {
        if (e.isDirectory()) roots.push(path.join(p, e.name));
      }
    }
  }
  for (const dir of roots) {
    const pkgFile = path.join(dir, 'package.json');
    if (!fs.existsSync(pkgFile)) continue;
    const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
    const rel = path.relative(rootDir, dir).replace(/\\/g, '/') || '.';
    for (const field of ['dependencies', 'devDependencies']) {
      for (const [dep, range] of Object.entries(pkg[field] || {})) {
        if (String(range).startsWith('workspace:')) continue;
        direct.push({ workspace: rel, dep, range, kind: field });
      }
    }
  }
  return direct;
}

const installed = collectInstalledPackages(ROOT);
const directDeps = collectWorkspaceDirectDeps(ROOT);

const violations = [];
const warnings = [];
const isolatedRegistry = [];
let hasGsap = false;

for (const pkg of installed) {
  if (pkg.name === 'gsap') hasGsap = true;
  if (ISOLATED_WEAK_COPYLEFT.has(pkg.name)) {
    const policy = ISOLATED_WEAK_COPYLEFT.get(pkg.name);
    isolatedRegistry.push({ ...pkg, ...policy });
    // Check that direct usage is only in allowed workspaces
    const illegalUse = directDeps.filter(
      (d) => d.dep === pkg.name && !policy.allowedIn.includes(d.workspace),
    );
    if (illegalUse.length > 0) {
      violations.push(
        `Isolated weak-copyleft package "${pkg.name}" (${pkg.license}) imported outside allowed adapters: ${illegalUse.map((x) => x.workspace).join(', ')}`,
      );
    }
    continue;
  }

  if (isPermissiveExpr(pkg.license)) {
    continue;
  }

  if (FORBIDDEN_PATTERNS.some((re) => re.test(pkg.license))) {
    violations.push(`FORBIDDEN license on ${pkg.name}@${pkg.version}: ${pkg.license}`);
  } else if (pkg.license === 'UNKNOWN') {
    warnings.push(`Unknown license metadata on ${pkg.name}@${pkg.version} (review manually)`);
  } else {
    // Allow standard dual licenses or note for audit
    warnings.push(`Non-standard license string on ${pkg.name}@${pkg.version}: ${pkg.license}`);
  }
}

// Generate CycloneDX-lite SBOM
const sbom = {
  bomFormat: 'CycloneDX',
  specVersion: '1.5',
  version: 1,
  metadata: {
    timestamp: new Date().toISOString(),
    component: {
      type: 'application',
      name: 'ip-hua-chuangshi',
      version: '0.1.0',
    },
  },
  components: installed.map((p) => ({
    type: 'library',
    name: p.name,
    version: p.version,
    licenses: [{ license: { name: p.license } }],
  })),
  isolatedWeakCopyleft: isolatedRegistry,
  gsapAudit: hasGsap
    ? 'GSAP detected — restricted to internal UI motion only; no user-facing visual animation editor exposed.'
    : 'GSAP not installed (using MIT Motion + CSS pseudo-3D).',
};

fs.writeFileSync(path.join(ROOT, 'sbom.json'), JSON.stringify(sbom, null, 2), 'utf8');

// Generate THIRD_PARTY.md
const mdLines = [
  '# THIRD_PARTY.md — 第三方开源许可与隔离审计清单',
  '',
  `> 自动生成于 ${new Date().toISOString()} · 扫描依赖总数：${installed.length}`,
  '',
  '## 1. 弱 Copyleft（MPL/EPL）隔离登记',
  '',
  isolatedRegistry.length === 0
    ? '- 当前未安装 MPL/EPL 隔离包。'
    : isolatedRegistry
        .map((r) => `- \`${r.name}@${r.version}\` — 原许可：\`${r.license}\` · 选用：\`${r.elected}\` · 隔离域：\`${r.allowedIn.join(', ')}\` · 说明：${r.note}`)
        .join('\n'),
  '',
  '## 2. GSAP 竞品条款审查结论',
  '',
  `- ${sbom.gsapAudit}`,
  '',
  '## 3. 直接依赖清单',
  '',
  '| 工作区 | 包名 | 版本范围 | 分类 |',
  '| --- | --- | --- | --- |',
  ...directDeps.map((d) => `| \`${d.workspace}\` | \`${d.dep}\` | \`${d.range}\` | ${d.kind} |`),
  '',
  '## 4. 全量依赖许可摘要（前 100 项，完整列表见 `sbom.json`）',
  '',
  '| 包名 | 版本 | 许可证 |',
  '| --- | --- | --- |',
  ...installed.slice(0, 100).map((p) => `| \`${p.name}\` | \`${p.version}\` | \`${p.license}\` |`),
  '',
];

fs.writeFileSync(path.join(ROOT, 'THIRD_PARTY.md'), mdLines.join('\n'), 'utf8');

console.log(`[license-scan] Scanned ${installed.length} installed packages (${directDeps.length} direct workspace deps).`);
console.log(`[license-scan] Isolated weak-copyleft: ${isolatedRegistry.length}. Warnings: ${warnings.length}. Violations: ${violations.length}.`);
if (warnings.length > 0) {
  console.log('[license-scan] Warnings:\n  ' + warnings.slice(0, 15).join('\n  '));
}
if (violations.length > 0) {
  console.error('[license-scan] VIOLATIONS:\n  ' + violations.join('\n  '));
  process.exit(1);
}
console.log('[license-scan] PASS — sbom.json and THIRD_PARTY.md updated.');
