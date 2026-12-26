# Primer

A free, interactive study guide for the **MB(ASCP)** exam in molecular biology.

**Open it: https://planter50.github.io/primer-mb/**

- **48 lessons** in six rows of eight, like a 48-well plate. They follow the ASCP content guideline revised December 5, 2025.
- **538 written questions** and **48 question generators** that make new numbers and cases every time.
- **About 50 interactive pieces:** gels, amplification and melting curves, Sanger traces, digital PCR droplets, FISH, pedigrees, Levey-Jennings charts, calculators and more.
- **15 bench and patient cases**, **361 flashcards** with spaced review, and reading drills for gels, Ct values, sequences and pipettes.
- **Adaptive practice exam:** 100 questions in 150 minutes, with flags, a calculator, a review at the end and an estimated score on the 100 to 999 scale.
- Reference pages for formulas, genes, methods, numbers, procedures and terms.
- Works offline after the first visit. No sign-up, ads or tracking. Progress stays in your browser.

Primer is a study aid. It is not affiliated with or endorsed by ASCP or the ASCP Board of Certification, and it contains no real exam questions.

## Android test app

A test build for Android 7 or newer is on the [releases page](https://github.com/planter50/primer-mb/releases/tag/android-test).

## Run it on your computer

There is no build step.

    python3 -m http.server 8000

Then open http://localhost:8000.

## Edit the content

Everything you study is plain text in `data/`.

- `data/lessons/u1.txt` to `u6.txt`: lessons
- `data/questions/q1.txt` to `q6.txt`: questions
- `data/cards.txt`, `data/cases.txt`, `data/ref.txt`: flashcards, cases and reference pages

A question looks like this. The first word is the exam area (`sc`, `te`, `op`, `ap`) and the level (1 recall, 2 interpret, 3 problem-solving). `=` marks the right answer, `-` a wrong one and `:` the explanation.

    te2 Which slope shows 100% efficiency on a standard curve?
    = -3.32
    - -1.00
    - -2.32
    - -4.32
    : 10^(1/3.32) - 1 = 1, which is 100%.

After a change, run the checks:

    node tests/validate.mjs

Found a mistake? Please [open an issue](https://github.com/planter50/primer-mb/issues/new).

Fonts: Familjen Grotesk, Source Sans 3 and IBM Plex Mono, under the SIL Open Font License (see `fonts/LICENSES.txt`).
