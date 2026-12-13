// Alignment of the 24 Software Engineer lessons to the PUBLIC exam syllabus of the C++ Institute
// "CPA - C++ Certified Associate Programmer" (exam CPA-21-02).
// Source (fetched 12 Dec 2026): https://cppinstitute.org/cpa  (syllabus section: https://cppinstitute.org/cpa#syllabus)
// Wording rule: say "aligned to the public syllabus of CPA". Never "certified", "official preparation" or "endorsed".
// Objective titles below are SHORT PARAPHRASES of the public syllabus, not the official wording. The weights and
// block names are the published ones. SkillBridge is not affiliated with or endorsed by the C++ Institute.
// Additive data only: no page loads this file, so it cannot change existing behavior.
const CPP_SYLLABUS_MAP = {
    version: 1,
    certification: {
        name: 'C++ Institute CPA - C++ Certified Associate Programmer',
        examCode: 'CPA-21-02',
        sourceUrl: 'https://cppinstitute.org/cpa',
        fetchedOn: '2026-12-12',
        claim: 'Aligned to the public syllabus of the C++ Institute CPA exam. Not certified, endorsed or official preparation.'
    },
    // status: 'covered' = taught at introductory level; 'partial' = touched but not the full objective; 'gap' = not taught.
    blocks: [
        { id: 'B1', title: 'Types & Operators', items: 9, weightPercent: 24.5, objectives: [
            { id: 'B1.1', title: 'Operator types, precedence, associativity' },
            { id: 'B1.2', title: 'Arithmetic, relational, logical, bitwise, assignment, increment/decrement operators' },
            { id: 'B1.3', title: 'Ternary conditional operator' },
            { id: 'B1.4', title: 'Standard types, data ranges, internal representation' },
            { id: 'B1.5', title: 'Literal forms (decimal, octal, hex, binary, floating-point, char, bool)' },
            { id: 'B1.6', title: 'std::string, escape sequences, common string operations' },
            { id: 'B1.7', title: 'Aggregates: arrays, vectors, structures, unions, enums' },
            { id: 'B1.8', title: 'Type conversion, casting, promotion, sizeof' },
            { id: 'B1.9', title: 'Declaration modifiers: signed, unsigned, static, const' } ] },
        { id: 'B2', title: 'Control & Exceptions', items: 8, weightPercent: 18, objectives: [
            { id: 'B2.1', title: 'Conditionals, loops, break/continue/goto' },
            { id: 'B2.2', title: 'Multiple selection: switch/case/default' },
            { id: 'B2.3', title: 'Using return to exit functions' },
            { id: 'B2.4', title: 'Exception handling: try, catch, throw, catch-all' },
            { id: 'B2.5', title: 'Exception hierarchies and specifiers' } ] },
        { id: 'B3', title: 'Functions & Preprocessor Directives', items: 9, weightPercent: 17.5, objectives: [
            { id: 'B3.1', title: 'Defining, declaring and calling functions' },
            { id: 'B3.2', title: 'Typed and void functions, return statements' },
            { id: 'B3.3', title: 'Function overloading and default parameters' },
            { id: 'B3.4', title: 'Passing arguments by value, reference and pointer' },
            { id: 'B3.5', title: 'Recursion' },
            { id: 'B3.6', title: 'main() declaration conventions' },
            { id: 'B3.7', title: 'Conditional compilation directives' },
            { id: 'B3.8', title: 'Macros (parameterized and not) and macro expansion' } ] },
        { id: 'B4', title: 'Pointers', items: 4, weightPercent: 11, objectives: [
            { id: 'B4.1', title: 'Declaring and initializing pointers (variables, objects, functions, aggregates)' },
            { id: 'B4.2', title: 'Dereferencing and the address-of operator' },
            { id: 'B4.3', title: 'Pointer arithmetic and comparisons' },
            { id: 'B4.4', title: 'Dynamic memory: new, delete, delete[], avoiding leaks' } ] },
        { id: 'B5', title: 'Classes & Namespaces', items: 10, weightPercent: 29, objectives: [
            { id: 'B5.1', title: 'OOP principles: inheritance, encapsulation, polymorphism, abstraction' },
            { id: 'B5.2', title: 'Class definition, access specifiers, ::, the this pointer' },
            { id: 'B5.3', title: 'Constructors and destructors (default, copy, explicit)' },
            { id: 'B5.4', title: 'Overloading member functions and operators' },
            { id: 'B5.5', title: 'Single and multiple inheritance, visibility, access levels' },
            { id: 'B5.6', title: 'Type compatibility and casting (static_cast, dynamic_cast)' },
            { id: 'B5.7', title: 'Overriding, virtual and polymorphic functions, const members' },
            { id: 'B5.8', title: 'friend classes and functions' },
            { id: 'B5.9', title: 'Namespaces (named, anonymous, aliases) and scope resolution' } ] }
    ],
    // One entry per lesson id (4 core lessons in cpp-lessons.js + 20 in cpp-topic-lessons.js).
    // area 'cpa' = the lesson is C++ and can map to CPA objectives; area 'outside' = not part of the CPA syllabus.
    lessons: {
        cpp_basics:  { area: 'cpa', blocks: ['B3'], covered: ['B3.2'], partial: ['B3.4'], note: 'Value vs reference parameters; pointer passing is not taught here.' },
        dsa:         { area: 'cpa', blocks: ['B1'], covered: [], partial: ['B1.7'], note: 'Uses std::vector in binary search; the lesson goal is the algorithm.' },
        debugging:   { area: 'cpa', blocks: ['B1', 'B2'], covered: [], partial: ['B1.7', 'B1.9', 'B2.4'], note: 'Vector bounds and unsigned size(); at() throwing out_of_range is mentioned, try/catch is not taught.' },
        git:         { area: 'outside', reason: 'Git workflow is not part of the CPA syllabus.' },
        cpp_variables: { area: 'cpa', blocks: ['B1'], covered: ['B1.4', 'B1.6'], partial: ['B1.2', 'B1.8', 'B1.9'], note: 'Types, ranges, overflow, integer division, static_cast and const; no bitwise, literals or sizeof.' },
        cpp_flow:    { area: 'cpa', blocks: ['B2'], covered: ['B2.1', 'B2.3'], partial: [], note: 'if/else, for, while, break, continue, return. switch and goto are not taught.' },
        cpp_functions: { area: 'cpa', blocks: ['B3'], covered: ['B3.1', 'B3.2', 'B3.3'], partial: ['B3.4'], note: 'Overloading and default arguments are taught; recursion, main() rules and preprocessor are not.' },
        cpp_pointers: { area: 'cpa', blocks: ['B4'], covered: ['B4.2'], partial: ['B4.1', 'B4.4'], note: 'Pointers, & and *, nullptr, ->. Manual new/delete is only shown as a risk; smart pointers are taught instead. No pointer arithmetic or delete[].' },
        cpp_oop:     { area: 'cpa', blocks: ['B5'], covered: [], partial: ['B5.1', 'B5.2', 'B5.3', 'B5.7'], note: 'Encapsulation, constructors (incl. explicit), const members, composition, a short mention of inheritance/virtual. No destructors, this, friend, operator overloading or namespaces.' },
        dsa_collections: { area: 'cpa', blocks: ['B1'], covered: [], partial: ['B1.7'], note: 'std::vector and a struct; the lesson goal is choosing containers (STL is beyond CPA).' },
        dsa_graphs:  { area: 'cpa', blocks: ['B4'], covered: [], partial: ['B4.1'], note: 'Node* links and nullptr reinforce pointers; the lesson goal is data structures.' },
        testing_general: { area: 'outside', reason: 'Test design is a general engineering skill, not a CPA objective.' },
        engineering_modularity: { area: 'outside', reason: 'Software design practice, not a CPA objective.' },
        java_objects: { area: 'outside', reason: 'Java, not C++.' },
        java_collections: { area: 'outside', reason: 'Java, not C++.' },
        linux_shell: { area: 'outside', reason: 'Linux, not part of the CPA syllabus.' },
        linux_bash: { area: 'outside', reason: 'Bash, not part of the CPA syllabus.' },
        sql_basics:  { area: 'outside', reason: 'SQL, not part of the CPA syllabus.' },
        db_schema:   { area: 'outside', reason: 'Database design, not part of the CPA syllabus.' },
        http_basics: { area: 'outside', reason: 'Networking, not part of the CPA syllabus.' },
        delivery_releases: { area: 'outside', reason: 'Release workflow, not part of the CPA syllabus.' },
        career_portfolio: { area: 'outside', reason: 'Career preparation, not part of the CPA syllabus.' },
        career_interviews: { area: 'outside', reason: 'Career preparation, not part of the CPA syllabus.' },
        career_contribute: { area: 'outside', reason: 'Git/pull requests, not part of the CPA syllabus.' }
    }
};
// Per-objective status derived from the lesson entries (best status wins).
CPP_SYLLABUS_MAP.objectiveStatus = function () {
    const out = {};
    CPP_SYLLABUS_MAP.blocks.forEach(b => b.objectives.forEach(o => { out[o.id] = { status: 'gap', lessons: [] }; }));
    Object.entries(CPP_SYLLABUS_MAP.lessons).forEach(([lessonId, l]) => {
        (l.covered || []).forEach(id => { out[id].status = 'covered'; out[id].lessons.push(lessonId); });
        (l.partial || []).forEach(id => { if (out[id].status === 'gap') out[id].status = 'partial'; out[id].lessons.push(lessonId); });
    });
    return out;
};
// Weighted share of the public exam weights that is covered (full weight) or partial (half weight), split per block
// equally across its objectives. A rough, honest indicator, not a prediction of exam results.
CPP_SYLLABUS_MAP.summary = function () {
    const st = CPP_SYLLABUS_MAP.objectiveStatus();
    return CPP_SYLLABUS_MAP.blocks.map(b => {
        const n = b.objectives.length;
        const covered = b.objectives.filter(o => st[o.id].status === 'covered').length;
        const partial = b.objectives.filter(o => st[o.id].status === 'partial').length;
        return { id: b.id, title: b.title, weightPercent: b.weightPercent, objectives: n, covered, partial, gap: n - covered - partial,
            weightedCoveragePercent: Math.round(((covered + partial * 0.5) / n) * b.weightPercent * 10) / 10 };
    });
};
if (typeof module !== 'undefined' && module.exports) module.exports = CPP_SYLLABUS_MAP;
