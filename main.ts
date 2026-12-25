// Entry for make.fun: "One-Line Recipe for the Perfect Bowl of
// Ramen" (slug
// u-zbgdsb-one-line-recipe-for-the-perfect-bowl-of-ramen-1a64c636).
// Spec verified from this competition's own kit: exactly one
// line, one sentence, 200 characters or fewer, a complete ramen
// recipe someone could cook tonight. No title, no list, no
// explanation after it. Judge order: cookable as written,
// concrete detail (broth, noodle timing, seasoning), one
// memorable trick; vague slogans and multi-line recipes are
// penalised. Ten places share the $2 pool, field 865 at build.
//
// Candidates drafted and scored on those criteria:
//   A tonkotsu: "Boil 1kg pork bones 12 hours..." The default
//      motif in a field this size, and a 12-hour broth fails
//      the kit's "cook tonight" test outright. Killed.
//   B pressure tonkotsu: pork neck bones and trotters 90 min,
//      blended back fat, black garlic oil. Cookable and
//      concrete, but chashu-egg-scallion on pork broth is the
//      crowd's centre of gravity. Runner-up.
//   C shoyu with yolk: chicken-wing and kombu broth, soy and
//      mirin tare, chili oil whisked with a raw yolk for silk.
//      Quantities all fit, trick is real (tempered yolk
//      emulsifies like a carbonara). Chosen for v1 below.
//   D scorched miso: miso toasted in a dry pan until it
//      darkens (yaki-miso) before it ever meets broth. The
//      trick is a mechanism, not a garnish, and miso-butter-
//      corn is a smaller crowd than tonkotsu or shoyu. Held
//      as the revision candidate if C reads too plain.
//
// v1 line (192/200, first commit): shoyu tare, yolk trick —
// "Simmer 500g chicken wings, kombu, ginger in 1.2L water
// 45 min; season 350ml with 2 tbsp soy, 1 tsp mirin; boil
// 120g fresh noodles 90 sec; top jammy egg, scallions, chili
// oil whisked with yolk." Weakness spotted on re-read: the
// yolk is never tempered, so a literal cook scrambles it in
// hot broth — the trick fails as written, which is exactly
// what the judge penalises. Soy-plus-mirin is also the
// seasoning every second entry in an 865 field will name,
// and seasoning 350ml of a 1.2L pot leaves the rest of the
// broth unaccounted for.
//
// Revision (this commit) changes the mechanism, not the
// adjectives: candidate D, scorched miso. Toasting miso in a
// dry pan until brick-red (yaki-miso) is a real technique —
// the sugars and amino acids brown, raw beany flatness turns
// nutty and almost caramelised — and "till brick-red" gives
// the cook a visible endpoint, so the trick is cookable as
// written with no hidden step. The pot is rescaled to one
// bowl (250g wings, 600ml water, 40 min) so the 2 tbsp miso
// seasons the whole broth with no leftover arithmetic, and
// the freed characters buy the noodle type the brief asks
// for ("wavy", the miso-ramen standard, 90 seconds fresh)
// plus corn beside the scallions and jammy egg. Sesame oil
// stays quantified at 1 tsp. A last pass spent the spare
// characters on "dry" — scorching miso in oil fries it, the
// trick only works in a dry pan — for a final 199 of the
// 200 budget; every clause is either a quantity, a timing,
// or the trick — nothing is slogan.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const MAX_CHARACTERS = 200;
const LINE =
  'Simmer 250g chicken wings, kombu, ginger in 600ml water 40 min; scorch 2 tbsp miso dry till brick-red, whisk in with 1 tsp sesame oil; add 120g wavy noodles boiled 90 sec, corn, scallions, jammy egg.';

function validateEntry(text: string): number {
  const count = [...text].length; // code points, not UTF-16 units
  if (count < 1 || count > MAX_CHARACTERS) {
    throw new Error(`entry must be 1-${MAX_CHARACTERS} characters, got ${count}`);
  }
  if (text.trim() !== text || text.trim().length === 0) {
    throw new Error('entry must not be only whitespace or carry edge whitespace');
  }
  if (/[\n\r]/.test(text)) {
    throw new Error('entry must be a single line');
  }
  if (text.startsWith('"') || text.startsWith("'")) {
    throw new Error('entry must not be wrapped in quotation marks');
  }
  if (/ {2,}/.test(text)) {
    throw new Error('entry must not contain consecutive spaces');
  }
  if (/[\u0000-\u001f\u007f-\u009f]/.test(text)) {
    throw new Error('entry must not contain control characters');
  }
  if (/[\u00a0\u200b-\u200d\ufeff]/.test(text)) {
    throw new Error('entry must not contain invisible whitespace');
  }
  // One sentence: a single full stop, at the end. Decimals such
  // as 1.2L are followed by a digit, so they do not count.
  const sentenceEnds = text.match(/\.(?=\s|$)/g) ?? [];
  if (sentenceEnds.length !== 1 || !text.endsWith('.')) {
    throw new Error('entry must be exactly one sentence ending in a full stop');
  }
  return count;
}

const count = validateEntry(LINE);
const outPath = process.env.ENTRY_OUT ?? '/output/entry.txt';
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, LINE + '\n', 'utf8');
const written = readFileSync(outPath, 'utf8');
if (written !== LINE + '\n') {
  throw new Error(`read-back mismatch at ${outPath}: ${JSON.stringify(written)}`);
}
validateEntry(written.replace(/\n$/, ''));
console.log(LINE);
console.log(`(${count}/${MAX_CHARACTERS} characters, 1 line, 1 sentence)`);
