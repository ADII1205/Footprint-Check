export const categories = Object.freeze({contact:'Public contact details',location:'Location or routine',photos:'Photos or tags',old:'Old account or posts'});
export function normalizeUrl(raw){
  const u = new URL(String(raw).trim());
  if (!['https:','http:'].includes(u.protocol) || u.username || u.password || !u.hostname.includes('.')) throw Error('Enter a public http or https profile URL.');
  u.search='';u.hash='';
  if(u.pathname!='/')u.pathname=u.pathname.replace(/\/+$/,'');
  return u.href;
}
export function state(item){return Object.values(item.findings).includes('open')?'pending':Object.values(item.findings).includes('closed')?'resolved':'unreviewed'}
export function metrics(items){return {total:items.length,pending:items.filter(x=>state(x)==='pending').length,resolved:items.filter(x=>state(x)==='resolved').length}}
export function makeReport(items) {
  return ['Footprint Check | Personal cleanup checklist','Private: contains the profile URLs you entered. Share only if intended.','',...items.flatMap(x=>[
    x.name.replace(/[\r\n]/g,' ')+' — '+x.url,
    ...Object.entries(x.findings).map(([k,v])=>'  '+(v==='open'?'[ ] ':'[x] ')+categories[k]),
    ...(Object.keys(x.findings).length?[]:['  No findings recorded.']),
    ''
  ])].join('\n');
}
