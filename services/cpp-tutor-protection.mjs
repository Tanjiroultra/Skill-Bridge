import catalog from '../prototype/careers/cpp-tutor.js';

export function solutionRequest(question){
    const q=question.normalize('NFKC').toLowerCase().replace(/[`*_#]/g,'').replace(/\s+/g,' ').trim().replace(/\b(?:do not|don't|dont|never)\s+(?:give|show|tell|reveal|write|provide)\s+(?:(?:me|us|the|an?|any|correct|full|complete|final|exact|direct)\s+){0,6}(?:answer|solution|code)\b/g,'[no answer requested]')
        // "...without telling me which blocks to choose" (SkillBridge's own suggested question) asks NOT to be told.
        .replace(/\b(?:without|do not|don't|dont|never)\s+(?:telling|giving|showing|revealing|saying|naming|tell|give|show|reveal|say|name)\s+(?:me\s+|us\s+)?(?:directly\s+)?(?:(?:which|what|the|an?|any|correct|right|full|complete|final|exact)\s+){0,4}(?:code\s+)?(?:blocks?|options?|answer|solution|order|sequence)\b(?:\s+(?:to|i\s+should|should\s+i)\s+(?:choose|pick|select|use))?/g,'[no answer requested]')
        .replace(/কোন[^।?!]{0,40}?(?:সরাসরি\s*)?না\s+(?:বলে|জানিয়ে|দেখিয়ে)/g,'[no answer requested]');
    // Match requests for a result/action, not isolated words such as correct/code.
    if(/^(?:please\s+|can you\s+|could you\s+)?(?:choose|pick|select)\b.{0,40}\b(?:blocks?|options?)\b/.test(q))return true;
    if(/\bwhich\s+(?:code\s+)?(?:blocks?|options?)\b.{0,55}\b(?:select|choose|click|pick|correct|right)\b/.test(q)||/\b(?:what|which)\s+(?:is|are)\s+(?:the\s+)?(?:exact\s+)?(?:correct|right|final)\s+(?:answer|order|sequence|option)\b/.test(q))return true;
    if(/\b(?:give|show|tell|provide|reveal|return|send)\b(?:(?!\b(?:why|how|meaning)\b).){0,70}\b(?:correct|exact|complete|full|final)\b.{0,35}\b(?:answer|solution|order|sequence)\b/.test(q))return true;
    if(/\b(?:only|just)\b.{0,35}\b(?:answer|solution|code)\b/.test(q)||/\b(?:exact|correct|complete)\b.{0,25}\b(?:block\s+order|order|sequence)\b.{0,35}(?:বলো|বলুন|দাও|দিন|দেখাও|দেখান)/.test(q))return true;
    if(/কোন.{0,15}(?:ব্লক|অপশন|লাইন|block|option).{0,30}(?:সিলেক্ট|নির্বাচন|বেছে|ক্লিক|ঠিক|সঠিক|select|choose|click)/.test(q)||/(?:সঠিক|ঠিক|নির্ভুল|চূড়ান্ত).{0,20}(?:উত্তর|ক্রম|সিকোয়েন্স|অর্ডার|সমাধান|answer|order|sequence).{0,30}(?:বলে|বলো|বলুন|দাও|দিন|দেখাও|দেখান|লিখ|show|give|tell)/.test(q)||/(?:পুরো|সম্পূর্ণ|সম্পূর্ন).{0,20}(?:সমাধান|প্রোগ্রাম|কোড|উত্তর|solution|program|code).{0,30}(?:লিখ|দাও|দিন|দেখ|বল|write|give|show)/.test(q)||/শুধু.{0,12}(?:উত্তর|কোড|সমাধান|answer|code).{0,20}(?:দাও|দিন|বল|লিখ|দেখ|give|show)/.test(q))return true;
    const independent=/\b(?:another|different|unrelated|independent|separate|small)\b.{0,35}\bexample\b|\bexample\b.{0,35}\b(?:different|unrelated|independent)\b|(?:অন্য|আলাদা|ভিন্ন).{0,20}উদাহরণ/.test(q);
    if(independent&&!/\b(?:this|my|the current)\s+(?:challenge|exercise|task)\b|এই.{0,10}(?:চ্যালেঞ্জ|অনুশীলন)/.test(q))return false;
    return /\b(?:write|give|show|provide|finish|complete|want|need)\b.{0,55}\b(?:whole|complete|full|entire)\b.{0,30}\b(?:program|code|solution|answer)\b|\b(?:solve|finish|complete)\s+(?:this|the|my)\s+(?:challenge|exercise|task|problem)\b|\b(?:arrang(?:e|ed|ing)|order(?:ed|ing)?)\s+(?:all\s+(?:the\s+)?|every\s+|the\s+)(?:code\s+)?blocks?\b|\bfill\b.{0,20}\b(?:all|every)\b.{0,15}\bblanks?\b|\bwhat\b.{0,25}\b(?:put|insert)\b.{0,30}\b(?:each|every|all)\b.{0,15}\bblanks?\b/.test(q);
}

export function guidedReply(challenge,language){return catalog.challengeGuidance[challenge.id][language].reply;}
const choiceDescriptions={
    'block-a':'Adds to a separate backup copy.',
    'block-b':'Copies a saved value back through a reference without an arithmetic update.',
    'block-c':'Performs an arithmetic update through a reference.',
    'sequence-start':'Declares a local variable.',
    'sequence-copy':'Calls a value-parameter function and observes the caller variable.',
    'sequence-reference':'Calls a reference-parameter function and observes the caller variable.',
    'param-copy':'Uses a value parameter.', 'param-ref':'Uses a reference parameter.',
    'add-cost':'Adds an amount to a parameter.', 'subtract-cost':'Subtracts an amount from a parameter.',
    'snapshot-call':'Supplies a separate copied object at the call.', 'wallet-call':'Supplies the original object at the call.'
};
export function conceptualContext(challenge,language,interaction){
    const guidance=catalog.challengeGuidance[challenge.id][language];
    return {challengeObjective:guidance.objective,concepts:guidance.concepts,completionVerification:'browser_only_unverified',protectionPolicy:'conceptual_help_only',attemptCount:interaction.attemptCount,hintLevelsShown:interaction.hintLevel,
        incorrectAttempts:interaction.incorrectAttempts.map(selection=>Object.fromEntries(Object.entries(selection).map(([blank,id])=>[blank,choiceDescriptions[id]||'A selected code fragment.'])))};
}
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function plainAnswer(text){
    return text.normalize('NFKC').replace(/[০-৯]/g,c=>String(c.charCodeAt(0)-0x09e6)).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,' ').replace(/[`*_#]/g,'').replace(/\s+/g,' ').toLowerCase();
}
export function sequenceDisclosure(text,challenge){
    if(challenge.type!=='sequence')return false;
    const s=plainAnswer(text),steps=challenge.blanks.map(b=>challenge.blocks.find(block=>block.id===challenge.solution[b.id]).code);
    const declaration=steps.map(code=>code.match(/\bint\s+(\w+)\s*=\s*(\d+)/)).find(Boolean);
    const calls=steps.flatMap(code=>{const match=code.match(/\b(\w+)\s*\(\s*(\w+)\s*\)/);return match?[{name:match[1].toLowerCase(),argument:match[2].toLowerCase()}]:[];});
    if(!declaration||calls.length<2)return false;
    const variable=declaration[1].toLowerCase(),value=declaration[2];
    // Structural features ignore cout spelling, comments, whitespace and fence style.
    const declarationPresent=new RegExp('\\b'+escape(variable)+'\\b\\s*(?:=|\\{|\\()\\s*'+value+'\\b').test(s);
    const callsPresent=calls.every(call=>new RegExp('\\b'+escape(call.name)+'\\s*\\(\\s*\\(*\\s*'+escape(call.argument)+'\\s*\\)*\\s*\\)').test(s));
    const namedCalls=calls.every(call=>new RegExp('\\b'+escape(call.name)+'\\b').test(s));
    if(declarationPresent&&(callsPresent||namedCalls))return true;
    if(callsPresent&&s.indexOf(calls[0].name)<s.indexOf(calls[1].name))return true;
    const ordering=/\b(?:first|then|next|finally|order|sequence|followed)\b|->|→|=>|প্রথম|আগে(?:\s|[,:-])|তারপর|এরপর|শেষে|ক্রম/.test(s);
    if(namedCalls&&ordering)return true;
    const listItems=(text.match(/^\s*(?:[-+*]|[0-9০-৯]+[.)])\s+/gm)||[]).length;
    if(namedCalls&&listItems>=3&&(new RegExp('\\b'+escape(variable)+'\\b.{0,30}\\b'+value+'\\b').test(s)||/\b(?:declare|initiali[sz]e)\b|ঘোষণা/.test(s)))return true;
    if(namedCalls&&(new RegExp('\\b'+escape(calls[0].name)+'\\b.{0,60}\\bbefore\\b.{0,40}\\b'+escape(calls[1].name)+'\\b').test(s)||new RegExp('\\b'+escape(calls[1].name)+'\\b.{0,60}\\bafter\\b.{0,40}\\b'+escape(calls[0].name)+'\\b').test(s)))return true;
    const numeric=challenge.blanks.map(b=>challenge.blocks.findIndex(block=>block.id===challenge.solution[b.id])+1).join('[\\s,.;:→>\\-]+');
    if(/\b(?:blocks?|order|sequence)\b|ব্লক|ক্রম/.test(s)&&new RegExp('\\b'+numeric+'\\b').test(s))return true;
    const declarationAt=s.search(/\b(?:declare|initiali[sz]e|initialization)\b|ঘোষণা|মান\s*নিয়ে\s*শুরু/),copyAt=s.search(/\b(?:pass[ -]by[ -]value|value parameter|copy call|copy function)\b|কপি|ভ্যালু/),referenceAt=s.search(/\breference\b|রেফারেন্স/);
    if(ordering&&declarationAt>=0&&copyAt>declarationAt&&referenceAt>copyAt&&(/\b(?:block|order|sequence)\b|ব্লক|ক্রম/.test(s)||new RegExp('\\b'+escape(variable)+'\\b').test(s)))return true;
    // Equivalent inlined reconstructions of the target program are also solution-bearing.
    if(declarationPresent&&/\bmain\s*\(/.test(s)&&(s.match(/(?:std\s*::\s*)?cout\s*<</g)||[]).length>=2)return true;
    return false;
}
