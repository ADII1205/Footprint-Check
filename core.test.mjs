import test from 'node:test';import assert from 'node:assert/strict';import {normalizeUrl,metrics,makeReport} from './core.mjs';
test('cleans submitted links',()=>assert.equal(normalizeUrl('https://EXAMPLE.com/me/?utm_source=test#tab'),'https://example.com/me'));
test('rejects other schemes, credentials, and invalid input',()=>{for(const v of ['javascript:alert(1)','https://user:pass@example.com','bad','http://localhost'])assert.throws(()=>normalizeUrl(v))});
test('counts only fully resolved profiles',()=>assert.deepEqual(metrics([{findings:{contact:'open',location:'closed'}},{findings:{old:'closed'}},{findings:{}}]),{total:3,pending:1,resolved:1}));
test('exports only actual checklist items',()=>assert.match(makeReport([{name:'My page',url:'https://example.com/',findings:{photos:'open'}}]),/\[ \] Photos or tags/));
