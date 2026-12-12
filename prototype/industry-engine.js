const IndustryEngine=(()=>{
    const skills=typeof module!=='undefined'?require('./careers/skill-registry.js'):SkillRegistry;
    const careers=typeof module!=='undefined'?require('./careers/career-registry.js'):CareerRegistry;
    const policy={freshDays:90,version:1};
    function validateSource(record){
        const r=record;
        const fail=()=>{throw Error('Invalid or unsupported industry evidence.');};
        if(!r||r.version!==1||typeof r.id!=='string'||!/^[-a-z0-9.]{3,100}$/.test(r.id)||!careers.profiles.some(c=>c.id===r.role)||!['BD','US','global'].includes(r.market)||!['entry','experienced','all'].includes(r.seniority)||!['occupation','posting'].includes(r.kind)||!['pending','source-checked'].includes(r.reviewStatus))return fail();
        for(const field of ['sourceOrganization','sourceTitle','permission','reviewNote','extractionMethod'])if(typeof r[field]!=='string'||!r[field].trim()||r[field].length>1000)return fail();
        let url;try{url=new URL(r.sourceUrl);}catch{return fail();}
        if(url.protocol!=='https:'||url.username||url.password||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(url.hostname)||url.href.length>1000)return fail();
        if(r.licenseUrl!==undefined){let license;try{license=new URL(r.licenseUrl);}catch{return fail();}if(license.protocol!=='https:'||license.username||license.password||license.href.length>1000)return fail();}
        if(typeof r.collectedAt!=='string'||!Number.isFinite(Date.parse(r.collectedAt))||(r.publishedAt!==null&&(typeof r.publishedAt!=='string'||!Number.isFinite(Date.parse(r.publishedAt))))||typeof r.excerpt!=='string'||r.excerpt.length<2||r.excerpt.length>3000)return fail();
        return r;
    }
    function validate(r){
        validateSource(r);const fail=()=>{throw Error('Invalid or unsupported industry evidence.');};
        if(!Array.isArray(r.skills)||r.skills.length>50||!r.skills.length)return fail();
        const seen=new Set();
        for(const s of r.skills){const id=skills.normalize(s.id);if(id!==s.id||seen.has(id)||!['occupational','required','preferred'].includes(s.requirement)||typeof s.phrase!=='string'||s.phrase.length<2||!r.excerpt.toLowerCase().includes(s.phrase.toLowerCase())||(r.kind==='occupation')!==(s.requirement==='occupational'))return fail();seen.add(id);}
        return r;
    }
    function ingest(records){
        if(!Array.isArray(records)||records.length>500)throw Error('Expected at most 500 evidence records.');
        const seen=new Set(),ids=new Set();
        return records.map(validate).filter(r=>{if(ids.has(r.id))throw Error('Duplicate evidence ID.');ids.add(r.id);const url=new URL(r.sourceUrl);url.hash='';for(const key of [...url.searchParams.keys()])if(/^utm_|^(fbclid|gclid)$/i.test(key))url.searchParams.delete(key);url.searchParams.sort();const signature=[url.href,r.role,r.market,r.seniority,r.kind].join('|');if(seen.has(signature))return false;seen.add(signature);return true;});
    }
    function aggregate(records,{role,market='BD',seniority='entry',now=Date.now(),freshDays=policy.freshDays}={}){
        if(!careers.profiles.some(c=>c.id===role)||!['BD','US','global'].includes(market)||!['entry','experienced','all'].includes(seniority)||!Number.isFinite(freshDays)||freshDays<1||freshDays>3650)throw Error('Invalid industry filters.');
        const all=ingest(records).filter(r=>r.role===role&&r.market===market&&(seniority==='all'||r.seniority===seniority||r.seniority==='all'));
        const dated=r=>r.kind==='posting'&&r.publishedAt?Math.min(Date.parse(r.collectedAt),Date.parse(r.publishedAt)):Date.parse(r.collectedAt);
        const current=all.filter(r=>r.reviewStatus==='source-checked'&&Date.parse(r.collectedAt)<=now&&(!r.publishedAt||Date.parse(r.publishedAt)<=now)&&now-dated(r)<=freshDays*86400000);
        const postings=current.filter(r=>r.kind==='posting');
        // Pending (not yet human-reviewed) postings are reported separately as a labelled sample.
        // They never count as verified evidence and never feed the skill-gap analysis.
        const sample=all.filter(r=>r.reviewStatus==='pending'&&r.kind==='posting'&&Date.parse(r.collectedAt)<=now&&(!r.publishedAt||Date.parse(r.publishedAt)<=now)&&now-dated(r)<=freshDays*86400000);
        return {role,market,seniority,records:current,qualifyingPostings:postings.length,stale:all.filter(r=>now-dated(r)>freshDays*86400000).length,pending:all.filter(r=>r.reviewStatus==='pending').length,
            skills:skills.skills.map(s=>({id:s.id,sources:current.filter(r=>r.skills.some(x=>x.id===s.id)).map(r=>({id:r.id,url:r.sourceUrl,kind:r.kind,requirement:r.skills.find(x=>x.id===s.id).requirement})),postingCount:postings.filter(r=>r.skills.some(x=>x.id===s.id)).length})).filter(s=>s.sources.length),
            sample,sampleSkills:skills.skills.map(s=>({id:s.id,count:sample.filter(r=>r.skills.some(x=>x.id===s.id)).length})).filter(s=>s.count).sort((a,b)=>b.count-a.count||a.id.localeCompare(b.id)),
            comparisonAvailable:false,limitation:'Collected sources are a limited sample. Occupational classifications are not vacancy demand; Bangladesh/global comparisons need comparable current samples.'};
    }
    return {policy,validateSource,validate,ingest,aggregate};
})();
if(typeof module!=='undefined')module.exports=IndustryEngine;
