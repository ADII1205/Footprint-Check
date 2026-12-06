import {categories,normalizeUrl,state,metrics,makeReport} from './core.mjs';
const $=s=>document.querySelector(s), key='footprint-check-v1';
let items=[];try { const q=JSON.parse(localStorage.getItem(key)||'[]'); if(Array.isArray(q))items=q.filter(x=>typeof x.name==='string'&&typeof x.id==='string'&&x.findings&&Object.entries(x.findings).every(([k,v])=>Object.hasOwn(categories,k)&&['open','closed'].includes(v))).map(x=>({...x,url:normalizeUrl(x.url)})); } catch {}
const announce=t=>$('#status').textContent=t;
function persist(msg){try{localStorage.setItem(key,JSON.stringify(items));announce(msg)}catch{announce('Browser storage is unavailable. Export before you close this page.')}render()}
function el(tag,value,cls){const n=document.createElement(tag);if(value)n.textContent=value;if(cls)n.className=cls;return n}
function action(label,fn){const b=el('button',label,'text');b.type='button';b.onclick=fn;return b}
function render(){
 const count=metrics(items);for(const k of Object.keys(count))$('#'+k).textContent=count[k];
 const filter=$('#filter').value, mount=$('#queue');mount.replaceChildren();
 const visible=items.filter(x=>filter==='all'||filter===state(x));
 if(!visible.length)mount.append(el('p',items.length?'No profiles match this filter.':'Nothing here yet. Add a profile or try the fictional audit.'));
 for(const x of visible){
  const card=el('article',null,'card'),header=el('div',null,'row'),name=el('h3',x.name);
  const link=el('a',new URL(x.url).hostname);link.href=x.url;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','Open '+x.name+' in a new tab'); 
  header.append(name,action('Remove',()=>{items=items.filter(y=>y.id!==x.id);persist('Profile removed.');$('#filter').focus()}));
  card.append(header,link,el('p',state(x)==='pending'?'Needs cleanup':state(x)==='resolved'?'Resolved':'No findings logged'));
  const list=el('div',null,'checks');
  for(const [k,label] of Object.entries(categories)){const l=el('label'),sel=el('select');const control=x.id+'-'+k;sel.id=control;l.htmlFor=control;l.append(label);for(const [v,t] of [['','Not flagged'],['open','To clean up'],['closed','Resolved']]){let opt=el('option',t);opt.value=v;sel.append(opt)}sel.value=x.findings[k]||'';sel.onchange=()=>{if(sel.value)x.findings[k]=sel.value;else delete x.findings[k];persist('Review updated.');(document.getElementById(control)||$('#filter')).focus()};l.append(sel);list.append(l)}
  card.append(list);mount.append(card);
 }
}
$('#profile').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);try{const url=normalizeUrl(f.get('url')),name=f.get('name').trim();if(!name)throw Error('Enter a profile name.');if(items.some(x=>x.url===url))throw Error('That profile is already in this audit.');items.unshift({id:crypto.randomUUID(),name,url,findings:{}});e.target.reset();$('#filter').value='all';persist('Profile added.')}catch(err){announce(err.message)}};
$('#filter').onchange=render;
$('#sample').onclick=()=>{const d=[{id:'fiction-portfolio',name:'Sample portfolio',url:'https://example.com/portfolio',findings:{contact:'open',photos:'closed'}},{id:'fiction-blog',name:'Sample blog',url:'https://example.org/blog',findings:{old:'closed'}}];items.push(...d.filter(x=>!items.some(y=>y.id===x.id||y.url===x.url)));$('#filter').value='all';persist('Fictional examples are in your queue.')};
$('#clear').onclick=()=>{if(!items.length)return;if(confirm('Clear every profile and finding from this browser?')){items=[];persist('Workspace cleared.')}};
$('#export').onclick=()=>{if(!items.length){announce('Add a profile before exporting.');return}const a=el('a'),url=URL.createObjectURL(new Blob([makeReport(items)],{type:'text/plain;charset=utf-8'}));a.href=url;a.download='footprint-cleanup.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);announce('Cleanup checklist exported.')};
render();
