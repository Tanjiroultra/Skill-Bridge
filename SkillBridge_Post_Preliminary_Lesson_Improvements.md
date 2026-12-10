# SkillBridge — Post-Preliminary Lesson Design Backlog

**Decision (19 November 2026):** Freeze the application until the preliminary submission is complete. Do not implement these changes before submission unless an essential issue requires it. Resume the priorities below after the deadline.

## Why these changes matter

SkillBridge must help learners **understand and overcome diagnosed skill gaps**, not merely display explanations or generate exercises. Learners should see the problem they are trying to solve, understand it through targeted examples, then demonstrate independent practical skill.

## Prioritized lesson design improvements

1. **Start every lesson with a brief, ungraded “Think First” question.** Pose a practical scenario before revealing the explanation, so learners know *why* the topic matters. Let them make a prediction without penalty.
2. **Use simple, prerequisite-aware examples.** Teach the targeted concept with the simplest syntax learners are likely to know. Avoid unrelated complexity (e.g., function parameters, `const`, references, `std::` qualifiers) when teaching elementary vector indexing. Add advanced versions only after comprehension.
3. **Provide multiple detailed worked examples when needed.** For difficult concepts, aim for about three varied examples—not a mandatory count for every lesson. Include different boundary cases, such as a three-element vector, a one-element vector, and an empty vector.
4. **Show the execution step by step.** Use iteration tables with loop counter, attempted access, expected result, and validity. Explicitly show each valid step and exactly where a bug occurs.
5. **Contrast incorrect and corrected implementations.** Make the bug, its cause, and the specific fix clear. Explain consequences precisely (e.g., out-of-bounds `operator[]` is undefined behavior, not necessarily a crash).
6. **Build toward an independent check and practical task.** Flow: Think First -> Problem -> Plain-language explanation -> Worked examples -> Step-by-step execution -> Fix -> Knowledge check -> Independent exercise -> Feedback.
7. **Adapt depth to competency and confidence evidence.** Learners struggling substantially receive several examples and detailed execution traces; partially confident learners receive fewer examples with guided practice; stronger learners can skip elementary repetition and attempt harder tasks. Do not overclaim mastery from a small quiz.
8. **Later: add interactive visualizations.** For loops/indexing, let learners step through iterations, highlight current indices, and compare `i < nums.size()` with `i <= nums.size()`. This is explicitly deferred until after the preliminary deadline.

## Specific C++ indexing teaching example

- `vector<int> nums = {10, 20, 30};` has size 3 and valid indices 0, 1, 2. `nums[3]` is invalid.
- Wrong pattern: `for (size_t i = 0; i <= nums.size(); ++i)` — performs an extra iteration for a nonempty vector.
- Correct pattern: `for (size_t i = 0; i < nums.size(); ++i)` — works for empty and nonempty vectors.
- Avoid suggesting `i <= nums.size() - 1` as a general fix: for an empty vector `size()` is unsigned, and subtracting 1 underflows/wraps.
- For the first explanation, prefer a simple `main()` and inline vector. Introduce function signatures and passing containers later.

## After-submission follow-through

Revisit the four existing guided lessons individually. Improve pedagogy without breaking the diagnostic topic mapping, learning tree navigation, localStorage progress, saved work, AI exercise generation/review, or the legacy Data Analyst view. Validate with actual novice learners when possible and check whether examples improve transfer to new practical tasks rather than memorization.

**Do not implement as part of the current preliminary submission freeze.**
