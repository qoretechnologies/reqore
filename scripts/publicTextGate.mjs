// Copyright 2026 Qore Technologies, s.r.o.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstatSync, readdirSync, readFileSync, readlinkSync } from 'node:fs';
import { basename, isAbsolute, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// A contributor can check a spelling locally without publishing the private vocabulary.
// To add an entry, hash its normalized spelling with SHA-256 and store the hex digest under its category.
import vocabulary from './publicTextVocabulary.mjs';
const index = (group) => new Map(Object.entries(group).flatMap(
  ([kind, hashes]) => hashes.map((hash) => [hash, kind])
));
const words = index(vocabulary.word);
const exact = index(vocabulary.caseSensitive);
const prefixes = Object.entries(vocabulary.prefix).map(([length, group]) => [Number(length), index(group)]);

const structuralRules = [
  ['board or review reference', /\br-(?:man|self|do|ld|qs|ed|lib)-\d+\b|\bt-\d{2,3}\b|\bboard (?:[a-z]?\d+|t-\d+)\b|\bqueue items?\b/gi],
  ['review reference', /(?<![#\w])f[1-9]\d\b(?![\w-])/g],
  ['internal document', /\bdecisions? \d{2,3}\b/gi],
];

// Read the checkout itself, independent of staged state, ignore rules and filename extensions.
export const publicFiles = (root = '.') => {
  const files = [];
  const walk = (dir) => {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      if (['.git', 'node_modules', 'dist'].includes(entry.name)) continue;
      const path = dir ? dir + '/' + entry.name : entry.name;
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() || entry.isSymbolicLink()) files.push(path);
    }
  };
  walk('');
  return files;
};

const publicText = (path) => {
  const stat = lstatSync(path);
  if (stat.isSymbolicLink()) return readlinkSync(path);
  if (!stat.isFile()) return undefined;
  const bytes = readFileSync(path);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
  return bytes.includes(0) ? undefined : bytes.toString('utf8');
};

// Cache only within this run. Repeated identifiers in a lockfile or source tree need one hash.
const hashes = new Map();
const fingerprint = (word) => {
  if (!hashes.has(word)) hashes.set(word, createHash('sha256').update(word).digest('hex'));
  return hashes.get(word);
};

const namedTerms = (line) => {
  const terms = [];
  const tokens = [...line.matchAll(/[A-Za-z][A-Za-z0-9]*/g)];
  for (let i = 0; i < tokens.length; i++) {
    const { 0: word, index: start } = tokens[i];
    const lower = word.toLowerCase();
    let kind = exact.get(fingerprint(word)) ?? words.get(fingerprint(lower));
    for (const [length, stems] of prefixes) {
      if (!kind && lower.length >= length) kind = stems.get(fingerprint(lower.slice(0, length)));
    }
    if (kind) terms.push({ kind, text: word });
    // Multiword labels and hostnames have at most three tokens in the vocabulary.
    for (let j = i + 1; j < tokens.length && j <= i + 2; j++) {
      const end = tokens[j].index + tokens[j][0].length;
      const gap = line.slice(tokens[j - 1].index + tokens[j - 1][0].length, tokens[j].index);
      if (!/^[ ._/-]$/.test(gap)) break;
      const text = line.slice(start, end);
      const normalized = text.toLowerCase().replace(/[ _/]/g, '-');
      const kind = words.get(fingerprint(normalized));
      if (kind) terms.push({ kind, text });
    }
  }
  return terms;
};

const inRoutingField = (file, line, { kind, text }) => {
  if (kind === 'personal name or account') {
    // The literal public account is required by these GitHub routing fields.
    if (file === '.github/CODEOWNERS' && line.trim() === '* @' + text) return true;
    if (file.startsWith('.github/ISSUE_TEMPLATE/') && line.trim() === 'assignees: ' + text) return true;
  }
  if (kind === 'bootstrap location') {
    if (file === '.gitignore') return line === '.' + text + '-path';
    if (file === '.claude/CLAUDE.md') {
      const prefix = '@~/Projects/' + text + '/';
      if (['CLAUDE.md', 'stacks/frontend/FRONTEND.md'].some((path) => line === prefix + path)) return true;
      const cache = '`.' + text + '-path`';
      return line.includes(cache) && !line.replace(cache, '').includes(text);
    }
  }
  return false;
};

export const scanText = (file, source) =>
  source.split(/\r?\n/).flatMap((line, index) => {
    // An integrity digest is opaque package data. Any comment or text beside it still gets checked.
    let prose = file === 'yarn.lock'
      ? line.replace(/^(\s*integrity\s+)sha(?:1|256|384|512)-[A-Za-z0-9+/=]+(?=\s|$)/, '$1')
      : line;
    if (file === '.github/workflows/publish.yml') {
      // Existing credential bindings are machine identifiers, used to mint a scoped release token.
      prose = prose.replace(/^(\s*(?:app-id|private-key): )\$\{\{ secrets\.[A-Z0-9_]+ \}\}$/, '$1');
    }
    const structural = structuralRules.flatMap(([kind, pattern]) =>
      [...prose.matchAll(pattern)].map(([text]) => ({ kind, text }))
    );
    return [...namedTerms(prose), ...structural]
      .filter((term) => !inRoutingField(file, line, term))
      .map((term) => ({ file, line: index + 1, ...term }));
  });

export const findInternalNames = (files, root = '.') => files.flatMap((file) => {
  const source = publicText(resolve(root, file));
  if (source === undefined) return [];
  // A local, untracked bootstrap cache holds exactly one absolute checkout path.
  const cache = /^\.(.+)-path$/.exec(file);
  if (cache && words.get(fingerprint(cache[1])) === 'bootstrap location' &&
      !execFileSync('git', ['ls-files', '--', file], { cwd: root, encoding: 'utf8' }).trim()) {
    const path = source.trim();
    if (isAbsolute(path) && !/[\r\n]/.test(path) && basename(path) === cache[1]) return [];
  }
  const pathFindings = scanText('file name', file);
  return [...pathFindings, ...scanText(pathFindings.length ? 'file with restricted name' : file, source)];
});

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  let found;
  if (args[0] === '--outgoing' || args[0] === '--commits') {
    // Limit local checks to commits not already published. A PR checks the range it proposes.
    let revisions = [args[1]];
    if (args[0] === '--outgoing') {
      // Git supplies a row for each updated ref, including branches other than HEAD.
      const updates = process.stdin.isTTY ? '' : readFileSync(0, 'utf8').trim();
      const tips = updates ? updates.split('\n').map((row) => row.split(' ')[1])
        .filter((oid) => /^[0-9a-f]{40,64}$/.test(oid) && !/^0+$/.test(oid)) : ['HEAD'];
      if (!tips.length) process.exit(0);
      revisions = [...tips, '--not', '--remotes=origin'];
    }
    const messages = execFileSync('git', ['log', '--format=%B%x00', ...revisions, '--'], { encoding: 'utf8' });
    found = messages.split('\0').flatMap((message) => scanText('commit message', message));
  } else {
    found = findInternalNames(args.length ? args : publicFiles());
  }
  for (const { file, line, kind } of found) {
    console.error(`${file}:${line}: ${kind}`);
  }
  process.exitCode = found.length ? 1 : 0;
}
