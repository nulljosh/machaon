import { describe, it, expect } from 'vitest';
import { SUBSTANCES } from '../data/substances';
import { CLASSES } from '../data/drugClasses';
import { classifySeverity, findInteractions } from '../data/interactions';

const get = (id) => SUBSTANCES.find((s) => s.id === id);
const direct = (a, b) => findInteractions(get(a), get(b)).filter((r) => r.source !== 'shared');

describe('interaction checker', () => {
  it('only names substances that exist', () => {
    expect(CLASSES.flatMap(([, ids]) => ids).filter((id) => !get(id))).toEqual([]);
  });

  // Each of these is warned about in the data by group ("Blood thinners", "SSRIs"), never by name.
  it.each([
    ['warfarin', 'aspirin'], ['warfarin', 'ibuprofen'], ['warfarin', 'naproxen'], ['warfarin', 'celecoxib'],
    ['sertraline', 'mdma'], ['fluoxetine', 'tramadol'], ['escitalopram', 'st-johns-wort'], ['paroxetine', 'ayahuasca'],
    ['sildenafil', 'poppers'], ['alprazolam', 'oxycodone'], ['alcohol', 'heroin'], ['lithium', 'ibuprofen'],
    ['lisinopril', 'potassium'], ['potassium', 'spironolactone'], ['ghb', 'alcohol'], ['lithium', 'mdma'], ['fentanyl', 'diazepam'],
  ])('%s with %s is major, both ways round', (a, b) => {
    for (const r of [direct(a, b), direct(b, a)]) expect(r[0]?.severity).toBe('major');
  });

  it('calls a warning about death major', () => {
    expect(classifySeverity('Benzodiazepines (most common co-cause of opioid death)')).toBe('major');
  });

  it('does not match on part of a word or a loose category', () => {
    expect(direct('iron', 'spironolactone')).toEqual([]);        // "sp-iron-olactone"
    expect(direct('poppers', 'amoxicillin')).toEqual([]);        // "Blood pressure medications"
    expect(direct('caffeine', 'vitamin-c')).toEqual([]);
  });
});
