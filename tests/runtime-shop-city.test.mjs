import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTypeScript } from './helpers/load-typescript.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = { cities: [{ id: 7, name: 'North', slug: 'north', state: 'NY', description: null, createdAt: '2026-01-01' }], shops: [], sourceMentions: [] };
const storage = { json: JSON.stringify(base), writes: 0, error: null };
function reset() { storage.json=JSON.stringify({...base,shops:[{id:9,cityId:7,name:'Existing'}]});storage.writes=0;storage.error=null; }
const fs = { mkdir: async () => {}, readFile: async () => storage.json, writeFile: async (_p, value) => { storage.writes++; if(storage.error) throw storage.error; storage.json = value; } };
const mod = await loadTypeScript('src/lib/store.ts', {
  root, aliasRoot: path.join(root, 'src'),
  globals: { process: { cwd: () => '/stage' } },
  stubs: {
    'node:fs/promises': fs,
    'node:path': { default: { join: (...parts) => parts.join('/'), dirname: (value) => value.slice(0, value.lastIndexOf('/')) } },
    '@/lib/scoring': { computeBagelScore: () => 0 },
    '@/lib/research-schema': { researchResponseSchema: {} },
    clsx: {default:()=>''},
    slugify: {default:(value, options)=>{assert.equal(options.lower,true);assert.equal(options.strict,true);assert.equal(options.trim,true);return value.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-');}}

  }
});
const payload = { cityId: 7, name: 'Good Shop', neighborhood: null, address: null, priceRange: '$$', orderStyle: 'counter', specialties: ['plain'], editorialSummary: null, website: null, instagram: null };

test('valid parent preserves existing rows, normalizes payload and serializes once',async()=>{
 reset();const shop=await mod.createShopStore({...payload,name:' Good Shop ',address:'   ',specialties:[' plain ','plain','']});
 assert.equal(shop.id,10);assert.equal(shop.cityId,7);assert.equal(shop.name,'Good Shop');assert.equal(shop.slug,'good-shop');assert.equal(shop.address,null);assert.deepEqual(Array.from(shop.specialties),['plain']);assert.equal(shop.isPublished,false);assert.equal(shop.createdAt,shop.updatedAt);
 assert.equal(storage.writes,1);const saved=JSON.parse(storage.json);assert.deepEqual(saved.shops[0],{id:9,cityId:7,name:'Existing'});assert.deepEqual(saved.shops[1],JSON.parse(JSON.stringify(shop)));assert.deepEqual(saved.cities,base.cities);
});
test('unknown and wrong-type parent ids preserve serialized bytes with zero file writes',async()=>{
 for(const cityId of [999,'7']) {reset();const before=storage.json;await assert.rejects(()=>mod.createShopStore({...payload,cityId}),/City not found/);assert.equal(storage.writes,0);assert.equal(storage.json,before);}
});
test('write failure reaches caller without a successful return or saved new row',async()=>{
 reset();const error=new Error('disk unavailable');storage.error=error;const before=storage.json;
 await assert.rejects(()=>mod.createShopStore(payload),e=>e===error);assert.equal(storage.writes,1);assert.equal(storage.json,before);
});
test('repeated valid creates allocate subsequent ids and retain the existing duplicate-name policy',async()=>{
 reset();const first=await mod.createShopStore(payload);const second=await mod.createShopStore(payload);
 assert.equal(first.id,10);assert.equal(second.id,11);assert.equal(first.slug,second.slug);assert.equal(storage.writes,2);assert.equal(JSON.parse(storage.json).shops.length,3);
});
