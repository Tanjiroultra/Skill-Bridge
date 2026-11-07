const LESSONS = {
  business: {
    label: 'Business questions and data',
    title: 'Turn a vague request into a question you can answer',
    outcome: 'By the end, you can name a decision, a measure, and a time period for a small business question.',
    blocks: [
      {
        title: 'Start with the decision',
        body: 'A shop owner may ask, “What should I order next month?” First clarify what decision they need to make. A useful analysis question should name what you are comparing, how you will measure it, and the time period.'
      },
      {
        title: 'Choose a measure and state its limits',
        body: 'For example: “Which product had the highest known sales revenue in February?” Revenue for a row is units sold multiplied by the price per unit; add the known row values by product. Revenue is not profit. Missing units mean some rows cannot be included in this total, so state that limit.'
      },
      {
        title: 'A small worked example',
        body: 'Two notebooks sold for BDT 50 each and three pens sold for BDT 20 each. Notebook revenue is 2 × 50 = BDT 100. Pen revenue is 3 × 20 = BDT 60. The notebook product has higher revenue in this tiny example; that alone does not tell us which product is more profitable or what to order next month.'
      }
    ],
    question: 'Which question is specific enough to calculate from sales rows?',
    options: [
      'How is the shop doing?',
      'Which product had the highest known sales revenue in February, and what was the total?',
      'Which product is the best?'
    ],
    answer: 1,
    correct: 'Correct. It names the comparison, the measure, and the time period. You would still report missing values and other limits.',
    incorrect: 'Look for a question that names what to compare, how to measure it, and the time period.',
    task: 'Using the sample orders, write one answerable business question, name the measure and time period, and state one limitation.'
  },
  statistics: {
    label: 'Basic statistical methods',
    title: 'Compare averages without hiding unusual values',
    outcome: 'By the end, you can calculate a mean and median and explain why they can tell different stories.',
    blocks: [
      {
        title: 'Mean and median answer slightly different questions',
        body: 'The mean is the total of the values divided by the number of values. The median is the middle value after sorting; for an even number of values, take the mean of the two middle values. A very large or small value can pull the mean more than the median.'
      },
      {
        title: 'A worked example',
        body: 'For daily sales of BDT 10, 12, 13, and 65, the mean is (10 + 12 + 13 + 65) ÷ 4 = BDT 25. The two middle sorted values are 12 and 13, so the median is BDT 12.5. The unusually high day pulls the mean upward. Neither summary explains why that day was different.'
      },
      {
        title: 'Describe the data you have',
        body: 'When comparing groups, state which rows and dates you included. A difference in a small sample is a description of those rows; it does not prove that one factor caused another or that the same pattern will continue.'
      }
    ],
    question: 'For 10, 12, 13, and 65, which value is less pulled upward by the unusually high 65?',
    options: ['The median, BDT 12.5', 'The mean, BDT 25', 'They are both BDT 25'],
    answer: 0,
    correct: 'Correct. The median uses the two middle sorted values, so the high value has less influence on it.',
    incorrect: 'Sort the values and find the two middle numbers. The mean includes the unusually high value in its total.',
    task: 'For the values 18, 22, 25, and 75, write the mean and median, then explain which better describes a typical day and why.'
  },
  programming: {
    label: 'Programming for data questions',
    title: 'Read a small SQL query one line at a time',
    outcome: 'By the end, you can explain how a query groups rows and totals revenue without silently removing records.',
    blocks: [
      {
        title: 'A query is a repeatable set of instructions',
        body: 'SQL is a language for asking questions of a table. This example groups the sample order rows by product and sums revenue for rows that have a known units value.'
      },
      {
        title: 'Read the query',
        code: 'SELECT product, SUM(units * unit_price_bdt) AS revenue_bdt\nFROM orders\nWHERE units IS NOT NULL\nGROUP BY product\nORDER BY revenue_bdt DESC;'
      },
      {
        title: 'What each part does',
        body: 'SELECT chooses the product and calculation. SUM adds row revenue. FROM names the table. WHERE excludes blank units from this calculation. GROUP BY makes one group per product. ORDER BY sorts the totals from highest to lowest. The query does not remove the repeated order ID; flag it for review and agree how it should be handled.'
      }
    ],
    question: 'Which SQL clause puts rows with blank units outside this calculation?',
    options: ['GROUP BY product', 'WHERE units IS NOT NULL', 'ORDER BY revenue_bdt DESC'],
    answer: 1,
    correct: 'Correct. The WHERE condition filters rows with unknown units from this revenue calculation. Record that choice so the result is explainable.',
    incorrect: 'Find the clause that states a condition a row must satisfy before the calculation.',
    task: 'Using the sample orders, write or annotate a query or spreadsheet formula that totals revenue by product. Explain how you handle blank units and the repeated ID.'
  },
  prepare: {
    label: 'Data preparation and visualization',
    title: 'Make careful choices before you chart',
    outcome: 'By the end, you can document missing and repeated values and choose a chart that fits a comparison.',
    blocks: [
      {
        title: 'Inspect before you clean',
        body: 'The sample orders contain a blank region, a blank units value, and a repeated order ID. A blank can mean “unknown”; it does not automatically mean zero. Keep a note of each issue and the decision you make.'
      },
      {
        title: 'Do not delete a repeated ID without checking',
        body: 'A repeated ID could be a duplicate, a correction, or multiple lines from one order. Check the source definition or ask the data owner. Until then, flag the rows, preserve them, and document the uncertainty. The sample exercise counts each displayed row in its product total.'
      },
      {
        title: 'Choose a chart for the question',
        body: 'A bar chart is a clear first choice for comparing a total across product categories. Label the categories, value, currency, and time period. The chart should show the calculation you actually made, including its missing-value rule.'
      },
      {
        title: 'Build a product summary in a spreadsheet',
        body: 'Work on a copy of the separate practice file so the two assessment cases stay unseen. In this example, product is column D, units is E, unit price is F, and the data rows are 2–13. The first formula keeps a blank units value blank rather than treating it as zero. Put product names in J2:J4, then copy the second formula down to total revenue for each product. Check your spreadsheet’s locale if it expects semicolons instead of commas.',
        code: 'Revenue in G2:\n=IF(E2="","",E2*F2)\n\nProduct total in K2 (product name in J2):\n=SUMIF($D$2:$D$13,J2,$G$2:$G$13)',
        link: {
          href: '../data/sample_orders_practice.csv',
          text: 'Download the separate practice CSV'
        }
      },
      {
        title: 'Check your practice result',
        body: 'For this separate practice file, totals should be Notebook BDT 1,700, Folder BDT 1,440, and Pen BDT 760, so Notebook is highest. Keep both rows with repeated order ID PR-3010 for this exercise and flag them for review. The blank units row stays unknown and is excluded from known revenue; the blank region does not affect the product total.'
      }
    ],
    question: 'What is the safest first response to a repeated order ID when you do not know the data rules?',
    options: ['Delete one row immediately', 'Flag the rows, check the source meaning, and document your decision', 'Replace both IDs with zero'],
    answer: 1,
    correct: 'Correct. Investigate the meaning before changing the data, and keep a record of the decision.',
    incorrect: 'The ID alone does not tell you whether one row is wrong. Check the data definition before deleting or changing values.',
    task: 'Using the separate practice CSV, build a product revenue table and bar chart. Note how you handled the blank region, blank units, and repeated ID, then write one finding and one limitation.'
  }
};

const EVIDENCE_KEY = 'skillbridge.practice.evidence.v1';
const skillId = new URLSearchParams(window.location.search).get('skill');
const lesson = Object.hasOwn(LESSONS, skillId) ? LESSONS[skillId] : null;
const lessonPage = document.querySelector('#lesson-page');
const notFound = document.querySelector('#lesson-not-found');
const contentRoot = document.querySelector('#lesson-content');
const optionsRoot = document.querySelector('#lesson-options');
const feedback = document.querySelector('#lesson-feedback');
const evidenceInput = document.querySelector('#work-evidence');
const saveStatus = document.querySelector('#save-status');
const downloadEvidenceButton = document.querySelector('#download-evidence');
const deleteEvidenceButton = document.querySelector('#delete-evidence');

function readEvidence() {
  try {
    const saved = JSON.parse(localStorage.getItem(EVIDENCE_KEY) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

function updateDownloadState() {
  downloadEvidenceButton.disabled = evidenceInput.value.trim().length === 0;
}

function updateDeleteState() {
  deleteEvidenceButton.disabled = !Object.hasOwn(readEvidence(), skillId);
}

function downloadEvidence() {
  if (!lesson) return;
  const text = evidenceInput.value.trim();
  if (!text) {
    saveStatus.textContent = 'Write a few notes about your work before downloading.';
    updateDownloadState();
    return;
  }

  const markdown = [
    '# SkillBridge work sample',
    '',
    `**Practice area:** ${lesson.label}`,
    `**Downloaded:** ${new Date().toISOString()}`,
    '',
    '## Practice task',
    '',
    lesson.task,
    '',
    '## Learner notes',
    '',
    text,
    '',
    '---',
    '',
    'This is a learner-created practice sample. SkillBridge has not assessed or certified this work and does not determine job readiness.'
  ].join('\n');

  const file = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const objectUrl = URL.createObjectURL(file);
  const downloadLink = document.createElement('a');
  downloadLink.href = objectUrl;
  downloadLink.download = `skillbridge-${skillId}-work-sample.md`;
  downloadLink.hidden = true;
  document.body.append(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  saveStatus.textContent = 'Downloaded a copy to this device. Review it for personal or confidential details before sharing.';
}

function deleteSavedEvidence() {
  if (!lesson) return;
  const evidence = readEvidence();
  if (!Object.hasOwn(evidence, skillId)) {
    evidenceInput.value = '';
    updateDownloadState();
    updateDeleteState();
    saveStatus.textContent = 'There is no saved note for this lesson.';
    return;
  }

  delete evidence[skillId];
  try {
    if (Object.keys(evidence).length === 0) localStorage.removeItem(EVIDENCE_KEY);
    else localStorage.setItem(EVIDENCE_KEY, JSON.stringify(evidence));
    evidenceInput.value = '';
    updateDownloadState();
    updateDeleteState();
    saveStatus.textContent = 'Saved note for this lesson deleted from this browser.';
  } catch {
    saveStatus.textContent = 'This browser could not remove the saved note. Use browser site-data settings if you need to erase it.';
  }
}

function renderLesson() {
  if (!lesson) {
    notFound.hidden = false;
    return;
  }

  lessonPage.hidden = false;
  document.title = `${lesson.label} — SkillBridge`;
  document.querySelector('#lesson-skill-label').textContent = lesson.label;
  document.querySelector('#lesson-title').textContent = lesson.title;
  document.querySelector('#lesson-outcome').textContent = lesson.outcome;
  document.querySelector('#lesson-task-prompt').textContent = lesson.task;
  document.querySelector('#lesson-question').textContent = lesson.question;

  for (const block of lesson.blocks) {
    const section = document.createElement('section');
    section.className = 'lesson-block';
    const heading = document.createElement('h3');
    heading.textContent = block.title;
    section.append(heading);

    if (block.body) {
      const paragraph = document.createElement('p');
      paragraph.textContent = block.body;
      section.append(paragraph);
    }
    if (block.code) {
      const code = document.createElement('pre');
      code.textContent = block.code;
      section.append(code);
    }
    if (block.link) {
      const link = document.createElement('a');
      link.className = 'lesson-link';
      link.href = block.link.href;
      link.download = '';
      link.textContent = block.link.text;
      section.append(link);
    }
    contentRoot.append(section);
  }

  lesson.options.forEach((option, index) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'lesson-answer';
    input.value = String(index);
    const text = document.createElement('span');
    text.textContent = option;
    label.append(input, text);
    optionsRoot.append(label);
  });

  const saved = readEvidence()[skillId];
  if (typeof saved?.text === 'string') {
    evidenceInput.value = saved.text;
    saveStatus.textContent = `A saved work sample from ${new Date(saved.savedAt).toLocaleString()} is loaded in this browser.`;
  }
  updateDownloadState();
  updateDeleteState();
}

document.querySelector('#check-answer').addEventListener('click', () => {
  const selected = document.querySelector('input[name="lesson-answer"]:checked');
  if (!selected) {
    feedback.textContent = 'Choose an answer first.';
    return;
  }
  feedback.textContent = Number(selected.value) === lesson.answer ? lesson.correct : lesson.incorrect;
});

document.querySelector('#save-evidence').addEventListener('click', () => {
  if (!lesson) return;
  const text = evidenceInput.value.trim();
  if (!text) {
    saveStatus.textContent = 'Write a few notes about your work before saving.';
    return;
  }

  const evidence = readEvidence();
  evidence[skillId] = { text, savedAt: new Date().toISOString() };
  try {
    localStorage.setItem(EVIDENCE_KEY, JSON.stringify(evidence));
    saveStatus.textContent = 'Saved in this browser. Revisit this lesson on the same browser to continue editing your work sample.';
    updateDeleteState();
  } catch {
    saveStatus.textContent = 'This browser could not save the note. Copy your work somewhere private before closing the page.';
  }
});

evidenceInput.addEventListener('input', updateDownloadState);
downloadEvidenceButton.addEventListener('click', downloadEvidence);
deleteEvidenceButton.addEventListener('click', deleteSavedEvidence);

renderLesson();
