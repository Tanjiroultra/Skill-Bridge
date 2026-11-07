const SKILLS = [
  {
    id: 'business',
    name: 'Work with business questions and data',
    shortName: 'Business data',
    description: 'Connect a data question to the decision someone needs to make.',
    sourceSkill: 'Work with Business Domain and Data',
    task: {
      title: 'Turn a request into a clear question',
      detail: 'Using the sample orders, write three questions a shop owner could answer. Choose one measure, explain how you would calculate it, and name one limitation in the data.',
      proof: 'A one-page analysis brief with a question, measure, and limitation.'
    }
  },
  {
    id: 'statistics',
    name: 'Apply basic statistical methods',
    shortName: 'Statistics',
    description: 'Summarize data and explain what a comparison can—and cannot—tell you.',
    sourceSkill: 'Apply Statistical Methods',
    task: {
      title: 'Summarize and compare sales',
      detail: 'Calculate total and average order value by region. Compare the averages and write two sentences that separate what the sample shows from what it cannot prove.',
      proof: 'A small table of calculations and a short interpretation.'
    }
  },
  {
    id: 'programming',
    name: 'Use code to answer a data question',
    shortName: 'Programming',
    description: 'Use a repeatable query or script instead of doing every step by hand.',
    sourceSkill: 'Apply Programming Skills for Data Science',
    task: {
      title: 'Answer one question with a query or script',
      detail: 'Find which product has the highest total revenue in the sample. Count each displayed row, flag the repeated ID for review, and explain how you handled the missing units value.',
      proof: 'A saved SQL query, spreadsheet formula, or short Python script with the result.'
    }
  },
  {
    id: 'prepare',
    name: 'Prepare and visualize data',
    shortName: 'Data preparation',
    description: 'Notice data-quality issues, make a careful cleaning choice, and show the result clearly.',
    sourceSkill: 'Prepare and Visualize Data',
    task: {
      title: 'Clean a small dataset and tell its story',
      detail: 'Find the repeated order ID, missing region, and blank units in the sample. Record how you handled each, then make one chart that answers a business question.',
      proof: 'A cleaned copy, a short note about your choices, and one labeled chart.'
    }
  }
];

const RATING_LEVELS = [
  { value: 0, title: 'Not tried', detail: 'yet' },
  { value: 1, title: 'Learning', detail: 'the basics' },
  { value: 2, title: 'Can do', detail: 'with help' },
  { value: 3, title: 'Can show', detail: 'my work' }
];

const CASES = {
  baseline: { product: 'tea', revenue: 1710, dataQuality: 'review', chart: 'bar' },
  followup: { product: 'mango', revenue: 2640, dataQuality: 'review', chart: 'bar' }
};

const BASELINE_KEY = 'skillbridge.prototype.baseline.v2';
const SKILL_LABELS = ['Product', 'Calculation', 'Data quality', 'Chart choice'];
let sessionBaseline = null;

const skillsList = document.querySelector('#skills-list');
const planOutput = document.querySelector('#plan-output');
const formMessage = document.querySelector('#form-message');
const comparisonOutput = document.querySelector('#comparison-output');
const taskComparisonOutput = document.querySelector('#task-comparison-output');
const followupModule = document.querySelector('#followup-module');
const followupAssessmentWrap = document.querySelector('#followup-assessment-wrap');
const followupMessage = document.querySelector('#followup-message');

function renderSkills() {
  skillsList.innerHTML = SKILLS.map((skill, index) => `
    <article class="skill-card">
      <div class="skill-title">
        <span class="skill-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
        <div>
          <h3>${skill.name}</h3>
          <p>${skill.description}</p>
        </div>
      </div>
      <fieldset class="rating-options">
        <legend class="sr-only">Choose your current level for ${skill.name}</legend>
        ${RATING_LEVELS.map(level => `
          <label class="rating-option">
            <input type="radio" name="${skill.id}" value="${level.value}" />
            <span><strong>${level.title}</strong><small>${level.detail}</small></span>
          </label>
        `).join('')}
      </fieldset>
    </article>
  `).join('');
}

function getRatings() {
  const ratings = {};
  const missing = [];

  for (const skill of SKILLS) {
    const selected = document.querySelector(`input[name="${skill.id}"]:checked`);
    if (!selected) missing.push(skill.shortName);
    else ratings[skill.id] = Number(selected.value);
  }

  return { ratings, missing };
}

function isValidBaseline(value) {
  return Boolean(
    value?.ratings &&
    SKILLS.every(skill => [0, 1, 2, 3].includes(Number(value.ratings[skill.id]))) &&
    Number.isInteger(value.baselineTask?.score) &&
    value.baselineTask.score >= 0 &&
    value.baselineTask.score <= 4 &&
    value.baselineTask.answers
  );
}

function readBaseline() {
  try {
    const value = localStorage.getItem(BASELINE_KEY);
    if (!value) return sessionBaseline;
    const parsed = JSON.parse(value);
    return isValidBaseline(parsed) ? parsed : sessionBaseline;
  } catch {
    return sessionBaseline;
  }
}

function persistBaseline(baseline) {
  sessionBaseline = baseline;
  try {
    localStorage.setItem(BASELINE_KEY, JSON.stringify(baseline));
    return true;
  } catch {
    return false;
  }
}

function saveBaseline(ratings, baselineTask) {
  const baseline = {
    ratings,
    baselineTask,
    followupTask: null,
    savedAt: new Date().toISOString()
  };
  return { baseline, persisted: persistBaseline(baseline) };
}

function setRatings(ratings) {
  for (const skill of SKILLS) {
    const input = document.querySelector(`input[name="${skill.id}"][value="${ratings[skill.id]}"]`);
    if (input) input.checked = true;
  }
}

function setAssessmentAnswers(stage, answers) {
  const form = document.querySelector(`#${stage}-assessment`);
  if (!form || !answers) return;

  for (const [answerKey, inputName] of Object.entries({
    product: 'product',
    dataQuality: 'data-quality',
    chart: 'chart'
  })) {
    const input = form.querySelector(`input[name="${inputName}"][value="${answers[answerKey]}"]`);
    if (input) input.checked = true;
  }

  const revenue = form.querySelector('input[name="revenue"]');
  if (revenue) revenue.value = answers.revenue ?? '';
}

function setAssessmentReadOnly(stage, isReadOnly) {
  document.querySelectorAll(`#${stage}-assessment input`).forEach(input => {
    input.disabled = isReadOnly;
  });
}

function getAssessmentAnswers(stage) {
  const form = document.querySelector(`#${stage}-assessment`);
  const selected = name => form.querySelector(`input[name="${name}"]:checked`)?.value ?? '';
  return {
    product: selected('product'),
    revenue: form.querySelector('input[name="revenue"]').value.trim(),
    dataQuality: selected('data-quality'),
    chart: selected('chart')
  };
}

function scoreAssessment(stage) {
  const answers = getAssessmentAnswers(stage);
  const missing = [];
  if (!answers.product) missing.push('the product answer');
  if (!answers.revenue) missing.push('the revenue calculation');
  if (!answers.dataQuality) missing.push('the data-quality choice');
  if (!answers.chart) missing.push('the chart choice');
  if (missing.length) return { answers, missing };

  const correct = CASES[stage];
  const points = {
    product: answers.product === correct.product,
    calculation: Number(answers.revenue) === correct.revenue,
    dataQuality: answers.dataQuality === correct.dataQuality,
    chart: answers.chart === correct.chart
  };
  return {
    answers,
    points,
    score: Object.values(points).filter(Boolean).length,
    completedAt: new Date().toISOString()
  };
}

function makePlan(ratings) {
  const rankedSkills = SKILLS
    .map(skill => ({ ...skill, rating: ratings[skill.id] }))
    .sort((a, b) => a.rating - b.rating);

  const needsPractice = rankedSkills.filter(skill => skill.rating < 3).slice(0, 3);
  const selectedSkills = needsPractice.length ? needsPractice : rankedSkills.slice(0, 2);
  const stretchMode = needsPractice.length === 0;

  const steps = selectedSkills.map((skill, index) => {
    const task = stretchMode
      ? {
          title: `Create a stronger example: ${skill.shortName.toLowerCase()}`,
          detail: `Choose a new question in ${skill.shortName.toLowerCase()}, complete it independently, and ask someone to review your explanation and choices.`,
          proof: 'A concise work sample plus one round of reviewer feedback.'
        }
      : skill.task;

    return `
      <article class="plan-step">
        <span class="plan-day">DAY ${index * 2 + 1}</span>
        <div>
          <h4>${task.title}</h4>
          <p>${task.detail}</p>
          <span class="deliverable">Proof to keep: ${task.proof}</span>
          <a class="lesson-link" href="lesson.html?skill=${skill.id}">Open guided lesson <span aria-hidden="true">→</span></a>
        </div>
      </article>
    `;
  }).join('');

  const summary = stretchMode
    ? 'You marked every area as something you can show. Use these stretch tasks to make your examples more specific and easier for another person to review.'
    : `Start with ${selectedSkills.map(skill => skill.shortName.toLowerCase()).join(', ')}. These are the areas you rated as needing the most practice.`;

  planOutput.innerHTML = `
    <div class="plan-summary">
      <div>
        <h3>${stretchMode ? 'A stretch path for your next sprint' : 'A focused 5-day practice sprint'}</h3>
        <p>${summary}</p>
      </div>
      <span class="plan-length">${selectedSkills.length} tasks</span>
    </div>
    <div class="plan-steps">${steps}</div>
    <p class="plan-footnote">Suggested from your self-ratings with local rules. It is not an AI-generated or job-market-verified recommendation.</p>
  `;
}

function renderTaskComparison() {
  const baseline = readBaseline();
  if (!baseline) {
    taskComparisonOutput.innerHTML = '<div class="comparison-card"><strong>No case check saved yet</strong><p>Answer the starting case questions and build your first plan to save a baseline.</p></div>';
    return;
  }

  const first = baseline.baselineTask;
  const followup = baseline.followupTask;
  const points = first.points ?? {};
  const pointChips = SKILL_LABELS.map((label, index) => {
    const key = ['product', 'calculation', 'dataQuality', 'chart'][index];
    const mark = points[key] ? '✓' : '○';
    return `<span>${mark} ${label}</span>`;
  }).join('');
  const firstFeedback = renderCriterionFeedback('baseline', points, 'Starting-case answer feedback');

  if (!followup) {
    taskComparisonOutput.innerHTML = `
      <div class="task-score-card">
        <div class="task-score-title"><strong>Starting case-check score: ${first.score}/4</strong><span class="parallel-badge">Four answer checks</span></div>
        <div class="task-score-points">${pointChips}</div>
        ${firstFeedback}
        <p>After completing at least one practice task, take the second case to answer the same four types of questions.</p>
        <p class="task-score-detail">This score describes one synthetic practice case. It is not a validated hiring or job-readiness assessment.</p>
      </div>
    `;
    return;
  }

  const delta = followup.score - first.score;
  const deltaLabel = delta > 0 ? `+${delta} point${delta === 1 ? '' : 's'}` : `${delta} points`;
  const deltaClass = delta < 0 ? 'task-score-delta down' : 'task-score-delta';
  const followupChips = SKILL_LABELS.map((label, index) => {
    const key = ['product', 'calculation', 'dataQuality', 'chart'][index];
    const mark = followup.points?.[key] ? '✓' : '○';
    return `<span>${mark} ${label}</span>`;
  }).join('');
  const followupFeedback = renderCriterionFeedback('followup', followup.points ?? {}, 'Follow-up answer feedback');

  taskComparisonOutput.innerHTML = `
    <div class="task-score-card">
      <div class="task-score-title"><strong>Case-check scores: ${first.score}/4 → ${followup.score}/4</strong><span class="${deltaClass}">${deltaLabel}</span></div>
      <section class="task-case-review">
        <p class="task-case-title"><strong>Starting case · ${first.score}/4</strong></p>
        <div class="task-score-points">${pointChips}</div>
        ${firstFeedback}
      </section>
      <section class="task-case-review">
        <p class="task-case-title"><strong>Follow-up case · ${followup.score}/4</strong></p>
        <div class="task-score-points">${followupChips}</div>
        ${followupFeedback}
      </section>
      <p class="task-score-detail">These synthetic cases use the same four check types but have not been reviewed for equal difficulty. This comparison is not a job-readiness measure and does not show that practice caused a change.</p>
    </div>
  `;
}

function renderCriterionFeedback(stage, points, heading) {
  const correct = CASES[stage];
  const product = correct.product[0].toUpperCase() + correct.product.slice(1);
  const revenue = correct.revenue.toLocaleString('en-US');
  const criteria = [
    {
      key: 'product',
      label: 'Product result',
      passed: `Correct: ${product} has the highest total revenue among rows with known units.`,
      missed: `Expected: ${product}. Group the known-unit rows by product and compare each product's revenue total.`,
      lessonSkill: 'business',
      lessonLabel: 'Practice comparing product totals',
      lessonLimit: 'This check tests the selected result, not how you frame a business question.'
    },
    {
      key: 'calculation',
      label: 'Revenue calculation',
      passed: `Correct: BDT ${revenue}. Multiply units by unit price for each ${product} row with known units, then add those amounts. The blank-units row is excluded; count the repeated-ID row as shown and flag it separately for review.`,
      missed: `Expected: BDT ${revenue}. Multiply units by unit price for each ${product} row with known units, then add those amounts. The blank-units row is excluded; count the repeated-ID row as shown and flag it separately for review.`,
      lessonSkill: 'programming',
      lessonLabel: 'See a grouped-revenue SQL example',
      lessonLimit: 'This check tests the final number, not your SQL or calculation method.'
    },
    {
      key: 'dataQuality',
      label: 'Data quality',
      passed: 'Good choice: flag and review the blank region and repeated order ID, then document the decision before analyzing affected fields.',
      missed: 'Expected: flag and review the blank region and repeated order ID, then document the decision. Do not silently delete or fill values before checking them.',
      lessonSkill: 'prepare',
      lessonLabel: 'Practice reviewing missing and repeated values',
      lessonLimit: 'This check tests your choice, not a completed data-cleaning artifact.'
    },
    {
      key: 'chart',
      label: 'Chart choice',
      passed: 'Correct: a bar chart is a clear first choice for comparing revenue across product categories.',
      missed: 'Expected: a bar chart. It makes the revenue totals for separate product categories easy to compare.',
      lessonSkill: 'prepare',
      lessonLabel: 'Practice choosing and labeling a chart',
      lessonLimit: 'This check tests chart choice, not a finished chart.'
    }
  ];

  const items = criteria.map(criterion => {
    const passed = points[criterion.key] === true;
    const detail = passed ? criterion.passed : criterion.missed;
    const practiceLink = passed ? '' : `<a class="task-feedback-link" href="lesson.html?skill=${criterion.lessonSkill}">${criterion.lessonLabel} →</a><p class="task-feedback-limit">${criterion.lessonLimit}</p>`;
    return `<li class="task-feedback-item ${passed ? 'met' : 'review'}"><strong>${criterion.label} · ${passed ? 'Correct' : 'Review'}</strong><p>${detail}</p>${practiceLink}</li>`;
  }).join('');

  return `<section class="task-feedback" aria-label="${heading}"><h4>${heading}</h4><ul class="task-feedback-list">${items}</ul></section>`;
}

function handleBuildPlan() {
  const { ratings, missing } = getRatings();
  if (missing.length) {
    formMessage.textContent = `Choose a level for each area first: ${missing.join(', ')}.`;
    return;
  }

  let baseline = readBaseline();
  if (!baseline) {
    const attempt = scoreAssessment('baseline');
    if (attempt.missing?.length) {
      formMessage.textContent = `Complete the starting case first: ${attempt.missing.join(', ')}.`;
      return;
    }

    const result = saveBaseline(ratings, attempt);
    baseline = result.baseline;
    setAssessmentReadOnly('baseline', true);
    formMessage.textContent = result.persisted
      ? `Starting case scored ${attempt.score}/4. Baseline saved in this browser; your plan is ready.`
      : `Starting case scored ${attempt.score}/4. Baseline saved for this session; your plan is ready.`;
  } else {
    formMessage.textContent = 'Practice path updated from your current ratings. Your original baseline is unchanged.';
  }

  makePlan(ratings);
  followupModule.hidden = false;
  renderTaskComparison();
}

function handleOpenFollowup() {
  const checkbox = document.querySelector('#practice-completed');
  if (!checkbox.checked) {
    followupMessage.textContent = 'Complete at least one practice task before opening the follow-up case.';
    return;
  }

  followupMessage.textContent = '';
  followupAssessmentWrap.hidden = false;
  const baseline = readBaseline();
  if (baseline?.followupTask) {
    setAssessmentAnswers('followup', baseline.followupTask.answers);
    setAssessmentReadOnly('followup', true);
    document.querySelector('#submit-followup').disabled = true;
    followupMessage.textContent = `Your saved follow-up score is ${baseline.followupTask.score}/4. Clear the baseline to start a new comparison.`;
  }
}

function handleSubmitFollowup() {
  const attempt = scoreAssessment('followup');
  if (attempt.missing?.length) {
    followupMessage.textContent = `Complete the follow-up case first: ${attempt.missing.join(', ')}.`;
    return;
  }

  const baseline = readBaseline();
  if (!baseline) {
    followupMessage.textContent = 'No starting score is saved. Clear the page and complete the starting case first.';
    return;
  }

  if (baseline.followupTask) {
    followupMessage.textContent = 'A follow-up score is already saved for this baseline. Clear it to start another practice cycle.';
    return;
  }

  baseline.followupTask = attempt;
  const persisted = persistBaseline(baseline);
  setAssessmentReadOnly('followup', true);
  document.querySelector('#submit-followup').disabled = true;
  followupMessage.textContent = persisted
    ? `Follow-up case scored ${attempt.score}/4 and saved in this browser.`
    : `Follow-up case scored ${attempt.score}/4 and saved for this session.`;
  renderTaskComparison();
}

function levelLabel(value) {
  return RATING_LEVELS.find(level => level.value === value)?.title ?? 'Not rated';
}

function handleCompare() {
  const baseline = readBaseline();
  if (!baseline) {
    comparisonOutput.innerHTML = '<div class="comparison-card"><strong>No baseline saved yet</strong><p>Rate the skill areas, complete the starting case, and build your first plan to save a baseline.</p></div>';
    return;
  }

  const { ratings, missing } = getRatings();
  if (missing.length) {
    comparisonOutput.innerHTML = `<div class="comparison-card"><strong>Finish your check-in</strong><p>Choose a current level for: ${missing.join(', ')}.</p></div>`;
    return;
  }

  const changes = SKILLS.map(skill => ({
    skill,
    before: Number(baseline.ratings[skill.id]),
    now: ratings[skill.id],
    difference: ratings[skill.id] - Number(baseline.ratings[skill.id])
  }));

  const chips = changes.map(change => {
    const label = change.difference > 0
      ? `↑ ${change.skill.shortName}: ${change.difference} level${change.difference === 1 ? '' : 's'}`
      : change.difference < 0
        ? `↓ ${change.skill.shortName}: ${Math.abs(change.difference)} level${change.difference === -1 ? '' : 's'}`
        : `· ${change.skill.shortName}: no change`;
    const className = change.difference < 0 ? 'comparison-chip negative' : 'comparison-chip';
    return `<span class="${className}">${label}</span>`;
  }).join('');

  comparisonOutput.innerHTML = `
    <div class="comparison-card">
      <strong>Self-assessment change since your baseline</strong>
      <p>Each level is your own rating: ${changes.map(change => `${change.skill.shortName} ${levelLabel(change.before)} → ${levelLabel(change.now)}`).join(' · ')}.</p>
      <div class="comparison-list">${chips}</div>
      <p class="comparison-caveat">This is a self-report comparison. The case-check comparison above records four fixed answers for each synthetic case.</p>
    </div>
  `;
}

function handleClearBaseline() {
  sessionBaseline = null;
  try {
    localStorage.removeItem(BASELINE_KEY);
  } catch {
    // The session baseline has already been cleared if persistent storage is unavailable.
  }

  setAssessmentReadOnly('baseline', false);
  setAssessmentReadOnly('followup', false);
  document.querySelector('#baseline-assessment').reset();
  document.querySelector('#followup-assessment').reset();
  document.querySelector('#followup-assessment-wrap').hidden = true;
  document.querySelector('#followup-module').hidden = true;
  document.querySelector('#practice-completed').checked = false;
  document.querySelector('#open-followup').disabled = true;
  document.querySelector('#submit-followup').disabled = false;
  followupMessage.textContent = '';
  comparisonOutput.innerHTML = '<div class="comparison-card"><strong>Baseline cleared</strong><p>Your current ratings remain on screen, but the saved task comparison was removed from this browser.</p></div>';
  taskComparisonOutput.innerHTML = '<div class="comparison-card"><strong>Baseline cleared</strong><p>Complete a new starting case to begin another comparison.</p></div>';
  formMessage.textContent = 'Saved baseline cleared. Complete a new starting case to build another plan.';
}

renderSkills();
const existingBaseline = readBaseline();
if (existingBaseline) {
  setRatings(existingBaseline.ratings);
  setAssessmentAnswers('baseline', existingBaseline.baselineTask.answers);
  setAssessmentReadOnly('baseline', true);
  formMessage.textContent = 'Saved baseline loaded. Update your skill ratings after practice, then compare.';
  makePlan(existingBaseline.ratings);
  followupModule.hidden = false;
  renderTaskComparison();
  if (existingBaseline.followupTask) {
    setAssessmentAnswers('followup', existingBaseline.followupTask.answers);
    setAssessmentReadOnly('followup', true);
    followupAssessmentWrap.hidden = false;
    document.querySelector('#submit-followup').disabled = true;
    followupMessage.textContent = `Saved follow-up score: ${existingBaseline.followupTask.score}/4.`;
  }
} else {
  renderTaskComparison();
}

document.querySelector('#baseline-assessment').addEventListener('submit', event => event.preventDefault());
document.querySelector('#followup-assessment').addEventListener('submit', event => event.preventDefault());
document.querySelector('#build-plan').addEventListener('click', handleBuildPlan);
document.querySelector('#compare-progress').addEventListener('click', handleCompare);
document.querySelector('#clear-baseline').addEventListener('click', handleClearBaseline);
document.querySelector('#practice-completed').addEventListener('change', event => {
  document.querySelector('#open-followup').disabled = !event.target.checked;
});
document.querySelector('#open-followup').addEventListener('click', handleOpenFollowup);
document.querySelector('#submit-followup').addEventListener('click', handleSubmitFollowup);
