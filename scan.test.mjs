import assert from 'node:assert/strict';
import test from 'node:test';
import {scan,sample,scanReport} from './scan.mjs';
test('group sample findings with no raw values',()=>assert.deepEqual(scan(JSON.stringify(sample)),[{kind:'email',count:2},{kind:'phone',count:1},{kind:'location',count:1},{kind:'links',count:1}]));
test('ignore messages and contacts entirely',()=>assert.deepEqual(scan(JSON.stringify({profile:{messages:[{email:'p@example.org'}]},contacts:[{email:'p@example.org'}]})),[]));
test('recognize nested profile field wrappers',()=>assert.deepEqual(scan(JSON.stringify({profile_user:[{string_map_data:{'Email Address':{value:'a@example.org'}}}]})),[{kind:'email',count:1}]));
test('reject invalid, overly large or nonobject JSON',()=>{for(const s of ['[','123',' '.repeat(1_000_001)])assert.throws(()=>scan(s));});
test('no raw values included in report',()=>assert.doesNotMatch(scanReport(scan(JSON.stringify(sample))),/example\.com|555 0147|Fictional City/));
