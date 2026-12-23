import test from 'node:test';
import assert from 'node:assert/strict';
import { pilgrimageMarkup, passages, influences } from '../src/app/pilgrimage.js';
const view = ids=>({nodes:ids.map(id=>({id}))});
test('pilgrimage is restricted to Cyberhalla and visible room destinations',()=>{
 assert.equal(pilgrimageMarkup(view([])),'');
 const html=pilgrimageMarkup(view(['motif-nirvana','motif-stillpoint-dojo']));
 assert.match(html,/#\/node\/motif-stillpoint-dojo/);
 for(const p of passages.filter(p=>p.id!=='motif-stillpoint-dojo')) assert.ok(!html.includes(p.href));
});
test('all existing named references and distinct Death Stranding 2 figures remain represented',()=>{
 const names=influences.flatMap(g=>g.names);
 for(const name of ['Tserriednich Hui Guo Rou','Chrollo Lucilfer','Hisoka Morow','Meruem','Modulo Yuji','Dabura','Satoru Gojo','Ryōmen Sukuna','Mahoraga','Gon Freecss','Killua Zoldyck','Coco','Qifrey','Godwyn the Golden','St. Trina','The Tarnished','Akuma','Frieren','Wolf','Kuro','Urek Mazino','Kisuke Urahara','Yuta Okkotsu','Malenia','Miquella','Messmer','Fragile','Rainy','Dollman','Tomorrow','Sam Porter Bridges']) assert.ok(names.includes(name),name);
 assert.equal(new Set(names).size,names.length);
 const html=pilgrimageMarkup(view(['motif-nirvana',...passages.map(p=>p.id)]));
 assert.match(html,/not evidence or claims of ownership/);
 assert.equal((html.match(/class="pilgrimage-doors"/g)||[]).length,1);
 assert.doesNotMatch(html,/<img|<script|<iframe|<audio/);
});
