import {findings,sample,scan,scanReport} from './scan.mjs';
const $=s=>document.querySelector(s);
let rows=[], revision=0;
function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
function notify(txt){$('#scan-status').textContent=txt}
function show(next){rows=next.map(r=>({...r,done:false}));const m=$('#scan-results');m.replaceChildren();
 for(const r of rows){
  const item=node('article','');item.className='evidence';
  const title=node('h3',findings[r.kind][0]);title.append(node('span',String(r.count)));item.append(title,node('p',findings[r.kind][1]));
  const l=node('label','');const ck=document.createElement('input');ck.type='checkbox';ck.onchange=()=>{r.done=ck.checked};l.append(ck,' Mark as reviewed');item.append(l);m.append(item);
 }
 $('#scan-download').disabled=!rows.length;
}
$('#scan-example').onclick=()=>{revision++;show(scan(JSON.stringify(sample)));notify('Fictional example loaded. No raw values are shown.')};
$('#scan-form').onsubmit=async e=>{
 e.preventDefault();const f=$('#scan-file').files[0];const version=++revision;show([]);
 if(!f){notify('Choose a JSON profile file first.');return;}
 if(f.size>1_000_000){notify('Choose a JSON profile file under 1 MB.');return;}
 try{const parsed=scan(await f.text());if(version!==revision)return;show(parsed);notify(parsed.length?'Review the categories below. An export alone doesn’t prove any field is public.':'No supported profile fields found. This is not proof that your profile is private.')}
 catch(err){if(version===revision)notify(err instanceof SyntaxError?'Invalid JSON. Choose an extracted profile JSON file, not the ZIP archive.':err.message)}
};
$('#scan-clear').onclick=()=>{revision++;$('#scan-form').reset();show([]);notify('Import and results cleared.')};
$('#scan-download').onclick=()=>{
 const url=URL.createObjectURL(new Blob([scanReport(rows)],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='footprint-export-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
};
