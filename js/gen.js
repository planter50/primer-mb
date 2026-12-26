// Question generators. Each one builds a fresh question from a seed, so the
// numbers and cases change every time but any question can be rebuilt from its id.
import { rng, newSeed } from './rng.js';

const mc = (good, bad) => [{ text: good, ok: true }, ...bad.map(t => ({ text: t, ok: false }))];
const from = (good, all) => mc(good, all.filter(x => x !== good).slice(0, 3));
export const nf = (v, d = 2) => { const x = +(+v).toFixed(d); return Math.abs(x) >= 1000 ? Math.round(x).toLocaleString('en-US') : String(x); };
// Three wrong numbers: the likely mistakes first, then simple multiples.
function num(r, good, wrong, f = x => nf(x)) {
  const g = f(good), out = [];
  for (const w of [...r.shuffle(wrong), ...r.shuffle([good * 2, good / 2, good * 10, good / 10, good * 1.5, good * 3])]) { const t = f(w); if (w > 0 && isFinite(w) && t !== g && !out.includes(t)) out.push(t); if (out.length === 3) break; }
  return mc(g, out);
}
const B = 'ACGT', C = { A: 'T', T: 'A', G: 'C', C: 'G' };
export const revcomp = s => [...s].reverse().map(b => C[b] || b).join('');
export const comp = s => [...s].map(b => C[b] || b).join('');
const seq = (r, n) => Array.from({ length: n }, () => r.pick(B)).join('');
const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', TB = 'TCAG';
export const codon = c => AA[TB.indexOf(c[0]) * 16 + TB.indexOf(c[1]) * 4 + TB.indexOf(c[2])];
export const AANAME = { A: 'Alanine', R: 'Arginine', N: 'Asparagine', D: 'Aspartate', C: 'Cysteine', Q: 'Glutamine', E: 'Glutamate', G: 'Glycine', H: 'Histidine', I: 'Isoleucine', L: 'Leucine', K: 'Lysine', M: 'Methionine', F: 'Phenylalanine', P: 'Proline', S: 'Serine', T: 'Threonine', W: 'Tryptophan', Y: 'Tyrosine', V: 'Valine', '*': 'Stop' };
export const AA3 = { A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu', G: 'Gly', H: 'His', I: 'Ile', L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe', P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val', '*': 'Stop' };
const allCodons = [...TB].flatMap(a => [...TB].flatMap(b => [...TB].map(c => a + b + c)));
const distinct = (good, list) => { const s = []; for (const x of list) if (x !== good && !s.includes(x)) s.push(x); return s.slice(0, 3); };

export const GENS = {
  revcomp: { topic: 'nucleic', dom: 'sc', diff: 2, name: 'Reverse complement', make(r) {
    let s; do s = seq(r, 8); while (revcomp(s) === s || new Set([revcomp(s), comp(s), [...s].reverse().join('')]).size < 3); const g = revcomp(s);
    return { stem: `Which sequence is the reverse complement of 5'-${s}-3'?`, opts: mc(`5'-${g}-3'`, distinct(g, [comp(s), [...s].reverse().join(''), s, g.slice(0, 7) + C[g[7]]]).map(x => `5'-${x}-3'`)), why: `Pair each base (A with T, G with C), then write the result backwards so that it also reads 5' to 3': 5'-${g}-3'.` };
  } },
  chargaff: { topic: 'nucleic', dom: 'sc', diff: 1, name: 'Base percentages', make(r) {
    const a = r.int(16, 34), [x, y, same] = r.pick([['adenine', 'guanine', 0], ['cytosine', 'thymine', 0], ['guanine', 'cytosine', 1], ['thymine', 'cytosine', 0]]), g = same ? a : 50 - a;
    return { stem: `Double-stranded DNA is ${a}% ${x}. What percentage is ${y}?`, opts: num(r, g, [same ? 50 - a : a, 2 * a, 100 - 2 * a, 100 - a], v => v + '%'), why: same ? `G pairs with C, so they are always equal: ${a}%.` : `${x[0].toUpperCase() + x.slice(1)} and its partner make up ${2 * a}%. The other ${100 - 2 * a}% is split in half: ${50 - a}%.` };
  } },
  mrna: { topic: 'trans', dom: 'sc', diff: 2, name: 'Template to mRNA', make(r) {
    let t; do t = seq(r, 9); while (new Set(t).size < 4 || t === [...t].reverse().join('')); const m = comp(t).replace(/T/g, 'U'), f = s => s.match(/.../g).join(' ');
    return { stem: `A template strand reads 3'-${f(t)}-5'. What is the mRNA?`, opts: mc(`5'-${f(m)}-3'`, distinct(m, [t.replace(/T/g, 'U'), comp(t), [...m].reverse().join('')]).map(x => `5'-${f(x)}-3'`)), why: `The mRNA is complementary to the template and runs the opposite way, with U in place of T: 5'-${f(m)}-3'.` };
  } },
  translate: { topic: 'protein', dom: 'sc', diff: 2, name: 'Translate the message', make(r) {
    let cs; do cs = Array.from({ length: 3 }, () => r.pick(allCodons)); while (cs.some(c => codon(c) === '*') || new Set(cs.map(codon)).size < 3);
    let x; do x = r.pick(allCodons); while (codon(x) === '*' || cs.some(c => codon(c) === codon(x)));
    const u = c => c.replace(/T/g, 'U'), n = c => AA3[codon(c)], g = cs.map(n).join('-'), [a, b, c] = cs.map(n);
    return { stem: `Translate 5'-${cs.map(u).join(' ')}-3'. Code: ${[...cs, x].sort().map(k => `${u(k)} ${n(k)}`).join(', ')}.`, opts: mc(g, [[c, b, a], [b, a, c], [n(x), b, c]].map(k => k.join('-'))), why: `Read from the 5' end, three bases at a time: ${cs.map(k => `${u(k)} is ${AANAME[codon(k)].toLowerCase()}`).join(', ')}.` };
  } },
  effect: { topic: 'mut', dom: 'sc', diff: 2, name: 'Effect of a base change', make(r) {
    const want = r.pick(['Silent', 'Missense', 'Nonsense']); let a, b, i; do { a = r.pick(allCodons); i = r.int(0, 2); b = a.slice(0, i) + r.pick([...B].filter(x => x !== a[i])) + a.slice(i + 1); } while (codon(a) === '*' || (codon(a) === codon(b) ? 'Silent' : codon(b) === '*' ? 'Nonsense' : 'Missense') !== want);
    const n = r.int(12, 480);
    return { stem: `Codon ${n} changes from ${a} (${AANAME[codon(a)].toLowerCase()}) to ${b} (${codon(b) === '*' ? 'stop' : AANAME[codon(b)].toLowerCase()}). What kind of variant is this?`, opts: from(want, ['Silent', 'Missense', 'Nonsense', 'Frameshift']), why: { Silent: 'The amino acid stays the same. Check whether it affects splicing before you call it harmless.', Missense: `One amino acid is swapped: p.(${AA3[codon(a)]}${n}${AA3[codon(b)]}).`, Nonsense: `A new stop codon ends the protein early: p.(${AA3[codon(a)]}${n}Ter).` }[want] };
  } },
  frame: { topic: 'mut', dom: 'sc', diff: 1, name: 'Frameshift or in frame', make(r) {
    const n = r.int(1, 30), k = r.pick(['deletion', 'insertion', 'duplication']), inf = n % 3 === 0, g = inf ? 'The reading frame is kept' : 'The reading frame shifts';
    return { stem: `A coding exon has a ${k} of ${n} ${n === 1 ? 'base' : 'bases'}. What happens?`, opts: from(g, ['The reading frame is kept', 'The reading frame shifts', 'Only one amino acid is swapped', 'The gene is methylated']), why: inf ? `${n} is a multiple of 3, so ${n / 3} ${n === 3 ? 'amino acid is' : 'amino acids are'} ${k === 'deletion' ? 'lost' : 'added'} and the rest is read normally.` : `${n} is not a multiple of 3, so every codon after the change is read wrongly.` };
  } },
  hwcarrier: { topic: 'genetics', dom: 'sc', diff: 3, name: 'Carrier frequency', make(r) {
    const n = r.pick([20, 30, 40, 50, 60, 70, 80, 100, 120, 150, 200]), d = n * n, carr = n / 2;
    return { stem: `A recessive condition affects 1 in ${nf(d)} people. In Hardy-Weinberg equilibrium, about how many people are carriers?`, opts: num(r, carr, [n, d / 2, n * 2, n / 5], v => `1 in ${nf(v, 0)}`), why: `q is the square root of 1/${nf(d)}, which is 1/${n}. Carriers are 2pq. Since p is close to 1, that is about 2/${n}, or 1 in ${carr}.` };
  } },
  risk: { topic: 'genetics', dom: 'sc', diff: 2, name: 'Risk in a family', make(r) {
    const X = [['Both parents carry one variant for a recessive condition. What is the chance that their next child is affected?', '25%', 'Each parent passes the variant half of the time: 1/2 x 1/2 = 1/4.'], ['Both parents carry one variant for a recessive condition. What is the chance that their next child is a carrier with no disease?', '50%', 'Two of the four combinations carry exactly one variant.'], ['One parent has a fully penetrant dominant condition with one copy of the variant. The other parent is unaffected. What is the chance that a child is affected?', '50%', 'Half of the children receive the variant.'], ['A man has an X-linked recessive condition, and his partner has no variant. What is the chance that a daughter is a carrier?', '100%', 'He gives his only X to every daughter.'], ['A man has an X-linked recessive condition, and his partner has no variant. What is the chance that a son is affected?', '0%', 'Sons receive his Y chromosome.'], ['A woman carries an X-linked recessive variant, and her partner is unaffected. What is the chance that a son is affected?', '50%', 'A son gets one of her two X chromosomes.'], ['A man has a condition caused by a mitochondrial variant. What is the chance that he passes it to a child?', '0%', 'Mitochondria come from the mother.'], ['One parent has a recessive condition, and the other parent is a carrier. What is the chance that a child is affected?', '50%', 'The affected parent always passes a variant, and the carrier does half of the time.'], ['Two people with the same recessive condition, caused by variants in the same gene, have a child. What is the chance that the child is affected?', '100%', 'Neither parent has a working copy to pass on.']];
    const [q, g, w] = r.pick(X), all = r.shuffle(['0%', '25%', '50%', '75%', '100%']);
    return { stem: q, opts: from(g, all), why: w };
  } },
  copies: { topic: 'chrom', dom: 'sc', diff: 2, name: 'Genome copies in a sample', make(r) {
    const ng = r.pick([1, 2, 3, 5, 6, 10, 12, 20, 25, 30, 50, 100]), c = ng * 300;
    return { stem: `A PCR contains ${ng} ng of human genomic DNA. About how many haploid genome copies is that?`, opts: num(r, c, [ng * 3000, ng * 33, ng * 6.6, ng * 1000, ng * 3.3], v => nf(v, 0)), why: `One haploid genome weighs about 3.3 pg, so 1 ng holds about 300 copies. ${ng} x 300 = ${nf(c)}.` };
  } },
  digest: { topic: 'enzymes', dom: 'sc', diff: 2, name: 'Count the fragments', make(r) {
    const n = r.int(1, 6), circ = r.chance(.5), g = circ ? n : n + 1;
    return { stem: `An enzyme has ${n} ${n === 1 ? 'site' : 'sites'} in a ${circ ? 'circular plasmid' : 'linear PCR product'}. How many fragments does a complete digestion give?`, opts: num(r, g, [circ ? n + 1 : n, n * 2, g + 2, Math.max(1, g - 2), g + 3], v => nf(v, 0)), why: circ ? `Cutting a circle once opens it into one piece, so ${n} ${n === 1 ? 'cut gives' : 'cuts give'} ${g}.` : `Each cut in a line adds one piece, so ${n} ${n === 1 ? 'cut gives' : 'cuts give'} ${g}.` };
  } },
  wallace: { topic: 'design', dom: 'sc', diff: 2, name: 'Primer Tm', make(r) {
    const L = r.int(16, 22); let s, gc; do { s = seq(r, L); gc = [...s].filter(b => 'GC'.includes(b)).length; } while (gc / L < .35 || gc / L > .65); const tm = 2 * (L - gc) + 4 * gc;
    return { stem: `Use the Wallace rule to estimate the Tm of 5'-${s}-3' (${gc} G or C, ${L - gc} A or T).`, opts: num(r, tm, [4 * (L - gc) + 2 * gc, tm + 6, tm - 6, 2 * L, tm + 10], v => `${nf(v, 0)} C`), why: `2 x ${L - gc} + 4 x ${gc} = ${tm} C.` };
  } },
  annealt: { topic: 'design', dom: 'sc', diff: 2, name: 'Pick the annealing temperature', make(r) {
    const a = r.int(56, 66), b = a + r.pick([-5, -4, -3, 2, 3, 4]), lo = Math.min(a, b), g = lo - 5;
    return { stem: `The forward primer has a Tm of ${a} C and the reverse primer has a Tm of ${b} C. What is a sensible first annealing temperature?`, opts: num(r, g, [Math.max(a, b), 72, lo + 8, 40], v => `${nf(v, 0)} C`), why: `Start about 5 C below the lower Tm: ${lo} - 5 = ${g} C.` };
  } },
  a260: { topic: 'quant', dom: 'te', diff: 2, name: 'Concentration from A260', make(r) {
    const [n, f] = r.pick([['double-stranded DNA', 50], ['RNA', 40], ['double-stranded DNA', 50]]), a = r.pick([.1, .15, .2, .25, .3, .4, .5, .6]), d = r.pick([10, 20, 25, 40, 50, 100]), g = a * f * d;
    return { stem: `A 1:${d} dilution of ${n} has an A260 of ${a.toFixed(2)}. What is the concentration of the undiluted sample?`, opts: num(r, g, [a * (f === 50 ? 40 : 50) * d, a * f, a * f * d / 10, f * d], v => `${nf(v, 1)} ug/mL`), why: `${a.toFixed(2)} x ${f} x ${d} = ${nf(g, 1)} ug/mL. The factor is ${f} for ${n}.` };
  } },
  purity: { topic: 'quant', dom: 'te', diff: 2, name: 'Read the purity ratios', make(r) {
    const X = { 'Protein': [r.int(135, 165) / 100, r.int(150, 185) / 100, 'Protein absorbs at 280 nm and pulls the A260/A280 down.'], 'Guanidine salt or phenol': [r.int(178, 186) / 100, r.int(40, 120) / 100, 'The A260/A280 is fine, but the A260/A230 is low. Salts, phenol and carbohydrates absorb near 230 nm.'], 'RNA': [r.int(200, 212) / 100, r.int(200, 220) / 100, 'A DNA sample above about 2.0 at A260/A280 usually contains RNA.'], 'Nothing, the DNA is clean': [r.int(178, 186) / 100, r.int(200, 220) / 100, 'Both ratios are in the good range for DNA.'] }, k = r.pick(Object.keys(X));
    return { stem: `A DNA extract has an A260/A280 of ${X[k][0].toFixed(2)} and an A260/A230 of ${X[k][1].toFixed(2)}. What is the main contaminant?`, opts: from(k, Object.keys(X)), why: X[k][2] };
  } },
  rflp: { topic: 'manip', dom: 'te', diff: 3, name: 'PCR-RFLP genotypes', make(r) {
    const L = r.int(20, 60) * 10, cut = r.int(5, Math.floor(L / 20) - 1) * 10, a = L - cut, b = cut, lost = r.chance(.6), G = ['Two normal copies', 'One normal and one variant copy', 'Two variant copies'], k = r.int(0, 2), cutBoth = `${a} and ${b} bp`, un = `${L} bp`, het = `${L}, ${a} and ${b} bp`, bands = k === 1 ? het : (k === 0) === lost ? cutBoth : un;
    return { stem: `A ${L} bp product ${lost ? 'normally has one site for an enzyme, and the variant destroys it' : 'has no site for an enzyme, and the variant creates one'}. Cutting gives ${a} and ${b} bp. After complete digestion a patient shows ${bands}. What is the genotype?`, opts: from(G[k], [...G, 'The result cannot be read']), why: k === 1 ? 'All three bands are present, so one copy is cut and the other is not. The control must be fully cut, since partial digestion looks the same.' : bands === un ? `Nothing is cut, so both copies lack the site: ${G[k].toLowerCase()}.` : `Everything is cut, so both copies have the site: ${G[k].toLowerCase()}.` };
  } },
  bisulf: { topic: 'manip', dom: 'te', diff: 3, name: 'Read a bisulfite sequence', make(r) {
    const pre = r.pick(['AT', 'GA', 'TT', 'AG']), mid = r.pick(['ACT', 'TCA', 'GCT', 'ACA']), post = r.pick(['AT', 'TA', 'GT']), s = `${pre}CG${mid}CG${post}`, m1 = r.chance(.5), m2 = !m1 || r.chance(.3), conv = (x, y) => { let k = 0; return s.replace(/C(G?)/g, (_, g) => g ? ((k++ ? y : x) ? 'C' : 'T') + 'G' : 'T'); }, out = conv(m1, m2), g = m1 && m2 ? 'Both CpG sites' : m1 ? 'Only the first CpG site' : 'Only the second CpG site';
    return { stem: `The original sequence is ${s}. After bisulfite treatment and PCR it reads ${out}. Which sites were methylated?`, opts: from(g, ['Both CpG sites', 'Only the first CpG site', 'Only the second CpG site', 'Neither CpG site']), why: 'A CpG that still reads CG was methylated. One that now reads TG was not. Cytosines outside CpG sites should all have become T.' };
  } },
  cycles: { topic: 'pcr', dom: 'te', diff: 2, name: 'Copies after n cycles', make(r) {
    const s = r.pick([1, 5, 10, 50, 100]), n = r.pick([5, 6, 8, 10]), g = s * 2 ** n;
    return { stem: `A PCR starts with ${s} ${s === 1 ? 'copy' : 'copies'}. How many copies are there after ${n} perfect cycles?`, opts: num(r, g, [s * 2 * n, s * 2 ** (n - 1), s * n ** 2, s * 10 * n], v => nf(v, 0)), why: `${s} x 2^${n} = ${s} x ${nf(2 ** n)} = ${nf(g)}.` };
  } },
  ctdiff: { topic: 'qpcr', dom: 'te', diff: 2, name: 'Compare two Ct values', make(r) {
    const d = r.int(1, 7), a = r.int(17, 29), flip = r.chance(.5), g = 2 ** d;
    return { stem: `Sample A has a Ct of ${flip ? a + d : a} and sample B has a Ct of ${flip ? a : a + d} in the same assay at 100% efficiency. How do they compare?`, opts: mc(`${flip ? 'B' : 'A'} has ${g} times more target`, distinct('', [`${flip ? 'A' : 'B'} has ${g} times more target`, `${flip ? 'B' : 'A'} has ${d === 1 ? 10 : d === 2 ? 8 : d} times more target`, `${flip ? 'A' : 'B'} has ${d === 1 ? 10 : d === 2 ? 8 : d} times more target`])), why: `The lower Ct has more target. A gap of ${d} ${d === 1 ? 'cycle' : 'cycles'} is 2^${d} = ${g} times.` };
  } },
  ddct: { topic: 'qpcr', dom: 'te', diff: 3, name: 'Fold change by delta delta Ct', make(r) {
    const ref = r.int(16, 20), dc = r.int(4, 9), dd = r.pick([-4, -3, -2, -1, 1, 2, 3]), t = ref + dc + dd, cal = ref + dc, f = 2 ** Math.abs(dd), up = dd < 0, a = Math.abs(dd);
    return { stem: `Patient: target Ct ${t}, reference gene Ct ${ref}. Calibrator: target Ct ${cal}, reference gene Ct ${ref}. What is the change in expression?`, opts: mc(`${f} times ${up ? 'higher' : 'lower'}`, distinct('', [`${f} times ${up ? 'lower' : 'higher'}`, `${a === 1 ? 4 : a === 2 ? 8 : a} times ${up ? 'higher' : 'lower'}`, `${f * 2 + 1} times ${up ? 'higher' : 'lower'}`])), why: `Delta Ct is ${t - ref} for the patient and ${cal - ref} for the calibrator. Delta delta Ct is ${dd}, and 2^-(${dd}) means ${f} times ${up ? 'higher' : 'lower'}.` };
  } },
  slope: { topic: 'qpcr', dom: 'te', diff: 2, name: 'Judge a standard curve', make(r) {
    const k = r.int(0, 3), s = [r.int(320, 344), r.int(375, 420), r.int(255, 295), r.int(320, 344)][k] / 100, r2 = k === 3 ? r.int(900, 955) / 1000 : r.int(993, 999) / 1000, e = Math.round((10 ** (1 / s) - 1) * 100), O = ['Accept the curve', 'Reject it: efficiency is too low', 'Reject it: efficiency is above what is possible', 'Reject it: the points do not fit a line'];
    return { stem: `A standard curve has a slope of -${s.toFixed(2)} and an R squared of ${r2.toFixed(3)}. What do you conclude?`, opts: from(O[k], O), why: `The efficiency is ${e}%. Accept about 90 to 110% (slopes from -3.6 to -3.1) with an R squared of at least 0.99.${k === 2 ? ' Values far above 100% point to inhibition or pipetting errors.' : ''}` };
  } },
  poisson: { topic: 'digital', dom: 'te', diff: 3, name: 'Copies per droplet', make(r) {
    const neg = r.pick([90, 80, 70, 60, 50, 40, 30, 20, 10]), l = -Math.log(neg / 100);
    return { stem: `In a digital PCR run, ${neg}% of the droplets are negative. About how many target copies does each droplet hold on average? (ln ${neg / 100} = -${l.toFixed(2)})`, opts: num(r, l, [(100 - neg) / 100, neg / 100, l * 2, 1 / l], v => nf(v, 2)), why: `Copies per droplet = -ln(share of negatives) = ${l.toFixed(2)}. It is higher than the share of positives (${(100 - neg) / 100}), since some droplets hold more than one copy.` };
  } },
  vaf: { topic: 'ngs', dom: 'te', diff: 2, name: 'Variant allele fraction', make(r) {
    const d = r.pick([200, 250, 400, 500, 800, 1000, 1200, 2000]), p = r.pick([2, 3, 4, 5, 8, 12, 15, 20, 35, 45]), v = d * p / 100;
    return { stem: `A position is covered by ${nf(d)} reads, and ${nf(v, 0)} of them carry the variant. What is the variant allele fraction?`, opts: num(r, p, [p * 2, p / 2, 100 - p, p * 10 > 100 ? p + 12 : p * 10], x => nf(x, 1) + '%'), why: `${nf(v, 0)} / ${nf(d)} = ${p}%.` };
  } },
  tumorvaf: { topic: 'solid', dom: 'ap', diff: 3, name: 'Expected VAF in a tumor', make(r) {
    const t = r.pick([10, 20, 30, 40, 50, 60, 70, 80, 90]), g = t / 2;
    return { stem: `A pathologist estimates ${t}% tumor cells. All of them carry a heterozygous mutation, and copy number is normal. What variant allele fraction do you expect?`, opts: num(r, g, [t, 50, t * 2 > 100 ? 100 - t : t * 2, g / 2], x => nf(x, 1) + '%'), why: `Half of the copies in ${t}% of the cells carry the mutation: ${t} / 2 = ${g}%.` };
  } },
  phred: { topic: 'bioinf', dom: 'te', diff: 1, name: 'Quality scores', make(r) {
    const k = r.int(1, 5), q = k * 10, P = 10 ** k;
    return r.chance(.5) ? { stem: `What is the chance that a base with a quality score of Q${q} is wrong?`, opts: num(r, P, [q, P * 10, P / 10, q * 10], v => `1 in ${nf(v, 0)}`).map(o => o.text === '1 in 1' ? { text: '1 in 2', ok: o.ok } : o), why: `10^(-${q}/10) = 1 in ${nf(P)}.` } : { stem: `A base caller has an error rate of 1 in ${nf(P)}. Which quality score is that?`, opts: num(r, q, [q + 10, q - 10, q + 5, k], v => `Q${nf(v, 0)}`), why: `-10 x log10(1/${nf(P)}) = ${q}.` };
  } },
  dilute: { topic: 'math', dom: 'op', diff: 1, name: 'C1V1 = C2V2', make(r) {
    const [c1, u] = r.pick([[100, 'uM'], [50, 'x'], [10, 'x'], [200, 'ng/uL'], [5, 'M'], [20, 'mg/mL']]), f = r.pick([2, 4, 5, 10, 20]), c2 = c1 / f, V = r.pick([50, 100, 200, 500, 1000]), g = V / f;
    return { stem: `How much of a ${c1} ${u} stock do you need to make ${nf(V)} uL at ${nf(c2, 2)} ${u}?`, opts: num(r, g, [V - g, c2 * V / 100, V / c1, V / (f + 1)], v => `${nf(v, 2)} uL`), why: `${nf(c2, 2)} x ${nf(V)} / ${c1} = ${nf(g, 2)} uL of stock. Add ${nf(V - g, 2)} uL of diluent.` };
  } },
  serial: { topic: 'math', dom: 'op', diff: 2, name: 'Serial dilutions', make(r) {
    const d = r.pick([2, 5, 10, 10]), n = r.int(2, d === 10 ? 5 : 4), s = r.pick([1e6, 5e6, 2e7, 1e8]), g = s / d ** n;
    return { stem: `A standard has ${nf(s)} copies/uL. You make ${n} serial 1:${d} dilutions. What is in the last tube?`, opts: num(r, g, [s / (d * n), s / d ** (n - 1), s / d ** (n + 1), s / d], v => `${nf(v, 0)} copies/uL`), why: `The total dilution is ${d}^${n} = 1:${nf(d ** n)}. ${nf(s)} / ${nf(d ** n)} = ${nf(g, 0)}.` };
  } },
  grams: { topic: 'math', dom: 'op', diff: 2, name: 'Grams for a solution', make(r) {
    const [n, w] = r.pick([['NaCl', 58.44], ['Tris base', 121.14], ['MgCl2', 95.21], ['KCl', 74.55], ['glucose', 180.16]]), M = r.pick([.5, 1, 2]), V = r.pick([100, 250, 500, 2000]), g = M * w * V / 1000;
    return { stem: `How many grams of ${n} (${w} g/mol) make ${nf(V)} mL of a ${M} M solution?`, opts: num(r, g, [M * w, g * 10, g / 2, w * V / 1000], v => `${nf(v, 1)} g`), why: `${M} mol/L x ${V / 1000} L x ${w} g/mol = ${nf(g, 1)} g.` };
  } },
  mix: { topic: 'math', dom: 'op', diff: 2, name: 'Master mix volumes', make(r) {
    const st = r.pick([10, 20, 25, 50]), rx = r.pick([20, 25, 50]), v = r.pick([.5, 1, 1.25, 2]), fin = st * v / rx, n = r.pick([10, 20, 30, 40]), tot = n * 1.1 * v;
    return { stem: `Primer stock is ${st} uM. Each ${rx} uL reaction needs ${nf(fin, 3)} uM. How much stock goes into a master mix for ${n} reactions plus 10%?`, opts: num(r, tot, [n * v, v, n * 1.1 * v * 2, n * 1.1 * fin], x => `${nf(x, 2)} uL`), why: `One reaction needs ${nf(fin, 3)} x ${rx} / ${st} = ${v} uL. ${n} plus 10% is ${nf(n * 1.1, 1)} reactions, so ${nf(tot, 2)} uL.` };
  } },
  twobytwo: { topic: 'valid', dom: 'op', diff: 2, name: 'Sensitivity, specificity, PPV, NPV', make(r) {
    const D0 = r.pick([50, 100, 200]), H = r.pick([200, 400, 500]), se = r.pick([80, 90, 94, 96, 98]), sp = r.pick([85, 90, 95, 98]), TP = D0 * se / 100, FN = D0 - TP, TN = H * sp / 100, FP = H - TN, P = x => nf(x * 100, 1) + '%';
    const X = { sensitivity: [TP / D0, `TP / (TP + FN) = ${TP} / ${D0}`], specificity: [TN / H, `TN / (TN + FP) = ${TN} / ${H}`], 'positive predictive value': [TP / (TP + FP), `TP / (TP + FP) = ${TP} / ${TP + FP}`], 'negative predictive value': [TN / (TN + FN), `TN / (TN + FN) = ${TN} / ${TN + FN}`] }, k = r.pick(Object.keys(X)), g = P(X[k][0]);
    return { stem: `A test gives ${TP} true positives, ${FN} false negatives, ${TN} true negatives and ${FP} false positives. What is the ${k}?`, opts: mc(g, distinct(g, [...Object.values(X).map(x => P(x[0])), P((TP + TN) / (D0 + H)), P(X[k][0] * .9), P(X[k][0] * .8), P(X[k][0] * .7)])), why: `${X[k][1]} = ${g}.` };
  } },
  verify: { topic: 'valid', dom: 'op', diff: 2, name: 'Verify or validate?', make(r) {
    const X = [['uses an FDA-cleared flu test exactly as the package insert says', 0], ['uses an FDA-cleared swab test on saliva, which is not in the package insert', 1], ['designs its own primers for a hereditary cancer panel', 1], ['halves the sample volume in an FDA-approved viral load kit', 1], ['buys the same FDA-cleared cartridge test for a second clinic and follows the insert', 0], ['uses an FDA-cleared extraction and a different maker\'s PCR kit that was cleared with another extraction', 1], ['brings in an FDA-approved HPV test and uses only the approved collection vials', 0], ['adds a new variant to its own sequencing panel', 1]], [t, v] = r.pick(X), O = ['Verify accuracy, precision, reportable range and reference interval', 'Establish full performance, with analytical sensitivity and specificity', 'Do nothing, since the maker has already tested it', 'Wait for the FDA to inspect and approve the laboratory'];
    return { stem: `A laboratory ${t}. What must it do before reporting patient results?`, opts: from(O[v], O), why: v ? 'The test is laboratory-developed or modified, so the lab must establish all performance characteristics.' : 'The test is unmodified and FDA cleared or approved, so the lab verifies that it performs as the maker claims.' };
  } },
  westgard: { topic: 'qc', dom: 'op', diff: 3, name: 'Which Westgard rule?', make(r) {
    const k = r.int(0, 4), sg = r.pick([1, -1]), z = (a, b) => (sg * r.int(a * 10, b * 10) / 10), X = [[[z(.1, .9), -z(.2, .8), z(3.1, 3.8)], '1-3s', 'One control is beyond 3 SD. Reject the run.'], [[-z(.2, .9), z(2.1, 2.7), z(2.1, 2.8)], '2-2s', 'Two in a row are beyond 2 SD on the same side. This suggests a systematic error.'], [[z(.1, .6), z(2.1, 2.6), -z(2.1, 2.7)], 'R-4s', 'Two neighboring controls lie more than 4 SD apart. This suggests a random error.'], [[z(1.1, 1.8), z(1.1, 1.8), z(1.1, 1.8), z(1.1, 1.8)], '4-1s', 'Four in a row are beyond 1 SD on the same side. This suggests a systematic error.'], [[z(.1, .9), -z(.3, .9), z(.2, .9), -z(.1, .8)], 'None. Accept the run', 'All values are within 1 SD on both sides of the mean.']][k];
    return { stem: `Control results, in SD from the mean: ${X[0].map(v => (v > 0 ? '+' : '') + v.toFixed(1)).join(', ')}. Which rule is broken?`, opts: from(X[1], r.shuffle(['1-3s', '2-2s', 'R-4s', '4-1s', 'None. Accept the run'])), why: X[2] };
  } },
  cv: { topic: 'qc', dom: 'op', diff: 1, name: 'Coefficient of variation', make(r) {
    const m = r.pick([20, 25, 40, 50, 80, 100, 200]), c = r.pick([2, 4, 5, 8, 10]), sd = m * c / 100;
    return { stem: `A control has a mean of ${m} and a standard deviation of ${nf(sd, 1)}. What is the CV?`, opts: num(r, c, [sd === c ? c * 4 : sd, c * 2, 100 / c, c / 2], v => nf(v, 1) + '%'), why: `${nf(sd, 1)} / ${m} x 100 = ${c}%.` };
  } },
  readrun: { topic: 'trouble', dom: 'op', diff: 2, name: 'Read the controls', make(r) {
    const k = r.int(0, 4), ct = (a, b) => r.int(a * 10, b * 10) / 10, s = v => v === null ? 'not detected' : `Ct ${v.toFixed(1)}`, pc = k === 3 ? null : ct(24, 27), nt = k === 4 ? ct(29, 34) : null, ic = k === 2 || k === 3 ? null : k === 1 ? ct(29, 32) : ct(27, 30), t = k === 1 ? ct(18, 31) : k === 4 ? ct(30, 35) : null, O = ['Valid negative', 'Valid positive', 'Invalid: inhibition or failed extraction in this sample', 'Invalid: the whole run failed', 'Invalid: the reagents or the run are contaminated'];
    return { stem: `Positive control: ${s(pc)}. No-template control: ${s(nt)}. Patient target: ${s(t)}. Patient internal control: ${s(ic)}. How do you read this patient?`, opts: from(O[k], r.shuffle(O)), why: ['All controls worked and the internal control came up, so the negative can be trusted.', 'The controls worked and the target was detected.', 'The run is fine, but nothing amplified in this tube, so the negative cannot be trusted. Dilute or extract again.', 'Even the positive control failed. Look for a missing reagent or the wrong program.', 'The water control should show nothing. Hold every result from this run.'][k] };
  } },
  testcat: { topic: 'regs', dom: 'op', diff: 2, name: 'Name the test category', make(r) {
    const X = [['A kit that the FDA has cleared to detect Chlamydia trachomatis', 'IVD'], ['A single probe sold to labs under good manufacturing practice, with no performance claims', 'ASR'], ['An antibody labeled "not for use in diagnostic procedures"', 'RUO'], ['A sequencing panel designed, validated and used in one hospital lab', 'LDT'], ['An FDA-approved assay for HIV viral load', 'IVD'], ['A primer pair that a lab buys as a building block for its own test', 'ASR'], ['A cloning kit used in a university laboratory for basic studies', 'RUO'], ['A JAK2 assay that a lab built with its own primers', 'LDT']], [t, g] = r.pick(X), N = { IVD: 'In vitro diagnostic (IVD)', ASR: 'Analyte-specific reagent (ASR)', RUO: 'Research use only (RUO)', LDT: 'Laboratory-developed test (LDT)' };
    return { stem: `${t}. Which category is this?`, opts: from(N[g], Object.values(N)), why: { IVD: 'The FDA has cleared or approved it for a stated clinical use.', ASR: 'It is one active ingredient of a test. The lab must validate the finished test and add a disclaimer to the report.', RUO: 'It must not be used for patient diagnosis.', LDT: 'It is designed, made and used within one laboratory. It is always high complexity.' }[g] };
  } },
  logload: { topic: 'viral', dom: 'ap', diff: 2, name: 'Log change in viral load', make(r) {
    const l = r.pick([1, 2, 3]), b = r.pick([2, 3, 5, 8]) * 10 ** r.int(5, 6), n = b / 10 ** l;
    return { stem: `An HIV viral load falls from ${nf(b)} to ${nf(n)} copies/mL. What is the change?`, opts: num(r, l, [l + 1, l + .5, l + 2, l - .5], v => `${nf(v, 1)} log`), why: `${nf(b)} / ${nf(n)} = ${nf(10 ** l)}-fold, which is ${l} log. Anything over 0.5 log is a real change.` };
  } },
  hivalgo: { topic: 'viral', dom: 'ap', diff: 3, name: 'HIV testing steps', make(r) {
    const X = [['reactive', 'positive for HIV-1 antibody', 'not needed', 'HIV-1 infection'], ['reactive', 'negative', 'detected', 'Acute HIV-1 infection'], ['reactive', 'negative', 'not detected', 'False positive first test'], ['nonreactive', 'not needed', 'not needed', 'No evidence of HIV infection'], ['reactive', 'positive for HIV-2 antibody', 'not needed', 'HIV-2 infection']], x = r.pick(X);
    return { stem: `HIV antigen/antibody test: ${x[0]}. Antibody differentiation test: ${x[1]}. HIV-1 RNA: ${x[2]}. What does this mean?`, opts: from(x[3], r.shuffle(X.map(y => y[3]))), why: { 'HIV-1 infection': 'Two different tests agree. A viral load follows.', 'Acute HIV-1 infection': 'Virus is present before antibodies have formed.', 'False positive first test': 'Neither antibody nor RNA confirms the first test. If the exposure was very recent, repeat it later.', 'No evidence of HIV infection': 'A nonreactive combination test ends the steps, unless exposure was very recent.', 'HIV-2 infection': 'HIV-2 needs its own viral load test, and some HIV-1 drugs do not work on it.' }[x[3]] };
  } },
  cml: { topic: 'heme', dom: 'ap', diff: 2, name: 'BCR::ABL1 on the International Scale', make(r) {
    const k = r.int(0, 3), v = [r.int(12, 60), r.int(2, 9), r.int(4, 9) / 100, r.int(5, 9) / 1000][k], O = ['No major response yet (above 10%)', 'Early response, above the MR3 line', 'Major molecular response (MR3)', 'Deep molecular response (MR4)'];
    return { stem: `BCR::ABL1 is ${v}% on the International Scale. How is this response described?`, opts: from(O[k], O), why: 'MR3 is 0.1% or less, MR4 is 0.01% or less, and more than 10% after the first months is a warning sign.' };
  } },
  her2: { topic: 'solid', dom: 'ap', diff: 2, name: 'HER2 FISH ratio', make(r) {
    const n = 20, k = r.chance(.5), cep = r.int(36, 44), her = k ? r.int(110, 260) : r.int(40, 62), ra = her / cep, pos = ra >= 2 && her / n >= 4, g = pos ? 'Amplified' : 'Not amplified';
    return { stem: `In ${n} tumor cells you count ${her} HER2 signals and ${cep} CEP17 signals. What is the result?`, opts: mc(`${g}, ratio ${ra.toFixed(1)}`, distinct('', [`${pos ? 'Not amplified' : 'Amplified'}, ratio ${ra.toFixed(1)}`, `${pos ? 'Not amplified' : 'Amplified'}, ratio ${(cep / her).toFixed(1)}`, `${g}, ratio ${(ra * 2 + .3).toFixed(1)}`, `${pos ? 'Not amplified' : 'Amplified'}, ratio ${(ra * 2 + .3).toFixed(1)}`])), why: `${her} / ${cep} = ${ra.toFixed(1)}, with ${(her / n).toFixed(1)} HER2 copies per cell. A ratio of 2.0 or more with at least 4.0 copies is amplified.` };
  } },
  mmr: { topic: 'hered', dom: 'ap', diff: 3, name: 'Mismatch repair staining', make(r) {
    const X = [['MLH1 and PMS2', 'Test BRAF V600E or MLH1 promoter methylation', 'Most tumors that lose both MLH1 and PMS2 are sporadic, due to methylation. Rule that out before germline testing.'], ['MSH2 and MSH6', 'Offer germline testing, starting with MSH2', 'MSH6 is unstable without MSH2, so both are lost. This is nearly always hereditary.'], ['MSH6 only', 'Offer germline testing of MSH6', 'MSH2 is still present, so MSH6 itself is the likely cause.'], ['PMS2 only', 'Offer germline testing of PMS2', 'MLH1 is present, so PMS2 itself is the likely cause.'], ['none of the four proteins', 'No sign of Lynch syndrome from this test', 'All four proteins are present, so mismatch repair is probably intact.']], [l, g, w] = r.pick(X);
    return { stem: `A colon cancer shows loss of ${l} by immunohistochemistry${l.startsWith('none') ? ' (all stains are positive)' : ''}. What is the best next step or reading?`, opts: from(g, r.shuffle(X.map(x => x[1]))), why: w };
  } },
  fmr1: { topic: 'repeat', dom: 'ap', diff: 2, name: 'FMR1 repeat size', make(r) {
    const k = r.int(0, 3), n = [r.int(18, 44), r.int(45, 54), r.int(58, 190), r.int(230, 900)][k], O = ['Normal', 'Intermediate (gray zone)', 'Premutation', 'Full mutation'];
    return { stem: `FMR1 testing shows an allele with ${n} CGG repeats. Which category is this?`, opts: from(O[k], O), why: 'Normal is 5 to 44, intermediate 45 to 54, premutation 55 to 200, and full mutation over 200.' };
  } },
  htt: { topic: 'repeat', dom: 'ap', diff: 2, name: 'HTT repeat size', make(r) {
    const k = r.int(0, 3), n = [r.int(12, 26), r.int(27, 35), r.int(36, 39), r.int(40, 70)][k], O = ['Normal', 'Intermediate: not affected, may expand in children', 'Reduced penetrance', 'Full penetrance'];
    return { stem: `HTT testing shows alleles of ${r.int(15, 22)} and ${n} CAG repeats. How is the larger allele classified?`, opts: from(O[k], O), why: 'Up to 26 is normal, 27 to 35 intermediate, 36 to 39 reduced penetrance, and 40 or more full penetrance.' };
  } },
  alpha: { topic: 'hemo', dom: 'ap', diff: 2, name: 'Alpha-globin genotypes', make(r) {
    const X = [['-a/aa', 'Silent carrier', 1], ['-a/-a', 'Trait with small red cells', 2], ['--/aa', 'Trait with small red cells', 2], ['--/-a', 'Hemoglobin H disease', 3], ['--/--', 'Hydrops fetalis (Hb Bart)', 4]], [g, n, c] = r.pick(X);
    return { stem: `Alpha-globin testing gives the genotype ${g}. What is the condition?`, opts: from(n, r.shuffle(['Silent carrier', 'Trait with small red cells', 'Hemoglobin H disease', 'Hydrops fetalis (Hb Bart)'])), why: `${c} of the 4 alpha genes ${c === 1 ? 'is' : 'are'} missing.${g === '--/aa' ? ' Both are lost from one chromosome (cis), which matters for children.' : g === '-a/-a' ? ' One is lost from each chromosome (trans).' : ''}` };
  } },
  meltg: { topic: 'coag', dom: 'ap', diff: 2, name: 'Genotype by melting curve', make(r) {
    const n = r.int(62, 67), v = n - r.int(7, 9), k = r.int(0, 3), odd = Math.round((n + v) / 2), O = ['Two normal copies', 'One normal and one variant copy', 'Two variant copies', 'Another variant under the probe, so sequence it'], p = [`one peak at ${n} C`, `peaks at ${n} C and ${v} C`, `one peak at ${v} C`, `peaks at ${n} C and ${odd} C`][k];
    return { stem: `A probe matches normal F5. Controls melt at ${n} C (normal) and ${v} C (Leiden). A patient shows ${p}. What do you report?`, opts: from(O[k], O), why: ['Only the perfectly matched peak is present.', 'Both peaks are present, so the patient has one copy of each.', 'Only the mismatched, lower peak is present.', `A peak at ${odd} C fits neither control. A different base change lies under the probe.`][k] };
  } },
  dmd: { topic: 'imprint', dom: 'ap', diff: 3, name: 'Duchenne or Becker?', make(r) {
    const n = r.int(60, 560), inf = n % 3 === 0, g = inf ? 'In frame, so Becker is more likely' : 'Out of frame, so Duchenne is more likely';
    return { stem: `MLPA shows a DMD deletion that removes ${n} bases of coding sequence. What do you predict?`, opts: from(g, ['In frame, so Becker is more likely', 'Out of frame, so Duchenne is more likely', 'In frame, so Duchenne is more likely', 'Out of frame, so Becker is more likely']), why: `${n} / 3 = ${nf(n / 3, 2)}. ${inf ? 'The frame is kept, so a shorter protein is made.' : 'The frame is broken, so almost no protein is made.'}` };
  } },
  chimera: { topic: 'engraft', dom: 'ap', diff: 2, name: 'Percent donor', make(r) {
    const p = r.pick([5, 20, 40, 60, 75, 80, 90, 95, 98]), t = r.pick([4000, 8000, 10000, 20000]), a = t * p / 100, b = t - a;
    return { stem: `At an informative STR locus, the donor-only peak area is ${nf(a)} and the recipient-only peak area is ${nf(b)}. What is the donor chimerism?`, opts: num(r, p, [100 - p, p / 2, Math.min(99.5, b / a * 100), p > 60 ? p - 10 : p + 12], v => nf(v, 1) + '%'), why: `${nf(a)} / (${nf(a)} + ${nf(b)}) = ${p}%.` };
  } },
  father: { topic: 'ident', dom: 'ap', diff: 2, name: 'Find the paternal allele', make(r) {
    const al = r.shuffle([6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]), [m1, m2, pa, o1, o2, o3] = al, s = (a, b) => [a, b].sort((x, y) => x - y).join(', '), yes = r.chance(.5), man = yes ? s(pa, o1) : s(o2, o3);
    const g = yes ? `He has allele ${pa}, so he is not excluded` : `He lacks allele ${pa}, which points to exclusion`;
    return { stem: `At one STR locus the mother is ${s(m1, m2)}, the child is ${s(m1, pa)} and the tested man is ${man}. What does this locus show?`, opts: mc(g, [yes ? `He lacks allele ${m1}, which points to exclusion` : `He has the needed allele, so he is not excluded`, `The mother is excluded, since she lacks allele ${pa}`, yes ? 'He is proven to be the father by this locus alone' : 'He is the father, and the child has a mixture']), why: `The child got ${m1} from the mother, so ${pa} must come from the father.${yes ? ' A match at one locus is not proof. More loci are needed.' : ' Two or more mismatches are needed to exclude him, since one could be a mutation.'}` };
  } },
  pgx: { topic: 'pgx', dom: 'ap', diff: 3, name: 'Genotype to drug effect', make(r) {
    const X = [['is CYP2C19 *2/*2 and needs clopidogrel', 1, 'Clopidogrel is a prodrug that CYP2C19 activates.'], ['is CYP2C19 *2/*3 and needs clopidogrel', 1, 'Both alleles have no function, so the prodrug is not activated.'], ['is a CYP2D6 poor metabolizer and takes codeine', 1, 'Little morphine is made, so pain is not relieved.'], ['is a CYP2D6 ultrarapid metabolizer and takes codeine', 0, 'Codeine is turned into morphine very quickly.'], ['is CYP2C9 *3/*3 and takes a usual dose of warfarin', 0, 'Warfarin is cleared slowly, so bleeding is a risk.'], ['has very low TPMT activity and takes a usual dose of mercaptopurine', 0, 'Active metabolites build up and harm the bone marrow.'], ['has DPYD *2A/*2A and is about to receive fluorouracil', 0, 'The drug cannot be broken down, which can be fatal.'], ['is UGT1A1 *28/*28 and receives irinotecan', 0, 'The active form is cleared slowly, so white cells fall.'], ['carries HLA-B*57:01 and is about to start abacavir', 2, 'The allele shows the drug to T cells and sets off a severe reaction.'], ['carries HLA-B*15:02 and is about to start carbamazepine', 2, 'The risk is Stevens-Johnson syndrome.'], ['carries HLA-B*58:01 and is about to start allopurinol', 2, 'Severe skin reactions are far more common with this allele.']], [t, k, w] = r.pick(X), O = ['Too much drug effect', 'Too little drug effect', 'A severe immune reaction', 'No change from the usual effect'];
    return { stem: `A patient ${t}. What is the main risk?`, opts: from(O[k], O), why: w };
  } },
  stoolhcv: { topic: 'viral', dom: 'ap', diff: 2, name: 'Hepatitis C results', make(r) {
    const X = [['reactive', 'detected', 'Current infection'], ['reactive', 'not detected', 'Past infection or a false positive antibody'], ['nonreactive', 'not done', 'No sign of infection'], ['nonreactive', 'detected', 'Early infection, before antibody forms']], x = r.pick(X);
    return { stem: `Hepatitis C antibody: ${x[0]}. HCV RNA: ${x[1]}. What does this mean?`, opts: from(x[2], X.map(y => y[2])), why: 'RNA shows the virus itself. Antibody shows contact at some time and stays after cure.' };
  } },
};
GENS.hcv = GENS.stoolhcv; delete GENS.stoolhcv;

export const generate = (name, seed = newSeed()) => { const g = GENS[name], q = g.make(rng(seed)); return { id: `gen:${name}:${seed}`, gen: name, type: 'mc', topic: g.topic, dom: g.dom, diff: g.diff, ...q }; };
export const fromId = id => { const [, n, s] = id.split(':'); return GENS[n] ? generate(n, +s) : null; };
