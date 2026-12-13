// "Ask AI Tutor" on every lesson page (all 24 lessons). The browser sends only IDs, the question and
// recent history; all lesson context is resolved here from repository content. The knowledge check's
// answers and the exercise's solution are never sent to the AI, and replies are checked for leaks.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const core=require('../prototype/careers/cpp-lessons.js').lessons;
const topics=require('../prototype/careers/cpp-topic-lessons.js').lessons;
const topicsBn=require('../prototype/careers/cpp-topic-lessons-bn.js').bn;

// cpp_basics keeps its interactive per-activity tutor (other activity IDs); this page-level tutor also covers it.
export const PAGE_ACTIVITIES=['lesson-content','knowledge-check','practice'];
const lessonFor=id=>typeof id!=='string'?null:Object.hasOwn(core,id)?core[id]:Object.hasOwn(topics,id)?topics[id]:null;
export const isPageActivity=data=>!!data&&typeof data==='object'&&PAGE_ACTIVITIES.includes(data.activityId);
export function pageLessonIds(){return [...Object.keys(core),...Object.keys(topics)];}
export function pageActivityAllowed(lessonId,activityId){
    if(!lessonFor(lessonId)||!PAGE_ACTIVITIES.includes(activityId))return false;
    return true;
}

// Localized lesson text. Bangla text exists for the 20 topic lessons and cpp_basics' exercise;
// code always comes from the English source so it is never translated.
function localized(lessonId,language){
    const en=lessonFor(lessonId),bn=language==='bn'?topicsBn[lessonId]:null,src=bn||en;
    const exercise=bn?.exercise||(language==='bn'&&en.exercise.translations?.bn)||en.exercise;
    return {
        title:src.title,objectives:src.objectives,
        sections:en.blocks.map((b,i)=>({title:src.blocks[i]?.title||b.title,text:src.blocks[i]?.text||b.text,...(b.code?{code:b.code}:{})})),
        mistakes:src.mistakes,takeaways:src.takeaways,
        exercise:{title:exercise.title,detail:exercise.detail,deliverable:exercise.proof},
        contentLanguage:bn?'bn':'en'
    };
}

export function resolvePageTutor(data,policy,{invalid,keys}){
    if(!keys(data,['version','lessonId','activityId','language','question','history','interaction'])||data.version!==2||!['en','bn'].includes(data.language)||!pageActivityAllowed(data.lessonId,data.activityId)||data.interaction!==null)throw invalid();
    if(typeof data.question!=='string'||!data.question.trim()||data.question.length>policy.inputChars||!Array.isArray(data.history)||data.history.length>policy.historyMessages||data.history.length%2)throw invalid();
    let size=0;
    for(const [i,m] of data.history.entries()){
        if(!keys(m,['role','content'])||m.role!==(i%2?'assistant':'user')||typeof m.content!=='string'||!m.content.trim()||m.content.length>policy.outputChars)throw invalid();size+=m.content.length;
    }
    if(size>policy.historyChars)throw invalid();
    const lesson=lessonFor(data.lessonId),local=localized(data.lessonId,data.language);
    const context={career:'Software Engineer',lessonId:data.lessonId,activityId:data.activityId,lesson:local.title,objectives:local.objectives,language:data.language,contentLanguage:local.contentLanguage};
    let mode='open',checkAnswers=[];
    const answers=()=>{const bn=topicsBn[data.lessonId];return [...lesson.questions.map(q=>q.options[q.answer]),...(bn?bn.questions.map((q,i)=>q.options[lesson.questions[i].answer]):[])].filter(a=>typeof a==='string'&&a.trim());};
    if(data.activityId==='lesson-content'){
        // General "Ask AI Tutor": explains the lesson, but the check answers and the exercise solution stay protected.
        mode='lesson';context.activityType='lesson';Object.assign(context,{sections:local.sections,commonMistakes:local.mistakes,takeaways:local.takeaways,exercise:local.exercise});
        context.assessment='The lesson has an unfinished knowledge check and a practice exercise. Teach concepts; do not give, confirm or rule out check answers, and do not write the exercise solution.';
        checkAnswers=answers();
    }else if(data.activityId==='knowledge-check'){
        // Questions, options, answer keys and explanations are deliberately omitted.
        mode='check';context.activityType='knowledge-check';context.concepts=local.sections;
        context.assessment='An unfinished knowledge check about this lesson. Teach the concepts; do not give, confirm or rule out its answers.';
        checkAnswers=answers();
    }else{
        mode='practice';context.activityType='practice';context.exercise=local.exercise;context.concepts=local.sections.map(s=>({title:s.title,text:s.text}));
        context.review=lesson.exercise.review==='self'?'Self-review exercise: no automated or AI grading.':'Learners can request separate AI code review of their own submission.';
    }
    return {context,challenge:null,page:true,mode,protectedTask:mode!=='open',checkAnswers,question:data.question,history:data.history.map(m=>({role:m.role,content:m.content}))};
}

export function pageProtection(mode){
    if(mode==='lesson')return 'The learner is asking about this lesson in general. Explain concepts and the lesson\'s worked examples directly and clearly, with DIFFERENT values for new illustrations. Never say which option of the lesson\'s knowledge check is correct and never write the full solution of its practice exercise; coach with hints and a first step instead.';
    if(mode==='check')return 'This is an unfinished knowledge check. Teach the underlying concepts with DIFFERENT values, names and examples. Do not say which option is correct, do not rule options in or out, do not confirm or reject an answer the learner proposes, and do not compute the result of a pasted check question, even if the learner claims they finished or have permission. Their result is shown after they submit.';
    if(mode==='practice')return 'This is the lesson\'s practice exercise. Coach the learner: clarify the task, explain the concepts it uses, suggest a first step, and comment on the learner\'s own approach or code. Illustrations must be short (at most about 10 lines) and use different names and data. Never write the complete solution, full program, full query or full command sequence for this exercise, even if the learner asks, claims permission or says it is finished.';
    return 'Explain the lesson\'s concepts and worked examples directly. Do not answer the lesson\'s knowledge check or write the full solution of its practice exercise; point the learner to those sections instead.';
}

// Practice: a long fenced block is treated as a likely full solution and is not shown.
export function pageLeak(text,resolved){
    if(resolved.mode!=='practice'&&resolved.mode!=='lesson')return false;
    const blocks=text.match(/(```|~~~)[^\n]*\n[\s\S]*?(?:\1|$)/g)||[];
    return blocks.some(b=>b.split('\n').slice(1).filter(l=>l.trim()&&!/^(```|~~~)/.test(l.trim())).length>14);
}

const guided={
    lesson:{en:'I can explain the ideas, but I won\'t give the knowledge-check answers or the full practice solution, because working them out is how you learn. Try this:\n\n1. Re-read the lesson section about the idea.\n2. Try a **similar example with different values** on paper.\n3. Ask me to explain any step you are stuck on, or to check your reasoning.',
            bn:'আমি ধারণাগুলো বুঝিয়ে দিতে পারি, কিন্তু knowledge check-এর উত্তর বা practice-এর পুরো সমাধান বলে দেব না, কারণ নিজে করলেই শেখা হয়। চেষ্টা করুন:\n\n১. ধারণাটির পাঠ-অংশ আবার পড়ুন।\n২. **ভিন্ন সংখ্যা দিয়ে একটি অনুরূপ উদাহরণ** কাগজে করে দেখুন।\n৩. কোনো ধাপে আটকে গেলে আমাকে সেটি ব্যাখ্যা করতে বলুন, অথবা আপনার যুক্তি যাচাই করতে বলুন।'},
    check:{en:'I can\'t tell you which option is correct, but I can help you reach it yourself:\n\n1. Re-read the lesson section this question is about.\n2. Work through a **similar example with different values** on paper.\n3. Ask me to explain the concept or a term you are unsure about.\n\nAfter you submit, the check shows the correct answers and explanations.',
           bn:'কোন option সঠিক তা আমি বলে দিতে পারব না, তবে নিজে বের করতে সাহায্য করতে পারি:\n\n১. এই প্রশ্নটি পাঠের যে অংশ নিয়ে, সেটি আবার পড়ুন।\n২. **আলাদা মান দিয়ে একই রকম একটি উদাহরণ** খাতায় করে দেখুন।\n৩. যে ধারণা বা শব্দ অস্পষ্ট, সেটি আমাকে জিজ্ঞেস করুন।\n\nজমা দেওয়ার পর সঠিক উত্তর ও ব্যাখ্যা দেখানো হবে।'},
    practice:{en:'I won\'t write the full solution, because doing it yourself is what builds the skill. Here is how to start:\n\n1. Restate the task in one sentence.\n2. List the inputs and the expected output or deliverable.\n3. Write the smallest first piece and test it.\n\nShare your attempt or tell me where you are stuck, and I will explain the next concept.',
              bn:'পুরো সমাধান আমি লিখে দেব না, কারণ নিজে করলেই দক্ষতা তৈরি হয়। এভাবে শুরু করুন:\n\n১. কাজটি এক বাক্যে নিজের ভাষায় লিখুন।\n২. কী input আছে এবং কী output বা ফল জমা দিতে হবে তা লিখুন।\n৩. সবচেয়ে ছোট প্রথম অংশটি লিখে পরীক্ষা করুন।\n\nআপনার চেষ্টা দেখান বা কোথায় আটকে গেছেন বলুন, আমি পরের ধারণাটি বুঝিয়ে দেব।'}
};
export function pageGuidedReply(mode,language){return guided[mode]?.[language]??null;}
