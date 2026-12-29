#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { writeFileSync } from 'node:fs';

function assertSafeName(value, label) {
  if (!/^[a-z][a-z0-9-]*$/.test(value ?? '')) {
    throw new Error(`Invalid ${label}: expected lowercase letters, digits, hyphens`);
  }
  return value;
}

function assertHttpsUrl(value) {
  const url = new URL(value ?? '');
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error('Expected a credential-free HTTPS URL');
  }
  return url.href;
}

function assertSha256(value) {
  if (!/^[0-9a-f]{64}$/i.test(value ?? '')) {
    throw new Error('Expected a 64-character hex SHA-256 digest');
  }
  return value.toLowerCase();
}

function rubyString(value) {
  const clean = String(value ?? '').replace(/[\r\n]/g, ' ').trim();
  if (!clean) throw new Error('Expected a non-empty string');
  return JSON.stringify(clean);
}

function classNameFor(name) {
  return name.split('-').map(p => p[0].toUpperCase() + p.slice(1)).join('');
}

export function renderFormula({ name, desc, homepage, url, sha256, bin, license, mode = 'binary' }) {
  const formulaName = assertSafeName(name, 'formula name');
  const binName = assertSafeName(bin ?? name, 'bin name');
  const safeUrl = assertHttpsUrl(url);
  const safeHome = assertHttpsUrl(homepage);
  const safeSha = assertSha256(sha256);
  const cls = classNameFor(formulaName);
  const lines = [
    `class ${cls} < Formula`,
    `  desc ${rubyString(desc)}`,
    `  homepage ${rubyString(safeHome)}`,
    `  url ${rubyString(safeUrl)}`,
    `  sha256 ${rubyString(safeSha)}`,
  ];
  if (license) lines.push(`  license ${rubyString(license)}`);
  lines.push('');
  if (mode === 'node') {
    lines.push('  depends_on "node"');
    lines.push('');
    lines.push('  def install');
    lines.push(`    libexec.install Dir["*"]`);
    lines.push(`    bin.install_symlink libexec/"bin/${binName}"`);
    lines.push('  end');
  } else if (mode === 'binary') {
    lines.push('  def install');
    lines.push(`    bin.install "${binName}"`);
    lines.push('  end');
  } else {
    throw new Error(`Unsupported --mode: ${mode} (expected binary or node)`);
  }
  lines.push('');
  lines.push('  test do');
  lines.push(`    system bin/"${binName}", "--help"`);
  lines.push('  end');
  lines.push('end');
  return lines.join('\n') + '\n';
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const { values } = parseArgs({
    options: {
      name: { type: 'string' },
      desc: { type: 'string' },
      homepage: { type: 'string' },
      url: { type: 'string' },
      sha256: { type: 'string' },
      bin: { type: 'string' },
      license: { type: 'string' },
      mode: { type: 'string' },
      out: { type: 'string' },
    },
  });
  const rendered = renderFormula(values);
  if (values.out) writeFileSync(values.out, rendered, 'utf8');
  else process.stdout.write(rendered);
}
