// Six rows of eight topics, laid out like a 48-well plate. A topic's well is its lesson number.
export const UNITS = [
  ['Molecular science', ['nucleic', 'chrom', 'repl', 'trans', 'protein', 'mut', 'genetics', 'microbe']],
  ['Reagents, extraction and detection', ['enzymes', 'design', 'extract', 'quant', 'gel', 'hyb', 'manip', 'other']],
  ['Amplification and sequencing', ['pcr', 'qpcr', 'pcrvar', 'digital', 'iso', 'sanger', 'ngs', 'bioinf']],
  ['Laboratory operations', ['contam', 'specimen', 'math', 'valid', 'qc', 'trouble', 'regs', 'safety']],
  ['Infectious disease and cancer', ['bact', 'resp', 'sti', 'viral', 'heme', 'lymph', 'solid', 'hered']],
  ['Genetics, identity and drugs', ['recess', 'hemo', 'coag', 'repeat', 'imprint', 'ident', 'engraft', 'pgx']],
];
const SHORT = { nucleic: 'Nucleic acids', chrom: 'Chromosomes', repl: 'Replication', trans: 'Transcription', protein: 'Translation', mut: 'Variants', genetics: 'Inheritance', microbe: 'Microbial genetics', enzymes: 'Enzymes', design: 'Primer design', extract: 'Extraction', quant: 'Quantity and quality', gel: 'Electrophoresis', hyb: 'Hybridization', manip: 'Labels and bisulfite', other: 'Arrays, melting, MALDI', pcr: 'PCR', qpcr: 'Real-time PCR', pcrvar: 'Kinds of PCR', digital: 'Digital PCR', iso: 'Isothermal methods', sanger: 'Sanger and pyro', ngs: 'NGS', bioinf: 'Bioinformatics', contam: 'Contamination', specimen: 'Specimens', math: 'Lab math', valid: 'Validation', qc: 'Quality control', trouble: 'Troubleshooting', regs: 'Regulations', safety: 'Safety', bact: 'Bacteria', resp: 'Respiratory and CNS', sti: 'STI and HPV', viral: 'Viral loads', heme: 'Leukemia', lymph: 'Lymphoma', solid: 'Solid tumors', hered: 'Hereditary cancer', recess: 'CF, HFE, Gaucher', hemo: 'Hemoglobin', coag: 'Clotting', repeat: 'Repeat disorders', imprint: 'Imprinting and DMD', ident: 'Identity', engraft: 'Transplant and HLA', pgx: 'Drug response' };
export const TOPICS = UNITS.flatMap(([unit, ids], u) => ids.map((id, i) => ({ id, unit, u, i, well: 'ABCDEF'[u] + (i + 1), name: SHORT[id] })));
export const topicName = id => SHORT[id] || id;
export const N = TOPICS.length;
export const DOMAINS = {
  sc: { name: 'Molecular science', lo: 20, hi: 25, mid: .22 },
  te: { name: 'Molecular techniques', lo: 30, hi: 35, mid: .33 },
  op: { name: 'Laboratory operations', lo: 15, hi: 20, mid: .15 },
  ap: { name: 'Applications of molecular testing', lo: 30, hi: 35, mid: .30 },
};
