const assert=require('node:assert/strict');
const markdown=require('../prototype/cpp-tutor-markdown.js');
let groups=0;
function node(tag,doc){
    return {tag,ownerDocument:doc,children:[],appendChild(n){this.children.push(n);return n;},
        get textContent(){return this.children.map(n=>n.textContent).join('');},set textContent(text){this.children=[{tag:'#text',textContent:String(text)}];},
        set innerHTML(value){throw Error('Untrusted HTML must never be parsed');}};
}
function render(text){const doc={createElement:tag=>node(tag,doc),createTextNode:text=>({tag:'#text',textContent:text})};const root=node('div',doc);markdown.render(text,root);return root;}
const find=(n,tag)=>[...(n.tag===tag?[n]:[]),...(n.children||[]).flatMap(c=>find(c,tag))];
function test(name,fn){fn();groups++;console.log('PASS',name);}
test('headings, paragraphs, explicit newlines and both list types have semantic safe elements',()=>{
    const root=render('# Concept\n\nA paragraph.\nAnother line.\n\n## Details\n- One\n- Two\n\n3. Third\n4. Fourth');
    assert.equal(find(root,'h4')[0].textContent,'Concept');assert.equal(find(root,'h5')[0].textContent,'Details');assert.equal(find(root,'br').length,1);assert.equal(find(root,'ul').length,1);assert.equal(find(root,'ol').length,1);assert.equal(find(root,'li').length,4);assert.equal(find(root,'ol')[0].start,3);
});
test('tables, literal <br> and ```markdown wrappers render as readable text, never as raw pipes, tags or code',()=>{
    const root=render('| Aspect | Copy | Reference |\n|--------|------|-----------|\n| Syntax | `int b = a;`<br>`b++;` | `int& r = a;` |\n| Effect | **separate** | same object |\n\nAfter the table.');
    assert.equal(find(root,'table').length,1);assert.equal(find(root,'th').length,3);assert.equal(find(root,'td').length,6);assert.equal(find(root,'br').length,1);
    assert.doesNotMatch(root.textContent,/\||<br>|---/);assert.equal(find(root,'p').at(-1).textContent,'After the table.');
    const wrapped=render('```markdown\n#### Quick check\n- **Copy** = own box\n```');assert.equal(find(wrapped,'pre').length,0);assert.equal(find(wrapped,'li').length,1);assert.equal(find(wrapped,'strong')[0].textContent,'Copy');
    assert.equal(find(render('```cpp\nint a = 1;\n```'),'pre').length,1,'real code stays code');
});
test('bold and inline code format without exposing markers or interpreting code as markup',()=>{
    const root=render('**Simple example** uses **`coins`** and `int& ref`.');
    assert.equal(find(root,'strong').length,2);assert.equal(find(root,'code').length,2);assert.equal(root.textContent,'Simple example uses coins and int& ref.');
    assert.equal(render('`**literal**`').textContent,'**literal**');
});
test('fenced C++ blocks preserve syntax, indentation, less-than signs and English identifiers exactly',()=>{
    const code='#include <iostream>\nint main() {\n    int n = 3;\n    std::cout << n << "\\n";\n}';
    const root=render('বাংলা ব্যাখ্যা।\n\n```cpp\n'+code+'\n```\n\nDone.');assert.equal(find(root,'pre')[0].textContent,code);assert.equal(find(root,'code')[0].textContent,code);assert.ok(!root.textContent.includes('```'));assert.ok(root.textContent.includes('বাংলা ব্যাখ্যা'));
});
test('HTML, scripts, event handlers, entities, javascript links and image Markdown stay inert text',()=>{
    const attack='<script>alert(1)</script>\n<img src=x onerror=alert(2)>\n[click](javascript:alert(3))\n![image](data:text/html,evil)\n&lt;svg/onload=alert(4)&gt;\n```cpp" onmouseover="evil\n<iframe srcdoc="evil"></iframe>\n```';
    const root=render(attack);for(const tag of ['script','img','a','iframe','svg','input','style'])assert.equal(find(root,tag).length,0);assert.ok(root.textContent.includes('javascript:'));assert.ok(root.textContent.includes('<script>'));assert.ok(root.textContent.includes('&lt;'));
});
test('malformed and long delimiter text is handled without HTML parsing or recursive nesting',()=>{
    assert.equal(render('Unclosed **bold and `code').textContent,'Unclosed **bold and `code');
    const root=render('~~~cpp\nint x = 1;');assert.equal(find(root,'code')[0].textContent,'int x = 1;');
    const long='x'+('`'.repeat(15000));assert.equal(render(long).textContent,long);
});
console.log(groups+' safe tutor Markdown test groups passed.');
