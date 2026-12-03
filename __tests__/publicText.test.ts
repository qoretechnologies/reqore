// Copyright 2026 Qore Technologies, s.r.o.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { findInternalNames, publicFiles, scanText } from '../scripts/publicTextGate.mjs';

it('keeps implementation, examples, documentation and repository metadata public', () => {
  expect(findInternalNames(publicFiles()).map(({ file, line, kind }) => ({ file, line, kind }))).toEqual([]);
});

it('checks tracked and new text in any directory or format without following links', () => {
  const root = mkdtempSync(join(tmpdir(), 'public-text-'));
  const reference = `board ${42}`;
  try {
    execFileSync('git', ['init', '--quiet', root]);
    for (const dir of ['.github', 'docs', 'src/components', 'dist', 'node_modules']) {
      mkdirSync(join(root, dir), { recursive: true });
    }
    const tracked = ['.github/CODEOWNERS', 'src/components/COMPONENTS.md', 'a file\nwith a newline'];
    writeFileSync(join(root, '.gitignore'), 'run.log\n');
    const added = ['.settings', 'docs/example.yaml', 'run.log'];
    for (const file of [...tracked, ...added, 'dist/result.txt', 'node_modules/sample.md']) {
      writeFileSync(join(root, file), reference);
    }
    writeFileSync(join(root, 'utf16.txt'), Buffer.from('\uFEFF' + reference, 'utf16le'));
    writeFileSync(join(root, 'picture.bin'), Buffer.from('\0' + reference));
    symlinkSync('docs/example.yaml', join(root, 'alias'));
    execFileSync('git', ['add', '--', ...tracked, 'dist', 'node_modules'], { cwd: root });

    const hits = findInternalNames(publicFiles(root), root);
    expect(hits.map(({ file }) => file).sort()).toEqual([...tracked, ...added, 'utf16.txt'].sort());
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it('checks commit subjects and bodies with the same vocabulary', () => {
  const reference = `r-self-${12}`;
  expect(scanText('commit message', `docs: explain the change\n\nFrom ${reference}`)).toEqual([
    expect.objectContaining({ line: 3, text: reference }),
  ]);
});

it('accepts a function key in ordinary keyboard instructions', () => {
  expect(scanText('keyboard.md', 'Press F12 to open the inspector.')).toEqual([]);
});

it('rejects new commit bodies before publication without printing the restricted wording', () => {
  const root = mkdtempSync(join(tmpdir(), 'public-commits-'));
  const scanner = resolve('scripts/publicTextGate.mjs');
  const git = (...args: string[]) => execFileSync(
    'git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args], { cwd: root }
  );
  try {
    git('init', '--quiet');
    const reference = `board ${42}`;
    git('commit', '--quiet', '--allow-empty', '-m', reference);
    git('update-ref', 'refs/remotes/origin/develop', 'HEAD');
    git('commit', '--quiet', '--allow-empty', '-m', 'Document keyboard shortcuts');
    expect(spawnSync(process.execPath, [scanner, '--outgoing'], { cwd: root }).status).toBe(0);
    git('commit', '--quiet', '--allow-empty', '-m', 'Update an example', '-m', reference);
    const tip = git('rev-parse', 'HEAD').toString().trim();
    git('switch', '--quiet', '--detach', 'origin/develop');
    const input = `refs/heads/topic ${tip} refs/heads/topic ${'0'.repeat(40)}\n`;
    for (const args of [['--outgoing'], ['--commits', `origin/develop..${tip}`]]) {
      const result = spawnSync(process.execPath, [scanner, ...args], { cwd: root, encoding: 'utf8', input });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain('board or review reference');
      expect(result.stderr).not.toContain(reference);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
