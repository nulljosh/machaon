import { CLASSES } from './drugClasses.js';

const MAJOR_KEYWORDS = ['fatal', 'death', 'dangerous', 'avoid', 'seizure', 'life-threatening', 'contraindicat', 'serotonin syndrome', 'respiratory depression', 'hypertensive crisis', 'major bleeding', 'hyperkalemia', 'toxicity risk'];
const MODERATE_KEYWORDS = ['potentiat', 'reduce', 'increase', 'decrease', 'bleeding', 'additive', 'hypotension', 'toxicity', 'inhibit', 'enhance', 'blunt', 'double', 'raise', 'elevat', 'lower', 'worsen'];

// "Turmeric / Curcumin" and "Dextromethorphan (OTC)" are written in warnings as one plain name.
const namesOf = (s) => s.name.toLowerCase().replace(/\(.*?\)/g, '').split(' / ').map(n => n.trim()).filter(Boolean);
const hasWord = (text, word) => new RegExp(`(^|[^a-z0-9])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(text);

// A warning is about a substance if it names it, or opens with a group it belongs to.
export function mentions(warning, s) {
  const lower = warning.toLowerCase();
  if (namesOf(s).some(n => hasWord(lower, n))) return true;
  const target = lower.split('(')[0];
  if (s.category === 'medication' && /\b(most|oral) medications/.test(target)) return true;
  return CLASSES.some(([words, ids]) => words.test(target) && ids.includes(s.id));
}

export function classifySeverity(interactionText) {
  const lower = interactionText.toLowerCase();
  if (MAJOR_KEYWORDS.some(kw => lower.includes(kw)) || /(blood thinners|warfarin|anticoagulants).*bleed/.test(lower)) return 'major';
  if (MODERATE_KEYWORDS.some(kw => lower.includes(kw))) return 'moderate';
  return 'minor';
}

export function severityLabel(severity) {
  if (severity === 'major') return 'Major';
  if (severity === 'moderate') return 'Moderate';
  return 'Minor';
}

export function findInteractions(substanceA, substanceB) {
  if (!substanceA || !substanceB || substanceA.id === substanceB.id) return [];

  const results = [];

  // Check A's interactions for mentions of B
  for (const interaction of substanceA.interactions) {
    if (mentions(interaction, substanceB)) {
      results.push({
        text: interaction,
        source: substanceA.name,
        severity: classifySeverity(interaction),
      });
    }
  }

  // Check B's interactions for mentions of A
  for (const interaction of substanceB.interactions) {
    if (mentions(interaction, substanceA)) {
      // Deduplicate: skip if same text already found
      const alreadyFound = results.some(
        r => r.text.toLowerCase() === interaction.toLowerCase()
      );
      if (!alreadyFound) {
        results.push({
          text: interaction,
          source: substanceB.name,
          severity: classifySeverity(interaction),
        });
      }
    }
  }

  // Also check for shared interaction targets (both mention the same thing)
  const aSet = substanceA.interactions.map(i => {
    const match = i.match(/^([^(]+)/);
    return match ? match[1].trim().toLowerCase() : i.toLowerCase();
  });
  const bSet = substanceB.interactions.map(i => {
    const match = i.match(/^([^(]+)/);
    return match ? match[1].trim().toLowerCase() : i.toLowerCase();
  });

  for (let i = 0; i < aSet.length; i++) {
    for (let j = 0; j < bSet.length; j++) {
      if (aSet[i] === bSet[j]) {
        const sharedTarget = aSet[i];
        // Don't add if it's just a reference to A or B themselves
        const aName = substanceA.name.toLowerCase();
        const bName = substanceB.name.toLowerCase();
        if (sharedTarget === aName || sharedTarget === bName) continue;

        const alreadyFound = results.some(
          r => r.text.toLowerCase().includes(sharedTarget)
        );
        if (!alreadyFound) {
          results.push({
            text: `Both interact with ${sharedTarget === 'maois' ? 'MAOIs' : sharedTarget === 'ssris' ? 'SSRIs' : sharedTarget}: "${substanceA.interactions[i]}" / "${substanceB.interactions[j]}"`,
            source: 'shared',
            severity: classifySeverity(
              substanceA.interactions[i] + ' ' + substanceB.interactions[j]
            ),
          });
        }
      }
    }
  }

  // Sort by severity: major > moderate > minor
  const order = { major: 0, moderate: 1, minor: 2 };
  results.sort((a, b) => order[a.severity] - order[b.severity]);

  return results;
}
