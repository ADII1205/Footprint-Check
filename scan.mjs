const KEYSETS = {
  email:['email','e mail','public email','email address'],
  phone:['phone','phone number','mobile','mobile number','public phone'],
  location:['location','city','hometown','address','street address','public location'],
  links:['website','website url','url','profile url','blog','links','social links','external url'],
  bio:['bio','biography','about','description','public bio']
};
const CONTAINERS=new Set(['profile','account','personal information','profile information','profile user','profile info','string map data','user','data']);
const normalize=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const email=/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
function populated(x){return typeof x==='string'&&x.trim().length>0}
function strings(v){
 if(Array.isArray(v))return v.slice(0,20).flatMap(x=>populated(x)?[x.trim()]:[]);
 if(v && typeof v==='object')return populated(v.value)?[v.value.trim()]:[];
 return populated(v)?[v.trim()]:[];
}
export const findings = Object.freeze({
 email:['Email address','Check whether a signed-out visitor can see it. Remove it from your public profile if you don’t need it.'],
 phone:['Phone number','Review your public contact settings. Keep recovery numbers private.'],
 location:['Location field','Remove exact addresses and consider showing only a broad region.'],
 links:['Profile or website link','Review which profiles you intentionally link together. Remove old or unwanted links.']
});
export const sample={profile:{public_email:'demo@example.com', phone_number:'+1 202 555 0147',location:'Fictional City',website:'https://example.org/portfolio',bio:'Reach me at another@example.com',messages:[{email:'not-a-profile-field@example.com'}]}};
export function scan(text){
 if(typeof text!=='string'||text.length>1_000_000)throw Error('Choose a JSON profile file under 1 MB.');
 const root=JSON.parse(text);
 const result=new Map(Object.keys(findings).map(k=>[k,new Set()]));
 const add=(k,v)=>{if(result.get(k).size<100)result.get(k).add(v.toLowerCase())};
 function visit(obj,depth){
  if(!obj||typeof obj!=='object'||depth>5)return;
  if(Array.isArray(obj)){for(const v of obj.slice(0,30))visit(v,depth+1);return}
  for(const [key,val] of Object.entries(obj).slice(0,100)){
   const n=normalize(key);
   if(CONTAINERS.has(n)){visit(val,depth+1);continue}
   const k=Object.keys(KEYSETS).find(k=>KEYSETS[k].includes(n)); if(!k)continue;
   for(const v of strings(val).map(v=>v.slice(0,4000))){
    if(k==='email'){const m=v.match(email);if(m)add(k,m[0]);}
    if(k==='phone'&&/^\+?[0-9 ().-]+$/.test(v)&&v.replace(/\D/g,'').length>=7&&v.replace(/\D/g,'').length<=15)add(k,v.replace(/\D/g,''));
    if(k==='location')add(k,v);
    if(k==='links'){try{const u=new URL(v);if(['https:','http:'].includes(u.protocol)&&u.hostname.includes('.')&&!u.username&&!u.password){u.search='';u.hash='';add(k,u.href)}}catch{}}
    if(k==='bio'){for(const m of v.matchAll(new RegExp(email.source,'gi')))add('email',m[0]);}
   }
  }
 }
 if(!root||typeof root!=='object')throw Error('This file needs to contain a JSON object or an array of profile objects.');
 visit(root,0);
 return Object.keys(findings).filter(k=>result.get(k).size>0).map(k=>({kind:k,count:result.get(k).size}));
}
export function scanReport(rows){
 return ['Footprint Check | Profile export review','Findings show what is in the file, not whether it is public. No raw values are included.','',...rows.map(r=>(r.done?'[x] ':'[ ] ')+findings[r.kind][0]+' ('+r.count+')\n    '+findings[r.kind][1])].join('\n');
}
