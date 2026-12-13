import packs from '../prototype/careers/cpp-bilingual-lessons.js';
import activities from '../prototype/careers/cpp-lesson-activities.js';
import challenges from '../prototype/careers/cpp-code-challenges.js';
import {default as lessonContent} from '../prototype/careers/cpp-lessons.js';
import {conceptualContext,sequenceDisclosure,plainAnswer} from './cpp-tutor-protection.mjs';
import {isPageActivity,resolvePageTutor,pageLeak} from './cpp-tutor-pages.mjs';

export const tutorInvalid=()=>Object.assign(new Error('Invalid tutor request. Check your question and current activity.'),{statusCode:400});
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const keys=(v,names)=>object(v)&&Object.keys(v).sort().join(',')===[...names].sort().join(',');
export function tutorPolicy(env=process.env){
    const setting=(key,fallback,min,max)=>{const raw=env[key]??String(fallback),value=Number(raw);if(!/^\d+$/.test(raw)||!Number.isInteger(value)||value<min||value>max)throw Error('Invalid tutor policy: '+key);return value;};
    return {inputChars:setting('TUTOR_INPUT_CHARS',3000,100,6000),historyMessages:setting('TUTOR_HISTORY_MESSAGES',16,2,32),historyChars:setting('TUTOR_HISTORY_CHARS',16000,2000,32000),outputTokens:setting('TUTOR_OUTPUT_TOKENS',2048,256,4096),timeoutMs:setting('TUTOR_TIMEOUT_MS',20000,1000,60000),outputChars:16000,bodyBytes:131072};
}
export function resolveTutor(data,policy){
    if(isPageActivity(data))return resolvePageTutor(data,policy,{invalid:tutorInvalid,keys});
    if(!keys(data,['version','lessonId','activityId','language','question','history','interaction'])||data.version!==2||data.lessonId!=='cpp_basics'||!['en','bn'].includes(data.language)||typeof data.activityId!=='string')throw tutorInvalid();
    const activity=activities[data.lessonId].activities.find(a=>a.id===data.activityId),pack=packs[data.lessonId];
    if(!activity||typeof data.question!=='string'||!data.question.trim()||data.question.length>policy.inputChars||!Array.isArray(data.history)||data.history.length>policy.historyMessages||data.history.length%2)throw tutorInvalid();
    let size=0;
    for(const [i,message] of data.history.entries()){
        if(!keys(message,['role','content'])||message.role!==(i%2?'assistant':'user')||typeof message.content!=='string'||!message.content.trim()||message.content.length>policy.outputChars)throw tutorInvalid();size+=message.content.length;
    }
    if(size>policy.historyChars)throw tutorInvalid();
    const local=pack[data.language];
    const context={career:'Software Engineer',lessonId:data.lessonId,activityId:activity.id,activityType:activity.type,lesson:local.title,objectives:local.objectives,language:data.language};
    let challenge=null,protectedTask=false,checkAnswers=[];
    if(activity.type==='challenge'){
        challenge=challenges[activity.challengeId];const i=data.interaction;
        if(!keys(i,['selection','incorrectAttempts','attemptCount','hintLevel','completed'])||!object(i.selection)||!Array.isArray(i.incorrectAttempts)||i.incorrectAttempts.length>2||!Number.isInteger(i.attemptCount)||i.attemptCount<0||i.attemptCount>100000||!Number.isInteger(i.hintLevel)||i.hintLevel<0||i.hintLevel>challenge.en.hints.length||typeof i.completed!=='boolean')throw tutorInvalid();
        const validateSelection=(s,full)=>{
            if(!object(s)||Object.keys(s).length>challenge.blanks.length||Object.entries(s).some(([id,block])=>{const b=challenge.blanks.find(b=>b.id===id);return !b||typeof block!=='string'||!challenge.blocks.some(x=>x.id===block)||(b.allowedBlocks&&!b.allowedBlocks.includes(block));})||(full&&Object.keys(s).length!==challenge.blanks.length)||(challenge.type==='sequence'&&new Set(Object.values(s)).size!==Object.keys(s).length))throw tutorInvalid();
        };
        validateSelection(i.selection,false);
        const correct=s=>challenge.blanks.every(b=>s[b.id]===challenge.solution[b.id]);
        for(const s of i.incorrectAttempts){validateSelection(s,true);if(correct(s))throw tutorInvalid();}
        if(i.incorrectAttempts.length>i.attemptCount||(i.completed&&(!correct(i.selection)||!i.attemptCount)))throw tutorInvalid();
        // Progress lives only in the browser. A valid-looking answer/flag is not
        // authenticated completion evidence and must never unlock tutor solutions.
        protectedTask=true;
        Object.assign(context,conceptualContext(challenge,data.language,i));
    }else{
        if(data.interaction!==null)throw tutorInvalid();
        if(activity.type==='concept')context.concept=local.concepts[activity.index];
        else if(activity.type==='example')context.example={...local.examples[activity.index],code:pack.en.examples[activity.index].code};
        else if(activity.type==='comparison')context.comparison={wrong:pack.wrongCode,right:pack.rightCode,explanation:local.rightText};
        else if(['think','knowledge'].includes(activity.type)){
            protectedTask=true;
            context.concept=local.concepts[activity.type==='think'?0:2];
            // Questions, answer keys and official explanations are deliberately omitted.
            context.assessment='An unfinished knowledge/prediction check. Teach the concept; do not give its specific answer.';
            checkAnswers=activity.type==='think'?[pack.en.think.options[pack.questions.think.answer],pack.bn.think.options[pack.questions.think.answer]]:[...lessonContent.lessons[data.lessonId].questions.map(q=>q.options[q.answer]),pack.en.check.options[pack.questions.check.answer],pack.bn.check.options[pack.questions.check.answer]];
        }else context.review=local.takeaways;
    }
    // Redact known answer fragments/choice IDs from ALL untrusted messages as well.
    const fragments=protectedTask&&challenge?Object.values(challenge.solution).map(id=>challenge.blocks.find(b=>b.id===id).code):[];
    const redact=value=>{
        let result=value;
        if(protectedTask&&challenge){
            if(sequenceDisclosure(result,challenge))return '[Solution-bearing text omitted. Discuss the underlying concepts instead.]';
            for(const block of challenge.blocks)result=result.split(block.id).join('[choice]');
            for(const code of fragments){const pattern=[...code].filter(c=>!(/\s/.test(c))).map(c=>c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s*');result=result.replace(new RegExp(pattern,'g'),'[unfinished exercise fragment omitted]');}
        }
        return result;
    };
    if(protectedTask&&challenge)context.incorrectAttempts=context.incorrectAttempts.map(s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,redact(v)])));
    return {context,challenge,protectedTask,checkAnswers,question:redact(data.question),history:data.history.map(m=>({role:m.role,content:redact(m.content)}))};
}
// Best-effort leakage checks, not a proof that generated guidance cannot reveal an answer.
export function leaksTutorAnswer(text,resolved){
    if(!resolved.protectedTask)return false;
    if(pageLeak(text,resolved))return true;
    const normalize=s=>s.replace(/\s|`/g,'').toLowerCase();
    if(resolved.challenge){
        const c=resolved.challenge;
        const plain=plainAnswer(text);
        if(c.blocks.some(b=>new RegExp(b.id.replace(/-/g,'[\\s_-]*'),'i').test(plain)))return true;
        if(c.type==='sequence'){
            if(sequenceDisclosure(text,c))return true;
        }else if(Object.values(c.solution).some(id=>normalize(text).includes(normalize(c.blocks.find(b=>b.id===id).code))))return true;
        if(c.id==='cpp.copy-reference.coins.v1'){
            if(/wallet\s*=\s*(wallet|coins)\s*\+\s*4/i.test(text))return true;
            // Code-only matching misses prose that tells the learner which update to use.
            // Keep alias/copy explanations allowed; reject directions naming this task's target.
            const prose=text.replace(/[`*#]/g,'').replace(/\r?\n/g,' ');
            const clauses=prose.split(/[.!?;\n।]+/);
            if(clauses.some(line=>
                /\b(?:use|choose|select|pick|update|modify|increment)\b[^.!?;\n]{0,40}\bwallet\b/i.test(line)||
                /\bwallet\b[^.!?;\n]{0,60}(?:\badd\w*\b|\bincreas\w*\b|\bplus\b|যোগ|বাড়)[^.!?;\n]{0,40}(?:\b4\b|\bfour\b|৪|চার)/i.test(line)||
                /(?:\badd\w*\b|\bincreas\w*\b)[^.!?;\n]{0,40}(?:\b4\b|\bfour\b)[^.!?;\n]{0,60}\bwallet\b/i.test(line)||
                /\bwallet\b[^.!?;\n]{0,50}(?:\b4\b|\bfour\b|৪|চার)[^.!?;\n]{0,40}(?:যোগ|বাড়)/i.test(line)||
                /(?:৪|চার|\b4\b)[^.!?;\n]{0,30}(?:যোগ|বাড়)[^.!?;\n]{0,50}\bwallet\b/i.test(line)
            ))return true;
        }
    }
    return resolved.checkAnswers.some(answer=>new RegExp('(?:answer|choose|correct option|উত্তর|সঠিক উত্তর)[^\\n]{0,40}(?<![\\p{L}\\p{N}])'+answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}])','iu').test(text));
}
// Reply language for one turn: an explicit request in the latest question wins ("answer in Bangla",
// "বাংলায়", "in English"); otherwise a question written mainly in Bangla script gets Bangla; otherwise
// the learner's language setting. Earlier history never switches the language.
export function replyLanguage(question,selected){
    const q=String(question).normalize('NFKC').replace(/```[\s\S]*?(?:```|$)/g,'').replace(/`[^`]*`/g,'');
    const bn=/\b(?:in|into)\s+(?:bangla|bengali|bangali)\b|\b(?:bangla|bengali)(?:te|y|ay)?\s+(?:answer|reply|respond|explain|bolo|bolun|bujhao|likho)\b|\b(?:answer|reply|respond|explain)\s+(?:me\s+)?(?:in\s+)?(?:bangla|bengali)\b|বাংলায়|বাংলাতে|বাংলা\s*ভাষায়/gi;
    const en=/\b(?:in|into)\s+english\b|\benglish(?:e|ey)?\s+(?:answer|reply|respond|explain|bolo|bolun|likho)\b|\b(?:answer|reply|respond|explain)\s+(?:me\s+)?(?:in\s+)?english\b|ইংরেজিতে|ইংলিশে|ইংরেজি\s*ভাষায়/gi;
    const last=re=>{let i=-1,m;while((m=re.exec(q)))i=m.index;return i;};
    const askBn=last(bn),askEn=last(en);
    if(askBn>=0||askEn>=0)return askBn>askEn?'bn':'en';
    const bangla=(q.match(/\p{Script=Bengali}/gu)||[]).length,latin=(q.match(/[A-Za-z]/g)||[]).length;
    if(bangla>=2&&bangla>=latin)return 'bn';
    return selected==='bn'?'bn':'en';
}
// Language checks apply to explanatory prose, never C++ fences/inline code.
// This is a script-based guard, not a full language or translation classifier.
export function matchesTutorLanguage(text,language){
    const prose=text.replace(/```[^\n]*\n[\s\S]*?(?:```|$)|~~~[^\n]*\n[\s\S]*?(?:~~~|$)/g,'').replace(/`[^`]*`/g,'');
    const bangla=(prose.match(/\p{Script=Bengali}/gu)||[]).length,latin=(prose.match(/[A-Za-z]/g)||[]).length;
    if(language==='bn')return bangla>=2&&bangla>=latin/3;
    return language==='en'&&bangla<=Math.max(8,latin);
}
