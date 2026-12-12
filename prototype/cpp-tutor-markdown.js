/* A deliberately small Markdown subset. All source content remains text nodes;
   no HTML, links, images, attributes, entities or arbitrary tags are interpreted. */
(function(g,f){const api=f();if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.CppTutorMarkdown=api;})(globalThis,function(){
    function render(source,parent){
        const doc=parent.ownerDocument||document;
        const node=(tag,text,target)=>{const el=doc.createElement(tag);if(text!==undefined)el.textContent=text;target.appendChild(el);return el;};
        function inline(text,target,depth=0){
            // A literal <br> from the model becomes a line break element; no other markup is interpreted.
            const parts=String(text).split(/<br\s*\/?>/i);
            if(parts.length>1){parts.forEach((part,i)=>{if(i)node('br',undefined,target);inline(part,target,depth);});return;}
            if(depth>4){target.appendChild(doc.createTextNode(text));return;}
            const tokens=/(`{1,2})([^`\n]+?)\1|\*\*([^\n]+?)\*\*/g;let last=0,match;
            while((match=tokens.exec(text))){
                target.appendChild(doc.createTextNode(text.slice(last,match.index)));
                if(match[1])node('code',match[2],target);
                else inline(match[3],node('strong',undefined,target),depth+1);
                last=tokens.lastIndex;
            }
            target.appendChild(doc.createTextNode(text.slice(last)));
        }
        const lines=String(source).replace(/\r\n?/g,'\n').split('\n');
        const row=line=>/^\s{0,3}\|.*\|\s*$/.test(line);
        const cells=line=>line.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
        const divider=line=>/^\s{0,3}\|?(?:\s*:?-{2,}:?\s*\|)+\s*:?-{0,}:?\s*\|?\s*$/.test(line);
        const fence=line=>/^\s{0,3}(`{3,}|~{3,})[^`~]*$/.exec(line);
        const item=line=>/^\s{0,3}(?:([-+*])\s+|(\d{1,6})[.)]\s+)(.*)$/.exec(line);
        let index=0;
        while(index<lines.length){
            if(!lines[index].trim()){index++;continue;}
            const opening=fence(lines[index]);
            if(opening){
                index++;const code=[];
                while(index<lines.length&&!new RegExp('^\\s{0,3}'+opening[1][0]+'{'+opening[1].length+',}\\s*$').test(lines[index]))code.push(lines[index++]);
                if(index<lines.length)index++;
                // A reply wrapped in a ```markdown fence is prose, not code.
                if(/^\s{0,3}(?:`{3,}|~{3,})\s*(?:markdown|md)\s*$/i.test(opening[0])){render(code.join('\n'),parent);continue;}
                node('code',code.join('\n'),node('pre',undefined,parent));continue;
            }
            if(row(lines[index])){
                const wrap=node('div',undefined,parent);wrap.className='tutor-table';const table=node('table',undefined,wrap);let header=true;
                while(index<lines.length&&row(lines[index])){
                    if(divider(lines[index])){index++;continue;}
                    const tr=node('tr',undefined,node(header&&row(lines[index+1]||'')&&divider(lines[index+1]||'')?'thead':'tbody',undefined,table));
                    for(const c of cells(lines[index]))inline(c,node(header&&divider(lines[index+1]||'')?'th':'td',undefined,tr));
                    header=false;index++;
                }
                continue;
            }
            const heading=/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(lines[index]);
            if(heading){inline(heading[2],node('h'+Math.min(heading[1].length+3,6),undefined,parent));index++;continue;}
            const first=item(lines[index]);
            if(first){
                const list=node(first[2]?'ol':'ul',undefined,parent);
                if(first[2]&&first[2]!=='1')list.start=Number(first[2]);
                while(index<lines.length){const current=item(lines[index]);if(!current||!!current[2]!==!!first[2])break;inline(current[3],node('li',undefined,list));index++;}
                continue;
            }
            const paragraph=node('p',undefined,parent);
            do{
                inline(lines[index++],paragraph);
                if(index>=lines.length||!lines[index].trim()||fence(lines[index])||row(lines[index])||/^\s{0,3}#{1,6}\s/.test(lines[index])||item(lines[index]))break;
                node('br',undefined,paragraph);
            }while(index<lines.length);
        }
    }
    return {render};
});
