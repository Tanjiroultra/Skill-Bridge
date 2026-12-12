import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { reviewCppCode } from "./services/cpp-review.mjs";
import { generateCppPlan } from "./services/cpp-ai.mjs";
import { getCppTutorHelp } from './services/cpp-tutor.mjs';
import { conversationalTutor } from './services/cpp-tutor-chat.mjs';
import { createAiLimits } from './services/ai-limits.mjs';
import { logCppAiFailure } from './services/ai-diagnostics.mjs';
import { createAiConnectivityProbe } from './services/ai-connectivity-probe.mjs';
import {careerGuide} from './services/career-guide.mjs';

const PROJECT_DIR = path.dirname(fileURLToPath(import.meta.url));
const STATIC_DIR = path.join(PROJECT_DIR, 'prototype');
const DATA_DIR = path.join(PROJECT_DIR, 'data');
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || (process.env.RENDER === 'true' || process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
if (!Number.isInteger(PORT) || PORT < 0 || PORT > 65535) throw new Error('PORT must be a valid TCP port.');
const aiLimits = createAiLimits();
const runAiConnectivityProbe = createAiConnectivityProbe();
const DEFAULT_MODEL = 'gpt-6-luna';
const GROQ_DEFAULT_MODEL = 'openai/gpt-oss-120b';
const BODY_LIMIT = 16384;

const SKILLS = [
  {
    id: 'business',
    name: 'Work with business questions and data',
    description: 'Connect a data question to the decision someone needs to make.',
    task: 'Use the sample orders to write a business question, choose a measure, and name a data limitation.'
  },
  {
    id: 'statistics',
    name: 'Apply basic statistical methods',
    description: 'Summarize data and explain what a comparison can and cannot tell you.',
    task: 'Calculate totals and averages, compare them, and explain what the sample cannot prove.'
  },
  {
    id: 'programming',
    name: 'Use code to answer a data question',
    description: 'Use a repeatable query or script instead of doing every step by hand.',
    task: 'Find the top product by revenue and document how you handled missing units and a repeated ID.'
  },
  {
    id: 'prepare',
    name: 'Prepare and visualize data',
    description: 'Notice data-quality issues, make a careful cleaning choice, and show the result clearly.',
    task: 'Review missing and repeated values, record your handling, and make a labeled chart.'
  }
];

const PLAN_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    summary: { type: 'string' },
    tasks: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          skill_id: { type: 'string', enum: SKILLS.map(skill => skill.id) },
          title: { type: 'string' },
          detail: { type: 'string' },
          proof: { type: 'string' }
        },
        required: ['skill_id', 'title', 'detail', 'proof']
      }
    }
  },
  required: ['summary', 'tasks']
};

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(JSON.stringify(body));
}

function sendAiError(response, error) {
  const status = [400, 413, 429, 503].includes(error.statusCode) ? error.statusCode : 502;
  if (error.demoLimit && error.retryAfter) response.setHeader('Retry-After', String(error.retryAfter));
  // Never echo/log raw provider, network, credential or learner-submission errors.
  const message = error.demoLimit || status === 400 || status === 413
    ? error.message : 'AI is temporarily unavailable. Your saved work is unchanged. Please try again later.';
  sendJson(response, status, { error: message });
}

async function readRequestJson(request, limit = BODY_LIMIT) {
  const chunks = [];
  let byteCount = 0;

  for await (const chunk of request) {
    byteCount += chunk.length;
    if (byteCount > limit) throw Object.assign(new Error('Request is too large.'), { statusCode: 413 });
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('Send a valid JSON request.'), { statusCode: 400 });
  }
}

function validateRatings(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const allowed = new Set(SKILLS.map(skill => skill.id));
  const keys = Object.keys(value);
  return keys.length === SKILLS.length &&
    keys.every(key => allowed.has(key)) &&
    SKILLS.every(skill => Number.isInteger(value[skill.id]) && value[skill.id] >= 0 && value[skill.id] <= 3);
}

function readOutputText(responseBody) {
  const parts = [];
  for (const item of responseBody.output || []) {
    if (item.type !== 'message') continue;
    for (const content of item.content || []) {
      if (content.type === 'refusal') throw new Error('The model declined to create this plan.');
      if (content.type === 'output_text' && typeof content.text === 'string') parts.push(content.text);
    }
  }
  return parts.join('\n').trim();
}

function validatePlan(plan, ratings) {
  if (!plan || typeof plan !== 'object' || typeof plan.summary !== 'string' || !Array.isArray(plan.tasks)) return false;
  if (plan.summary.length > 1000 || plan.tasks.length < 1 || plan.tasks.length > 3) return false;

  const ids = new Set();
  for (const task of plan.tasks) {
    if (!task || !SKILLS.some(skill => skill.id === task.skill_id)) return false;
    if (ids.has(task.skill_id)) return false;
    if (typeof task.title !== 'string' || task.title.length > 160) return false;
    if (typeof task.detail !== 'string' || task.detail.length > 700) return false;
    if (typeof task.proof !== 'string' || task.proof.length > 300) return false;
    if (SKILLS.some(skill => ratings[skill.id] < 3) && ratings[task.skill_id] === 3) return false;
    ids.add(task.skill_id);
  }

  return true;
}

async function createAiPlan(ratings, beforeRequest) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) throw Object.assign(new Error('AI is not configured. Use the local plan or configure an API key.'), { statusCode: 503 });

  const instructions = await readFile(path.join(STATIC_DIR, 'ai_prompt_v1.txt'), 'utf8');
  const learnerContext = {
    role: 'Entry-level data analyst (provisional target role)',
    rating_scale: ['Not tried', 'Learning the basics', 'Can do with help', 'Can show my work'],
    skills: SKILLS.map(skill => ({ ...skill, self_rating: ratings[skill.id] }))
  };

  beforeRequest();
  let upstream;
  try {
    upstream = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL,
        store: false,
        instructions,
        input: JSON.stringify(learnerContext),
        max_output_tokens: 1000,
        text: {
          format: {
            type: 'json_schema',
            name: 'skillbridge_practice_plan',
            strict: true,
            schema: PLAN_SCHEMA
          }
        }
      })
    });
  } catch {
    throw Object.assign(new Error('Could not reach the AI service. Your local plan is still available.'), { statusCode: 502 });
  }

  let responseBody;
  try {
    responseBody = await upstream.json();
  } catch {
    throw Object.assign(new Error('The AI service returned an unreadable response. Your local plan is still available.'), { statusCode: 502 });
  }

  if (!upstream.ok) {
    if (upstream.status === 401 || upstream.status === 403) {
      throw Object.assign(new Error('The AI service rejected the configured key or model access. Check your account settings.'), { statusCode: 502 });
    }
    if (upstream.status === 429) {
      throw Object.assign(new Error('The AI service reports a quota or rate limit. Check your usage settings and try later.'), { statusCode: 503 });
    }
    throw Object.assign(new Error('The AI service could not complete the request. Your local plan is still available.'), { statusCode: 502 });
  }

  if (responseBody.status !== 'completed') {
    throw Object.assign(new Error('The AI response was incomplete. Your local plan is still available.'), { statusCode: 502 });
  }

  let plan;
  try {
    plan = JSON.parse(readOutputText(responseBody));
  } catch {
    throw Object.assign(new Error('The AI did not return a usable plan. Your local plan is still available.'), { statusCode: 502 });
  }

  if (!validatePlan(plan, ratings)) {
    throw Object.assign(new Error('The AI response did not pass SkillBridge checks. Your local plan is still available.'), { statusCode: 502 });
  }

  return plan;
}

const PUBLIC_DATA_FILES = new Set([
  'industry-evidence.v1.json',
  'sample_orders.csv',
  'sample_orders_followup.csv',
  'sample_orders_practice.csv'
]);

async function serveStatic(pathname, response) {
  const useDataDirectory = pathname.startsWith('/data/');
  // Only files the pages actually load are public. Planning docs, rubrics and
  // answer keys in data/ stay private.
  if (useDataDirectory && !PUBLIC_DATA_FILES.has(pathname.slice('/data/'.length))) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }
  const rootDirectory = useDataDirectory ? DATA_DIR : STATIC_DIR;
  const requestedPath = useDataDirectory
    ? pathname.slice('/data/'.length)
    : (pathname === '/' ? 'index.html' : pathname.slice(1));
  const targetPath = path.resolve(rootDirectory, requestedPath);
  const relativePath = path.relative(rootDirectory, targetPath);
  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }

  try {
    const fileInfo = await stat(targetPath);
    if (!fileInfo.isFile()) throw new Error('Not a file');
    const content = await readFile(targetPath);
    response.writeHead(200, {
      'Cache-Control': 'no-store',
      'Content-Type': MIME_TYPES[path.extname(targetPath)] || 'application/octet-stream',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(content);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
}

const server = createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  } catch {
    sendJson(response, 400, { error: 'Invalid request path.' });
    return;
  }

  if (request.method === 'GET' && pathname === '/api/status') {
    sendJson(response, 200, {
      // Legacy Data Analyst (OpenAI) fields are kept unchanged for compatibility.
      enabled: Boolean(process.env.OPENAI_API_KEY?.trim()),
      model: process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL,
      // Active C++ / career AI provider. Reports configuration only; it makes no Groq request.
      groq: {
        configured: Boolean(process.env.GROQ_API_KEY?.trim()),
        model: process.env.GROQ_MODEL?.trim() || GROQ_DEFAULT_MODEL
      }
    });
    return;
  }
  if(request.method==='POST'&&pathname==='/api/career/guide'){
    let release;
    try{const data=await readRequestJson(request);const guide=await careerGuide.help(data,()=>{release=aiLimits.reserve();});sendJson(response,200,{guide});}
    catch(error){sendAiError(response,error);}
    finally{release?.();}
    return;
  }
  if (
    request.method === "POST" &&
    pathname === "/api/cpp/review"
) {
    let release;
    try {

        const data = await readRequestJson(request);

        const review = await reviewCppCode(data, () => { release = aiLimits.reserve(); });

        sendJson(response, 200, {
            review
        });

    } catch (error) {

        logCppAiFailure('/api/cpp/review', error);
        sendAiError(response, error);
    } finally { release?.(); }

    return;
}
   if (request.method === 'GET' && pathname === '/api/cpp/tutor/config') {
      const {inputChars,historyMessages,historyChars,outputChars,timeoutMs}=conversationalTutor.policy;
      sendJson(response,200,{inputChars,historyMessages,historyChars,outputChars,timeoutMs});
      return;
   }
   if (request.method === 'POST' && pathname === '/api/cpp/tutor') {
      let release;
      try {
          const data = await readRequestJson(request, conversationalTutor.policy.bodyBytes);
          const help = await (data?.version===2 ? conversationalTutor.help : getCppTutorHelp)(data, () => { release = aiLimits.reserve(); });
          sendJson(response, 200, { help });
      } catch (error) {
          logCppAiFailure('/api/cpp/tutor', error);
          sendAiError(response, error);
      } finally { release?.(); }
      return;
   }
   if (request.method === "POST" && pathname === "/api/cpp/plan") {
    let release;
    try {
        const data = await readRequestJson(request);

        const plan = await generateCppPlan(data, () => { release = aiLimits.reserve(); });

        sendJson(response, 200, {
            plan
        });

    } catch (error) {

        logCppAiFailure('/api/cpp/plan', error);
        sendAiError(response, error);
    } finally { release?.(); }

    return;
}
  if (request.method === 'POST' && pathname === '/api/plan') {
    let release;
    try {
      const body = await readRequestJson(request);
      if (!validateRatings(body?.ratings)) {
        sendJson(response, 400, { error: 'Choose a valid level for each of the four skill areas.' });
        return;
      }
      const plan = await createAiPlan(body.ratings, () => { release = aiLimits.reserve(); });
      sendJson(response, 200, { plan });
    } catch (error) {
      sendAiError(response, error);
    } finally { release?.(); }
    return;
  }

  if (pathname.startsWith('/api/')) {
    sendJson(response, 404, { error: 'API route not found.' });
    return;
  }

  if (request.method !== 'GET') {
    response.writeHead(405, { Allow: 'GET' });
    response.end('Method not allowed');
    return;
  }

  // First screen: the career journey (Explore / Develop / Prepare). prototype/landing.js
  // then sends returning learners with saved C++ progress on to their roadmap.
  if (pathname === '/') {
    response.writeHead(302, { Location: '/journey.html?start=1', 'Cache-Control': 'no-store' });
    response.end();
    return;
  }

  // Public technical documentation (architecture, data flow, AI, guardrails, evals).
  if (pathname === '/docs' || pathname === '/docs/') {
    await serveStatic('/docs.html', response);
    return;
  }

  await serveStatic(pathname, response);
});

server.listen(PORT, HOST, () => {
  void runAiConnectivityProbe();
  console.log(`SkillBridge is running at http://${HOST}:${server.address().port}`);
  console.log(`C++ and career AI (Groq): ${process.env.GROQ_API_KEY?.trim() ? 'configured' : 'not configured (set GROQ_API_KEY)'}`);
  console.log(`Legacy Data Analyst AI (OpenAI): ${process.env.OPENAI_API_KEY?.trim() ? 'enabled' : 'disabled (no API key configured)'}`);
});
