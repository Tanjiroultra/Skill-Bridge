// IDs describe curriculum concepts, independently of lesson implementation IDs.
const CPP_CURRICULUM = {
    version: 1,
    stages: [
        { id: 'foundations', title: 'Programming foundations' },
        { id: 'reliable-development', title: 'Reliable development' },
        { id: 'algorithms-design', title: 'Algorithms and program design' },
        { id: 'data-networking', title: 'Data and networking', availability: 'planned' },
        { id: 'backend', title: 'Backend services and APIs', availability: 'planned' },
        { id: 'career', title: 'Portfolio and career preparation', availability: 'planned' }
    ],
    competencies: [
        { id: 'cpp_basics', title: 'C++ Fundamentals' },
        { id: 'dsa', title: 'Data Structures & Algorithms' },
        { id: 'debugging', title: 'Debugging & Testing' },
        { id: 'git', title: 'Git & Development Workflow' }
    ],
    subjects: [
        { id: 'cpp-language', stageId: 'foundations', title: 'C++ language' },
        { id: 'algorithms', stageId: 'algorithms-design', title: 'Algorithms and collections' },
        { id: 'quality', stageId: 'reliable-development', title: 'Debugging and testing' },
        { id: 'version-control', stageId: 'reliable-development', title: 'Git workflow' },
        { id: 'oop', stageId: 'foundations', title: 'Object-oriented design', availability: 'planned' },
        { id: 'sql', stageId: 'data-networking', title: 'Databases and SQL', availability: 'planned' },
        { id: 'networking', stageId: 'data-networking', title: 'HTTP, DNS and networks', availability: 'planned' },
        { id: 'apis', stageId: 'backend', title: 'Backend development and APIs', availability: 'planned' },
        { id: 'portfolio', stageId: 'career', title: 'Projects and interview preparation', availability: 'planned' }
    ],
    topics: [
        { id: 'cpp.references', competencyId: 'cpp_basics', subjectId: 'cpp-language', title: 'Values, references, and parameter passing', prerequisites: ['cpp.flow'], lessonId: 'cpp_basics', coverage: 'introductory', availability: 'implemented', estimateMinutes: { study: 15, check: 5, practice: 25 } },
        { id: 'cpp.flow', competencyId: 'cpp_basics', subjectId: 'cpp-language', title: 'Control flow and function logic', prerequisites: [], lessonId: null, coverage: 'none', availability: 'planned', estimateMinutes: { study: 30, check: 5, practice: 30 } },
        { id: 'dsa.search', competencyId: 'dsa', subjectId: 'algorithms', title: 'Binary search and sorted-order assumptions', prerequisites: ['cpp.flow'], lessonId: 'dsa', coverage: 'introductory', availability: 'implemented', estimateMinutes: { study: 15, check: 5, practice: 30 } },
        { id: 'dsa.structures', competencyId: 'dsa', subjectId: 'algorithms', title: 'Data structures and time complexity', prerequisites: ['cpp.flow'], lessonId: 'dsa', coverage: 'partial', coverageNote: 'The lesson explains binary-search complexity; general collection selection is not taught.', availability: 'partial', estimateMinutes: { study: 30, check: 5, practice: 30 } },
        { id: 'debug.bounds', competencyId: 'debugging', subjectId: 'quality', title: 'Array/vector bounds and undefined behavior', prerequisites: ['cpp.flow'], lessonId: 'debugging', coverage: 'introductory', availability: 'implemented', estimateMinutes: { study: 15, check: 5, practice: 25 } },
        { id: 'debug.tests', competencyId: 'debugging', subjectId: 'quality', title: 'Edge cases and test design', prerequisites: ['debug.bounds'], lessonId: 'debugging', coverage: 'partial', coverageNote: 'The lesson covers empty, single-element and typical vector tests; broader test design is planned.', availability: 'partial', estimateMinutes: { study: 20, check: 5, practice: 30 } },
        { id: 'git.snapshots', competencyId: 'git', subjectId: 'version-control', title: 'Working directory, staging, and commits', prerequisites: [], lessonId: 'git', coverage: 'introductory', availability: 'implemented', estimateMinutes: { study: 15, check: 5, practice: 25 } },
        { id: 'git.branches', competencyId: 'git', subjectId: 'version-control', title: 'Branching and collaboration', prerequisites: ['git.snapshots'], lessonId: 'git', coverage: 'partial', coverageNote: 'Local branch creation is taught; pull requests, merging and remote collaboration are planned.', availability: 'partial', estimateMinutes: { study: 30, check: 5, practice: 30 } }
    ],
    stageDescriptions: {
        foundations: 'Build a clear mental model of code, data and program structure.',
        'reliable-development': 'Make changes safely, track your work and test your assumptions.',
        'algorithms-design': 'Choose useful structures and solve problems efficiently.',
        'data-networking': 'Understand how applications store data and communicate.',
        backend: 'Bring data, services and APIs together in dependable applications.',
        career: 'Turn practice into projects you can explain and share.'
    },
    futureTopics: [
        {id:'cpp.pointers',subjectId:'cpp-language',title:'Pointers and memory',prerequisites:['cpp.references'],summary:'Addresses, dereferencing and object lifetimes.',estimateMinutes:{study:45,check:10,practice:45}},
        {id:'cpp.oop',subjectId:'oop',title:'Classes and object-oriented programming',prerequisites:['cpp.flow'],summary:'Encapsulation, constructors and composition.',estimateMinutes:{study:90,check:15,practice:90}},
        {id:'dsa.collections',subjectId:'algorithms',title:'Arrays, vectors and sorting',prerequisites:['cpp.flow'],summary:'Store, traverse and sort collections.',estimateMinutes:{study:60,check:10,practice:60}},
        {id:'dsa.graphs',subjectId:'algorithms',title:'Linked lists, trees and graphs',prerequisites:['dsa.structures'],summary:'Model relationships and traverse connected data.',estimateMinutes:{study:180,check:20,practice:180}},
        {id:'data.sql',subjectId:'sql',title:'SQL and relational databases',prerequisites:['cpp.flow'],summary:'Tables, queries, joins and data integrity.',estimateMinutes:{study:150,check:20,practice:150}},
        {id:'network.http',subjectId:'networking',title:'HTTP and networking fundamentals',prerequisites:[],summary:'Requests, responses, DNS and network boundaries.',estimateMinutes:{study:90,check:15,practice:60}},
        {id:'backend.rest',subjectId:'apis',title:'Backend applications and REST APIs',prerequisites:['data.sql','network.http'],summary:'Routes, validation, service boundaries and API design.',estimateMinutes:{study:180,check:20,practice:240}},
        {id:'backend.auth',subjectId:'apis',title:'Authentication concepts',prerequisites:['backend.rest'],summary:'Identity, sessions, permissions and secure credential handling.',estimateMinutes:{study:90,check:15,practice:90}},
        {id:'backend.delivery',subjectId:'apis',title:'Service testing and deployment',prerequisites:['backend.rest','debug.tests'],summary:'Integration checks and repeatable delivery workflows.',estimateMinutes:{study:120,check:15,practice:120}},
        {id:'career.portfolio',subjectId:'portfolio',title:'Portfolio and interview preparation',prerequisites:['backend.delivery'],summary:'Explain design decisions, demonstrate projects and practise interviews.',estimateMinutes:{study:90,check:15,practice:180}}
    ].map(topic=>({...topic,availability:'planned',coverage:'none',lessonId:null})),
    milestones: [
        { id: 'project.search', title: 'Search application', description: 'Design and test a searchable collection with documented complexity.', prerequisites:['dsa.search','dsa.collections'],stageId:'algorithms-design',availability:'planned',estimateHours:[4,8] },
        { id: 'project.console', title: 'Tested console utility', prerequisites: ['cpp.flow', 'cpp.references', 'debug.tests', 'git.snapshots'], stageId: 'reliable-development', availability: 'planned', estimateHours: [3, 5] },
        { id: 'project.task-manager', title: 'Searchable task manager', prerequisites: ['dsa.search', 'dsa.structures', 'git.branches'], stageId: 'algorithms-design', availability: 'planned', estimateHours: [6, 10] },
        { id:'project.database',title:'Database-backed application',description:'Store and retrieve application data with a relational schema.',prerequisites:['data.sql'],stageId:'data-networking',availability:'planned',estimateHours:[8,12] },
        { id:'project.capstone',title:'Capstone and portfolio project',description:'Plan a useful software application with tests, documentation and a clear design story; choose its specialization later.',prerequisites:['testing.general','career.portfolio'],stageId:'career',availability:'planned',estimateHours:[25,40] },
        { id: 'project.backend', title: 'Database-backed API portfolio project', prerequisites: [], requiredSubjectIds: ['oop', 'sql', 'networking', 'apis'], stageId: 'backend', availability: 'planned', estimateHours: [20, 40] }
    ]
};
// Career presentation groups existing subjects without changing diagnostic topic IDs or prerequisites.
CPP_CURRICULUM.careerPath = {
    title: 'Software Engineer',
    subtitle: 'Programming, Problem Solving & Software Development',
    phases: [
        {id:'foundations',title:'Programming and Development Foundations',period:'Approx. 2–3 months',description:'Learn programming, object-oriented concepts and everyday development tools.',subjectIds:['cpp-language','java-oop','version-control','linux']},
        {id:'algorithms-design',title:'Problem Solving and Program Design',period:'Approx. 2–4 months of practice',description:'Choose data structures, reason about algorithms and debug programs carefully.',subjectIds:['algorithms','quality']},
        {id:'data-networking',title:'Data and Connected Systems',period:'Approx. 1–3 months',description:'Understand relational data, networking and how software components communicate.',subjectIds:['sql','networking','db-design']},
        {id:'reliable-development',title:'Software Engineering Practices',period:'Develop throughout project work',description:'Design maintainable software, test its behavior and learn repeatable release workflows.',subjectIds:['engineering-design','general-testing','release-engineering']},
        {id:'career',title:'Projects and Career Preparation',period:'Throughout the journey',description:'Build practical projects, document decisions and prepare to explain your work.',subjectIds:['portfolio','interviews','open-source']}
    ],
    optionalPaths: [
        {id:'backend',optional:true,title:'Backend Development',period:'Optional specialization · pace varies',description:'Explore services, REST APIs, authentication, ORM and containers after the common foundations.',subjectIds:['spring','apis','auth','orm','service-testing','docker']},
        {id:'cloud-devops',optional:true,title:'Cloud and DevOps',period:'Optional specialization · pace varies',description:'Explore cloud infrastructure, delivery pipelines, caching, observability and system design.',subjectIds:['cloud','cicd','redis','observability','system-design']},
        {id:'ai-integration',optional:true,title:'AI Integration',period:'Optional parallel learning · pace varies',description:'Explore Python, model APIs, structured outputs and responsible AI integration.',subjectIds:['python','llm','prompts','rag','responsible-ai']}
    ]
};
const CPP_PLANNED_SUBJECTS = [
    ['engineering-design','Software Design and Maintainability','reliable-development'],['general-testing','Software Testing','reliable-development'],['release-engineering','Build and Release Workflows','reliable-development'],
    ['java-oop','Java and Object-Oriented Programming','foundations'],['linux','Linux and Bash','foundations'],
    ['spring','Java Spring Boot','backend'],['auth','Authentication and Authorization','backend'],['db-design','Relational Database Design','backend'],['orm','ORM Concepts','backend'],['service-testing','Backend Testing','backend'],['docker','Docker','backend'],
    ['cloud','Cloud Fundamentals and AWS Basics','reliable-development'],['cicd','CI/CD','reliable-development'],['redis','Redis and Caching','reliable-development'],['observability','Logging and Monitoring','reliable-development'],['system-design','Introductory System Design','reliable-development'],
    ['python','Python Fundamentals','ai-integration'],['llm','LLM APIs and Structured Outputs','ai-integration'],['prompts','Prompt Design','ai-integration'],['rag','Retrieval-Augmented Generation','ai-integration'],['responsible-ai','Responsible AI-assisted Development','ai-integration'],
    ['interviews','Interview Preparation','career'],['open-source','Open-source Contributions','career']
];
CPP_CURRICULUM.stages.push({id:'ai-integration',title:'AI Integration',availability:'planned'});
CPP_CURRICULUM.subjects.push(...CPP_PLANNED_SUBJECTS.map(([id,title,stageId])=>({id,title,stageId,availability:'planned'})));
const CPP_SUBJECT_NAMES = {'cpp-language':'C++ Fundamentals','algorithms':'Data Structures and Algorithms','version-control':'Git and GitHub','quality':'Debugging and Testing','sql':'SQL and PostgreSQL','networking':'Networking Fundamentals','apis':'REST APIs','portfolio':'Portfolio, Projects and Documentation'};
CPP_CURRICULUM.subjects.forEach(subject=>{if(CPP_SUBJECT_NAMES[subject.id])subject.title=CPP_SUBJECT_NAMES[subject.id];});
const CPP_PATH_TOPICS = [
    ['engineering.modularity','engineering-design','Modularity and maintainable design','Separate responsibilities and explain the tradeoffs of a design.'],
    ['testing.general','general-testing','Tests, assertions and regression checks','Choose tests from requirements and preserve expected behavior when changing code.'],
    ['delivery.releases','release-engineering','Builds, releases and reproducibility','Understand how source code becomes a tested, versioned software release.'],
    ['cpp.variables','cpp-language','Variables and data types','Read and update typed values.'],
    ['cpp.functions','cpp-language','Functions and decomposition','Break a program into reusable functions.'],
    ['java.objects','java-oop','Java classes and objects','Model state and behavior with classes.'],
    ['java.collections','java-oop','Collections and exceptions','Use collections and handle recoverable errors.'],
    ['linux.shell','linux','Shell navigation and permissions','Navigate files and understand access permissions.'],
    ['linux.bash','linux','Bash scripting','Automate a small repeatable workflow.'],
    ['spring.services','spring','Spring Boot application structure','Connect controllers, services and application configuration.'],
    ['auth.identity','auth','Sessions, tokens and permissions','Distinguish authentication from authorization.'],
    ['db.schema','db-design','Schema design and constraints','Design normalized data with explicit integrity rules.'],
    ['orm.mapping','orm','Object-relational mapping','Understand entities, relations and query behavior.'],
    ['testing.integration','service-testing','Unit and integration testing','Test behavior at function and service boundaries.'],
    ['docker.containers','docker','Containers and images','Package an application with repeatable runtime dependencies.'],
    ['cloud.aws','cloud','AWS and cloud fundamentals','Understand compute, storage, networking and cost boundaries.'],
    ['delivery.pipelines','cicd','Build and delivery pipelines','Automate checks and controlled releases.'],
    ['scaling.cache','redis','Caching with Redis','Understand cache keys, expiration and invalidation.'],
    ['operations.logs','observability','Logs, metrics and monitoring','Observe failures and reason about service behavior.'],
    ['design.systems','system-design','Service boundaries and scaling','Explore reliability, tradeoffs and bottlenecks.'],
    ['python.basics','python','Python syntax and data structures','Write small scripts using functions and collections.'],
    ['ai.apis','llm','LLM APIs and structured outputs','Call a model API and validate a structured response.'],
    ['ai.prompts','prompts','Prompt design and evaluation','Write bounded instructions and evaluate output quality.'],
    ['ai.rag','rag','Retrieval-augmented generation','Ground responses with retrieved context and citations.'],
    ['ai.responsibility','responsible-ai','Review, privacy and responsible use','Evaluate generated code and protect sensitive input.'],
    ['career.interviews','interviews','Technical interview practice','Explain algorithms, debugging and design decisions.'],
    ['career.contribute','open-source','Contributing through pull requests','Review an issue, make a focused change and explain it.']
];
CPP_CURRICULUM.futureTopics.push(...CPP_PATH_TOPICS.map(([id,subjectId,title,summary])=>({id,subjectId,title,summary,prerequisites:[],availability:'planned',coverage:'none',lessonId:null,estimateMinutes:{study:60,check:10,practice:60}})));
CPP_CURRICULUM.pathPrerequisites = {
    'engineering.modularity':['cpp.functions'], 'testing.general':['debug.tests'], 'delivery.releases':['git.snapshots','testing.general'],
    'cpp.functions':['cpp.flow'], 'java.collections':['java.objects'], 'linux.bash':['linux.shell'],
    'spring.services':['java.objects','data.sql','network.http'], 'auth.identity':['backend.rest'],
    'db.schema':['data.sql'], 'orm.mapping':['db.schema','java.objects'], 'testing.integration':['debug.tests','backend.rest'],
    'docker.containers':['linux.shell','backend.rest'], 'cloud.aws':['network.http'],
    'delivery.pipelines':['docker.containers','git.branches'], 'scaling.cache':['backend.rest'],
    'operations.logs':['backend.rest'], 'design.systems':['backend.rest','data.sql'],
    'ai.apis':['python.basics','network.http'], 'ai.prompts':['ai.apis'], 'ai.rag':['ai.apis','data.sql'],
    'ai.responsibility':['ai.apis'], 'career.contribute':['git.branches']
};
// Add prerequisite metadata only to the new topics; the existing relationships stay unchanged.
CPP_CURRICULUM.futureTopics.forEach(topic=>{if(CPP_CURRICULUM.pathPrerequisites[topic.id])topic.prerequisites=CPP_CURRICULUM.pathPrerequisites[topic.id];});
CPP_CURRICULUM.subjectTopicIds = {
    'cpp-language':['cpp.variables','cpp.flow','cpp.functions','cpp.references','cpp.pointers','cpp.oop'],
    'java-oop':['java.objects','java.collections']
};
CPP_CURRICULUM.projectSubjects = {'project.console':'cpp-language','project.task-manager':'java-oop','project.search':'algorithms','project.database':'sql','project.backend':'spring','project.capstone':'portfolio'};
CPP_CURRICULUM.milestones.push({id:'project.ai-backend',title:'AI-enhanced backend application',description:'Plan a backend feature using a model API, validated outputs and reviewable behavior.',prerequisites:['backend.rest','ai.apis','ai.responsibility'],stageId:'ai-integration',availability:'planned',estimateHours:[12,20]});
CPP_CURRICULUM.projectSubjects['project.ai-backend']='llm';
// Portfolio preparation follows the shared release workflow, not a backend specialization.
CPP_CURRICULUM.futureTopics.find(t=>t.id==='career.portfolio').prerequisites=['delivery.releases'];
CPP_CURRICULUM.topics.forEach(topic=>{
    const summaries={
        'cpp.references':'Distinguish independent values from aliases and explain when a function modifies its caller.',
        'cpp.flow':'Trace conditions, loops and return values to explain a function’s behavior.',
        'dsa.search':'Use sorted order and shrinking ranges to reason about binary search.',
        'dsa.structures':'Choose collections for a task and reason about time complexity; the available lesson covers only binary-search complexity.',
        'debug.bounds':'Identify invalid indices and explain why undefined behavior has no guaranteed output.',
        'debug.tests':'Choose edge cases that expose boundary and initialization errors.',
        'git.snapshots':'Distinguish working edits, staged snapshots and local commits.',
        'git.branches':'Use local branches and understand how publishing and review support collaboration; remote collaboration content is planned.'
    };
    topic.summary=summaries[topic.id];
});
// Introductory topic lessons (careers/cpp-topic-lessons.js) for the common Software Engineer path.
// Optional specializations stay planned. Diagnostic competencies still map only to the four core lessons.
CPP_CURRICULUM.topicLessons = {
    'cpp.variables':'cpp_variables','cpp.flow':'cpp_flow','cpp.functions':'cpp_functions','cpp.pointers':'cpp_pointers','cpp.oop':'cpp_oop',
    'java.objects':'java_objects','java.collections':'java_collections','linux.shell':'linux_shell','linux.bash':'linux_bash',
    'dsa.collections':'dsa_collections','dsa.graphs':'dsa_graphs','testing.general':'testing_general',
    'data.sql':'sql_basics','db.schema':'db_schema','network.http':'http_basics',
    'engineering.modularity':'engineering_modularity','delivery.releases':'delivery_releases',
    'career.portfolio':'career_portfolio','career.interviews':'career_interviews','career.contribute':'career_contribute'
};
[...CPP_CURRICULUM.topics,...CPP_CURRICULUM.futureTopics].forEach(topic=>{
    const lessonId=CPP_CURRICULUM.topicLessons[topic.id];
    if(lessonId)Object.assign(topic,{lessonId,availability:'implemented',coverage:'introductory'});
});
// Partially covered core topics point to the topic lesson that teaches the rest.
CPP_CURRICULUM.relatedTopics = {'dsa.structures':'dsa.collections','debug.tests':'testing.general','git.branches':'career.contribute'};
['oop','sql','networking','java-oop','linux','db-design','engineering-design','general-testing','release-engineering','portfolio','interviews','open-source']
    .forEach(id=>{const subject=CPP_CURRICULUM.subjects.find(s=>s.id===id);if(subject)subject.availability='implemented';});
if (typeof module !== 'undefined') module.exports = CPP_CURRICULUM;
