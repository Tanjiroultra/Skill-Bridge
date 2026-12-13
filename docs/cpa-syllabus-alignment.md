# C++ lessons and the public CPA syllabus

**Wording rule:** SkillBridge's C++ lessons are *aligned to the public syllabus of the C++ Institute CPA exam (CPA-21-02)*.
They are **not** certified, endorsed or official preparation, and passing the lessons does not predict an exam result.
SkillBridge is not affiliated with the C++ Institute.

**Source (fetched 12 Dec 2026):** <https://cppinstitute.org/cpa> (syllabus section `#syllabus`).
Block names, item counts and weights are the published ones. Objective titles in `prototype/careers/cpp-syllabus-map.js`
are short paraphrases, not the official wording. Check the URL for the exact text.

Data lives in `prototype/careers/cpp-syllabus-map.js` (no page loads it yet). `scripts/test-cpp-syllabus-map.cjs` checks it.

## Lesson labels (24 lessons)

Covered = taught at introductory level. Partial = touched, not the whole objective.

| Lesson | CPA block | Covered | Partial |
|---|---|---|---|
| cpp_basics (values, references) | B3 Functions | B3.2 | B3.4 |
| dsa (binary search) | B1 Types | none | B1.7 |
| debugging (bounds, tests) | B1, B2 | none | B1.7, B1.9, B2.4 |
| cpp_variables | B1 Types | B1.4, B1.6 | B1.2, B1.8, B1.9 |
| cpp_flow | B2 Control | B2.1, B2.3 | none |
| cpp_functions | B3 Functions | B3.1, B3.2, B3.3 | B3.4 |
| cpp_pointers | B4 Pointers | B4.2 | B4.1, B4.4 |
| cpp_oop | B5 Classes | none | B5.1, B5.2, B5.3, B5.7 |
| dsa_collections | B1 Types | none | B1.7 |
| dsa_graphs | B4 Pointers | none | B4.1 |
| 15 other lessons (Git, Java x2, Linux x2, SQL, DB schema, HTTP, testing, modularity, releases, portfolio, interviews, pull requests) | outside CPA | n/a | n/a |

## Honest gaps (not taught anywhere yet)

- B1: operator precedence (B1.1), ternary operator (B1.3), literal forms (B1.5)
- B2: `switch` (B2.2), exception hierarchies (B2.5); `try/catch` is only mentioned
- B3: recursion (B3.5), `main()` rules (B3.6), preprocessor conditionals (B3.7), macros (B3.8)
- B4: pointer arithmetic (B4.3); `delete[]` and manual `new/delete` are shown only as risks
- B5 (29% of the exam, the biggest block, and the weakest): operator overloading, inheritance details, casts, `friend`, namespaces, destructors, `this`
- Rough indicator only: about 39% of the exam's weight is covered or partly covered (partial counts half). Not a pass prediction.

Design note: the lessons deliberately teach modern C++ (smart pointers, composition) over some CPA topics, so a gap is not a defect.
