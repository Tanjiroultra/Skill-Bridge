/* Static educational configuration; no executable validation callbacks. */
const CPP_CODE_CHALLENGES = {
  'cpp.copy-reference.coins.v1': {
    id: 'cpp.copy-reference.coins.v1', version: 1, lessonId: 'cpp_basics', competencyId: 'cpp_basics', topicId: 'cpp.references', afterExample: 0,
    blanks: [{id:'update'}],
    program: [
      {code:'#include <iostream>\nint main() {\n    int coins = 6;\n    int savedCoins = coins;\n    int& wallet = coins;\n    '},
      {blankId:'update'},
      {code:'\n    std::cout << coins << " " << savedCoins << "\\n";\n}'}
    ],
    blocks: [{id:'block-a',code:'savedCoins += 4;'}, {id:'block-b',code:'wallet = savedCoins;'}, {id:'block-c',code:'wallet += 4;'}],
    solution: {update:'block-c'}, expectedOutput:'10 6', revealAfter:3,
    en: {
      title:'Your turn: add coins without changing the backup',
      instructions:'Use the reference wallet to add 4 to coins. Keep savedCoins unchanged. Choose one statement so the program prints 10 6.',
      blank:'Missing statement', choose:'Choose a code block for the active blank', check:'Check Answer', clear:'Clear selection', selected:'Selected',
      hint:'More guidance', reveal:'Reveal explained solution', continue:'Continue to Example 2', chooseFirst:'Select a code block before checking.',
      tryFirst:'Make an attempt to unlock guidance. After three incorrect attempts, you can reveal an explained solution and continue.',
      correct:'Correct. wallet refers to coins, so adding 4 changes coins to 10. savedCoins is a separate copy and stays 6.',
      incorrect:'Not yet. Change the block and try again.', second:'Let’s trace the two objects before another attempt.',
      misconceptions:{'block-a':'savedCoins is the backup copy. Adding to it changes the backup, while coins remains 6.', 'block-b':'Assigning savedCoins through wallet copies the value 6 back into coins. It does not add four coins.'},
      hints:['Look for the name that refers to the original coins variable, rather than its copy.', 'wallet is a reference to coins. savedCoins has separate storage. The update must change the object named by wallet.', 'coins starts at 6 and needs to increase by 4. Use an addition assignment through its reference; leave the backup alone.'],
      explained:'Use wallet += 4;. wallet and coins name the same int. The addition changes coins to 10; savedCoins keeps the copied value 6.',
      status:{not_started:'Not started',in_progress:'Keep practising',solved_independently:'Solved independently on the first attempt',solved_with_assistance:'Solved after assistance',solution_revealed:'Solution revealed — not an independent solution'},
      output:'Target output', attempts:'Attempts', hintsUsed:'Hint levels shown', first:'First attempt', correctLabel:'correct', wrongLabel:'incorrect', none:'not attempted',
      saved:'Challenge evidence saved in this browser.',unsaved:'Challenge evidence could not be saved. Existing records were kept; this tab keeps your current work.',
      nextLocked:'Complete this challenge or reveal its explained solution to continue to the next example.', caution:'This activity provides learning evidence; it does not establish mastery or job readiness.'
    },
    bn: {
      title:'এবার আপনার পালা: backup না বদলে কয়েন যোগ করুন',
      instructions:'reference wallet ব্যবহার করে coins-এর মান 4 বাড়ান। savedCoins অপরিবর্তিত রাখুন। এমন একটি statement বেছে নিন যাতে program 10 6 দেখায়।',
      blank:'এখানে একটি statement বসবে',choose:'সক্রিয় ফাঁকা জায়গার জন্য একটি code block বেছে নিন',check:'উত্তর যাচাই করুন',clear:'নির্বাচন মুছুন',selected:'নির্বাচিত',
      hint:'আরও নির্দেশনা',reveal:'ব্যাখ্যাসহ সমাধান দেখুন',continue:'দ্বিতীয় উদাহরণে যান',chooseFirst:'যাচাই করার আগে একটি code block বেছে নিন।',
      tryFirst:'নির্দেশনা পাওয়ার আগে নিজে চেষ্টা করুন। তিনবার ভুল হলে ব্যাখ্যাসহ সমাধান দেখে এগোতে পারবেন।',
      correct:'সঠিক। wallet হলো coins-এর reference, তাই 4 যোগ করলে coins হয় 10। savedCoins আলাদা copy, তাই সেটি 6 থাকে।',
      incorrect:'এখনও সঠিক হয়নি। block বদলে আবার চেষ্টা করুন।',second:'আবার চেষ্টা করার আগে দুটি object-এর পরিবর্তন ধাপে ধাপে দেখি।',
      misconceptions:{'block-a':'savedCoins হলো backup copy। এতে যোগ করলে backup বদলায়, কিন্তু coins-এর মান 6 থাকে।','block-b':'wallet-এর মাধ্যমে savedCoins বসালে coins-এ আবার 6 বসে। এতে চারটি কয়েন যোগ হয় না।'},
      hints:['কোন নামটি মূল coins variable-কে বোঝায়, আর কোনটি তার copy, তা দেখুন।','wallet হলো coins-এর reference। savedCoins-এর জায়গা আলাদা। wallet যে object-কে বোঝায়, সেটিই বদলাতে হবে।','coins শুরুতে 6; সেটি 4 বাড়াতে হবে। তার reference দিয়ে যোগের assignment ব্যবহার করুন; backup বদলাবেন না।'],
      explained:'wallet += 4; ব্যবহার করুন। wallet এবং coins একই int-এর নাম। যোগের ফলে coins হয় 10; savedCoins আগের copy করা মান 6 রাখে।',
      status:{not_started:'এখনও শুরু হয়নি',in_progress:'অনুশীলন চালিয়ে যান',solved_independently:'প্রথম চেষ্টায় স্বাধীনভাবে সমাধান করেছেন',solved_with_assistance:'সহায়তা নিয়ে সমাধান করেছেন',solution_revealed:'সমাধান দেখেছেন — এটি স্বাধীন সমাধান নয়'},
      output:'যে output চাই',attempts:'চেষ্টার সংখ্যা',hintsUsed:'দেখানো ইঙ্গিতের ধাপ',first:'প্রথম চেষ্টা',correctLabel:'সঠিক',wrongLabel:'ভুল',none:'এখনও চেষ্টা করেননি',
      saved:'Challenge-এর তথ্য এই browser-এ সংরক্ষিত হয়েছে।',unsaved:'Challenge-এর তথ্য সংরক্ষণ করা যায়নি। আগের তথ্য অক্ষত আছে; এই tab-এ বর্তমান কাজ রাখা আছে।',
      nextLocked:'এই challenge সমাধান করুন অথবা ব্যাখ্যাসহ সমাধান দেখে পরের উদাহরণে যান।',caution:'এটি শেখার তথ্য দেয়; দক্ষতায় পূর্ণ দখল বা চাকরির প্রস্তুতির প্রমাণ নয়।'
    }
  }
};
if(typeof module!=='undefined'&&module.exports)module.exports=CPP_CODE_CHALLENGES;
// Additional authored challenges reuse the common localized controls.
CPP_CODE_CHALLENGES['cpp.parameters.sequence.v1']={
 id:'cpp.parameters.sequence.v1',version:1,type:'sequence',lessonId:'cpp_basics',competencyId:'cpp_basics',topicId:'cpp.references',afterExample:1,
 blanks:[{id:'step-1'},{id:'step-2'},{id:'step-3'}],
 program:[{code:'#include <iostream>\nvoid tryCopy(int score) { score += 2; }\nvoid award(int& score) { score += 2; }\nint main() {\n    '},{blankId:'step-1'},{code:'\n    '},{blankId:'step-2'},{code:'\n    '},{blankId:'step-3'},{code:'\n}'}],
 blocks:[{id:'sequence-reference',code:'award(score); std::cout << score << "\\n";'},{id:'sequence-copy',code:'tryCopy(score); std::cout << score << " ";'},{id:'sequence-start',code:'int score = 7;'}],
 solution:{'step-1':'sequence-start','step-2':'sequence-copy','step-3':'sequence-reference'},expectedOutput:'7 9',revealAfter:3,
 en:{...CPP_CODE_CHALLENGES['cpp.copy-reference.coins.v1'].en,title:'Arrange a score experiment',instructions:'Select all three blocks in order. Declare score first, then show what a copy call leaves unchanged, then show a reference update. The program must print 7 9.',choose:'Select the next block in the sequence',remove:'Remove this step',continue:'Continue',
 correct:'Correct. score starts at 7. tryCopy changes only a local copy, so the first value is 7. award changes score through a reference, so the second value is 9.',
 misconceptions:{'sequence-reference':'A reference call before the copy observation changes score too early: the observations would be 9 and 9.','sequence-copy':'The copy call needs score to have been declared, and must precede the reference update.','sequence-start':'The variable declaration must come before either function uses score.'},
 sequenceMistake:'Trace the selected order. The variable must exist before either call, and the unchanged value must be printed before the reference updates it.',
 hints:['Which statement must run before score can be used?','Observe the pass-by-value call before the reference call. The print statements reveal the order.','After declaring score, first call the function whose parameter lacks &, then the function whose parameter has &.'],
 explained:'Use: declaration → tryCopy and print → award and print. This yields 7 9. Reversing the calls after declaration yields 9 9.'},
 bn:{...CPP_CODE_CHALLENGES['cpp.copy-reference.coins.v1'].bn,title:'score নিয়ে পরীক্ষার ধাপ সাজান',instructions:'তিনটি block ক্রমানুসারে বেছে নিন। আগে score ঘোষণা করুন, তারপর copy-তে পরিবর্তনে মূল মান না বদলানো দেখান, শেষে reference দিয়ে পরিবর্তন দেখান। program-এ 7 9 দেখাতে হবে।',choose:'ক্রমের পরের block বেছে নিন',remove:'এই ধাপ সরান',continue:'এগিয়ে যান',
 correct:'সঠিক। score শুরুতে 7। tryCopy শুধু স্থানীয় copy বদলায়, তাই প্রথমে 7 দেখা যায়। award reference দিয়ে score বদলায়, তাই পরে 9 দেখা যায়।',
 misconceptions:{'sequence-reference':'copy-র ফল দেখার আগে reference call করলে score আগেই বদলে যায়; তখন 9 এবং 9 দেখা যাবে।','sequence-copy':'copy call-এর আগে score ঘোষণা করতে হবে এবং এই পর্যবেক্ষণ reference দিয়ে পরিবর্তনের আগে হতে হবে।','sequence-start':'function-এ score ব্যবহারের আগে variable ঘোষণা করতে হবে।'},
 sequenceMistake:'বেছে নেওয়া ক্রম ধাপে ধাপে দেখুন। call করার আগে variable থাকতে হবে। reference দিয়ে পরিবর্তনের আগে অপরিবর্তিত মান দেখাতে হবে।',
 hints:['score ব্যবহারের আগে কোন statement চালাতে হবে?','reference call-এর আগে pass-by-value call-এর ফল দেখুন। print statement-গুলো ক্রমটি যাচাই করতে সাহায্য করে।','score ঘোষণার পর আগে & ছাড়া parameter-এর function, তারপর & থাকা parameter-এর function ডাকুন।'],
 explained:'ক্রম হবে: ঘোষণা → tryCopy ও print → award ও print। এতে 7 9 আসে। ঘোষণার পরে call দুটির ক্রম উল্টালে 9 9 আসবে।'}
};
CPP_CODE_CHALLENGES['cpp.parameters.budget.v1']={
 id:'cpp.parameters.budget.v1',version:1,type:'multi',lessonId:'cpp_basics',competencyId:'cpp_basics',topicId:'cpp.references',afterExample:2,
 blanks:[{id:'parameter',allowedBlocks:['param-copy','param-ref']},{id:'update',allowedBlocks:['add-cost','subtract-cost']},{id:'call',allowedBlocks:['snapshot-call','wallet-call']}],
 program:[{code:'#include <iostream>\nvoid spend('},{blankId:'parameter'},{code:', int cost) {\n    '},{blankId:'update'},{code:'\n}\nint main() {\n    int wallet = 90;\n    int snapshot = wallet;\n    '},{blankId:'call'},{code:'\n    std::cout << wallet << " " << snapshot << "\\n";\n}'}],
 blocks:[{id:'param-copy',code:'int balance'},{id:'param-ref',code:'int& balance'},{id:'add-cost',code:'balance += cost;'},{id:'subtract-cost',code:'balance -= cost;'},{id:'snapshot-call',code:'spend(snapshot, 25);'},{id:'wallet-call',code:'spend(wallet, 25);'}],
 solution:{parameter:'param-ref',update:'subtract-cost',call:'wallet-call'},expectedOutput:'65 90',revealAfter:3,
 en:{...CPP_CODE_CHALLENGES['cpp.copy-reference.coins.v1'].en,title:'Complete a purchase without changing the snapshot',instructions:'Fill all three blanks. spend must subtract 25 from wallet while snapshot keeps 90. Select a blank to see its fragments, then check the whole program.',choose:'Choose a fragment for the active blank',blankNames:{parameter:'Function parameter',update:'Balance update',call:'Function call'},continue:'Continue',
 correct:'Correct. The reference parameter changes wallet, subtraction spends 25, and snapshot remains a separate copy. The output is 65 90.',
 misconceptions:{'param-copy':'A value parameter changes only a local copy, so it cannot update wallet.','add-cost':'Adding cost increases the balance instead of spending it.','snapshot-call':'This call supplies snapshot rather than wallet. With a reference parameter it would change the backup.'},
 hints:['Check three decisions: how the parameter receives its input, which arithmetic update is used, and which variable is passed.','To change the caller’s wallet, the parameter needs a reference. Spending reduces the balance. Keep the snapshot out of the call.','Choose a non-const reference parameter, subtract cost, and call spend with wallet as its first argument.'],
 explained:'Use int& balance, balance -= cost;, and spend(wallet, 25);. The function modifies wallet from 90 to 65. snapshot keeps its copied value 90.'},
 bn:{...CPP_CODE_CHALLENGES['cpp.copy-reference.coins.v1'].bn,title:'snapshot না বদলে কেনাকাটার code সম্পূর্ণ করুন',instructions:'তিনটি ফাঁকা জায়গা পূরণ করুন। spend দিয়ে wallet থেকে 25 বিয়োগ করতে হবে; snapshot-এ 90 থাকতে হবে। ফাঁকা জায়গা বেছে তার fragment দেখুন, তারপর পুরো program যাচাই করুন।',choose:'সক্রিয় ফাঁকা জায়গার fragment বেছে নিন',blankNames:{parameter:'function-এর parameter',update:'balance-এর পরিবর্তন',call:'function call'},continue:'এগিয়ে যান',
 correct:'সঠিক। reference parameter wallet বদলায়, বিয়োগের মাধ্যমে 25 খরচ হয়, আর snapshot আলাদা copy থাকে। output হলো 65 90।',
 misconceptions:{'param-copy':'value parameter শুধু স্থানীয় copy বদলায়; তাই wallet বদলাতে পারে না।','add-cost':'cost যোগ করলে টাকা খরচ না হয়ে balance বেড়ে যায়।','snapshot-call':'এই call-এ wallet-এর বদলে snapshot পাঠানো হচ্ছে। parameter reference হলে backup বদলাবে।'},
 hints:['তিনটি সিদ্ধান্ত দেখুন: parameter কীভাবে input নিচ্ছে, কোন গাণিতিক পরিবর্তন হচ্ছে, এবং কোন variable পাঠানো হচ্ছে।','caller-এর wallet বদলাতে parameter-এ reference দরকার। খরচ করলে balance কমে। call-এ snapshot ব্যবহার করবেন না।','non-const reference parameter নিন, cost বিয়োগ করুন, এবং spend-এর প্রথম argument হিসেবে wallet দিন।'],
 explained:'int& balance, balance -= cost; এবং spend(wallet, 25); ব্যবহার করুন। function wallet-কে 90 থেকে 65 করে। snapshot-এ copy করা মান 90 থাকে।'}
};
