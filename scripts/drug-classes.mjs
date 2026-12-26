// Copies the drug groups (src/data/drugClasses.js) and every substance's warnings (src/data/substances.js) into the
// iPhone and Android apps, so all three warn about the same mixes.
// node scripts/drug-classes.mjs          writes both files
// node scripts/drug-classes.mjs --check  fails if either is out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { CLASSES } from '../src/data/drugClasses.js';
import { SUBSTANCES } from '../src/data/substances.js';

const row = ([words, ids], open, close) => `    ${open}${JSON.stringify(words.source)}, ${close[0]}${[...new Set(ids)].map((i) => JSON.stringify(i)).join(', ')}${close[1]}),\n`;
const head = '// Made by scripts/drug-classes.mjs from src/data/drugClasses.js. Do not edit.\n';
const files = {
  'ios/Data/DrugClasses.swift': `${head}let drugClasses: [(words: String, ids: Set<String>)] = [\n${CLASSES.map((c) => row(c, '(', ['[', ']'])).join('').replace(/,\n$/, '\n')}]\n`,
  'kmp/shared/src/commonMain/kotlin/com/nulljosh/healstack/DrugClasses.kt': `package com.nulljosh.healstack\n\n${head}internal val DRUG_CLASSES: List<Pair<Regex, Set<String>>> = listOf(\n${CLASSES.map((c) => row(c, 'Regex(', ['setOf(', ')']).replace(/^( +)Regex\(("(?:[^"\\]|\\.)*"), (.*)\),\n$/, '$1Regex($2) to $3,\n')).join('')})\n`,
};
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const swift = 'ios/Data/SubstanceDatabase.swift';
files[swift] = SUBSTANCES.reduce((text, s) => {
  const at = text.indexOf(`id: "${s.id}",`), from = text.indexOf('interactions: [', at), to = text.indexOf('],\n', from);
  if (at < 0 || from < 0 || text.slice(at, from).includes('BuiltInSubstance(')) throw new Error(`${s.id} is not in ${swift}`);
  return `${text.slice(0, from)}interactions: [${s.interactions.map((i) => JSON.stringify(i)).join(', ')}${text.slice(to)}`;
}, read(swift));
const kt = 'kmp/shared/src/commonMain/kotlin/com/nulljosh/healstack/SubstancesData.kt';
files[kt] = read(kt).replace(/"interactions":\[.*?\](?=,"harmReduction")/g, ((n) => () => `"interactions":${JSON.stringify(SUBSTANCES[n++].interactions)}`)(0));
for (const [path, text] of Object.entries(files)) {
  const at = new URL(`../${path}`, import.meta.url);
  if (!process.argv.includes('--check')) writeFileSync(at, text);
  else if (readFileSync(at, 'utf8') !== text) { console.error(`FAIL: ${path} is out of date, run node scripts/drug-classes.mjs`); process.exitCode = 1; }
}
