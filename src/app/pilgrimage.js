// Editorial wayfinding only. References are not graph edges, lore claims or game assets.
// No timers, saves, remote fetches, gameplay changes, or new acceptance states.
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const elden = 'https://www.bandainamcoent.com/games/elden-ring';
const shadow = 'https://www.bandainamcoent.com/games/elden-ring/shadow-of-the-erdtree';
const strands = 'https://gameinformer.com/preview/2025/05/08/meet-the-strange-and-powerful-members-of-drawbridge';
const strandOfficial = 'https://www.playstation.com/en-ca/games/death-stranding-2-on-the-beach/';

export const passages = [
  { id:'motif-council-threshold', name:'The Council Threshold', lead:'Choose what you carry.', detail:'Bring one question to the Council. Listen for the answer you least expected.', refs:'Elden Ring · guidance, return and discovery', href:'#/node/motif-council-threshold' },
  { id:'motif-stillpoint-dojo', name:'Stillpoint Dojo', lead:'Read the opening.', detail:'Practise for three rounds. Watch what happens in the pause after each exchange.', refs:'Sekiro · Akuma · timing and restraint', href:'#/node/motif-stillpoint-dojo' },
  { id:'motif-manjushri', name:'Mañjuśrī’s Blade', lead:'Cut the confusion.', detail:'Take one sentence apart. What did you see? What did you infer? Where did the myth begin?', refs:'Ranni · order and choice', href:'#/node/motif-manjushri' },
  { id:'motif-empty-seat', name:'The Seventh Chair', lead:'Leave something for the next visitor.', detail:'Imagine someone arriving after you. What would you want them to find here?', refs:'Death Stranding 2 · connection and its costs', href:'#/node/motif-empty-seat' },
];
export const influences = [
  { title:'The Lands Between', url:elden,
    names:['The Tarnished','Ranni the Witch','Melina','Godwyn the Golden','Queen Marika','Malenia','Starscourge Radahn'],
    note:'At the threshold, a light offers a direction. The choice of which star to follow belongs to the traveller.' },
  { title:'Land of Shadow', url:shadow,
    names:['Miquella','St. Trina','Messmer'],
    note:'Return to a place you thought you knew. Whose account of kindness did you hear first? Whose voice was missing?' },
  { title:'Sekiro: Shadows Die Twice', url:'https://support.activision.com/content/atvi/support/web/en/sekiro/articles/sekiro-shadows-die-twice-game-mechanics.html',
    names:['Wolf','Kuro','Owl','Genichiro','Emma','The Sculptor','Isshin'],
    note:'In the dojo, a well-timed response begins with listening. Outside it, ask what an oath costs the person you promised to protect.' },
  { title:'Street Fighter', url:'https://blog.playstation.com/2024/04/29/akuma-rages-into-street-fighter-6-on-may-22/',
    names:['Akuma'],
    note:'Watch the distance close. How late can you change your mind and still check the force of a strike?' },
  { title:'Frieren', url:'https://www.viz.com/manga-books/manga/frieren-beyond-journey-s-end-volume-1/product/6872',
    names:['Frieren','Himmel'],
    note:'A flower can hold a friendship longer than a monument. Which small detail would bring someone back to you?' },
  { title:'Death Stranding', url:'https://blog.playstation.com/2019/11/07/hit-the-ground-running-with-these-day-one-death-stranding-tips/',
    names:['Lou','Deadman','Mama','Lockne','Heartman'],
    note:'Picture the next traveller reaching a river in the dark and finding the ladder you left.' },
  { title:'Drawbridge', url:strands, names:['Fragile','Rainy','Dollman','Tomorrow','Tarman'],
    note:'A crew shares a destination. Each member feels a different rhythm on the way there.' },
  { title:'Death Stranding 2: On the Beach', url:strandOfficial, names:['Sam Porter Bridges'],
    note:'The vacant chair gives the question of connection a human scale. Who gets to decide when a crossing is worth the cost?' },
  { title:'The red thread', url:'https://benamuwo.me/sdz/',
    names:['Tserriednich Hui Guo Rou','Chrollo Lucilfer','Hisoka Morow','Ging Freecss','Beyond Netero','Isaac Netero','Meruem','Kurapika','Gon Freecss','Killua Zoldyck','The Phantom Troupe'],
    note:'Follow foresight through the seven panels of TSERRI. At the fifth, watch the distance between two hands.' },
  { title:'Power and its limits', url:'https://benamuwo.me/sdz/#limits',
    names:['Ryōmen Sukuna','Satoru Gojo','Yuta Okkotsu','Kenjaku','Mahoraga','Modulo Yuji','Dabura','Yūjirō Hanma','Kisuke Urahara','Urek Mazino'],
    note:'The paired faces in GOJOKUNA leave a thin strip of white. The eye keeps returning to the space neither face can fill.' },
  { title:'Night City', url:'https://www.cyberpunk.net/en/edgerunners',
    names:['David Martinez','Lucy','Rebecca','V'],
    note:'The city presses in on a few people riding together. Look for the same shift of scale in the last panel of TSERRI.' },
  { title:'The revolving sky', url:'#/',
    names:['Itachi','Eren','Golden Grin','Tanjiro','Amaterasu','Benimaru','Giorno','Enel','Katarina','Death D. Kidd','Monkey D. Luffy','Kizaru','Frank Ocean'],
    note:'These are portrait labels from Ben’s carousel. A musician, a grin and figures from different worlds share one sky.' },
  { title:'Archives of possibility', url:'#/',
    names:['Chihiro Rokuhira','Akemura Soga','Sora Siruha','Queem McMann','Tokio Kurohara','Boruto / Uzuhiko','Coco','Qifrey','Rimuru'],
    note:'The pleasure of a second visit is recognising a detail that once seemed impossible to read.' },
  { title:'Compassion and discernment', url:'https://maitrism.com/', names:['Mañjuśrī','Avalokiteśvara','Kṣitigarbha','Samantabhadra','Śāriputra','Amitābha','Maitreya','Siddhārtha Gautama'], note:'A separate place for Buddhist figures and teachings. Consider what compassion asks of a person who sees clearly.' },
  { title:'Speculation and judgment', url:'#/node/motif-council-threshold', names:['Laplace’s demon','Lucifer','Leto II','The Seventh Seat','The Reality Monitor'], note:'At Ben’s fictional Council, imagine what a perfect prediction would leave undecided.' }
];
export function pilgrimageMarkup(visible) {
  const ids = new Set(visible.nodes.map(n=>n.id));
  if (!ids.has('motif-nirvana')) return '';
  const doors = passages.filter(p=>ids.has(p.id));
  return `<section class="cyberhalla-pilgrimage" aria-labelledby="pilgrimage-heading"><header><div><p class="wakanda-kicker">BEN.MD · THE INNER PATH</p><h2 id="pilgrimage-heading">Where will you go?</h2></div><p>Start anywhere. You can explore without entering a bout.</p></header>
    <nav aria-label="Cyberhalla paths" class="pilgrimage-doors">${doors.map(p=>`<a href="${esc(p.href)}"><strong>${esc(p.name)}</strong><em>${esc(p.lead)}</em><span>${esc(p.detail)}</span><small>${esc(p.refs)} <b aria-hidden="true">↗</b></small></a>`).join('')}</nav>
    <details data-place="influence-atlas" class="pilgrimage-atlas"><summary>Influence atlas <span>Games · portraits · stories · philosophy</span></summary><p>Referenced worlds keep their own authors and characters. These are creative readings and design influences, not evidence or claims of ownership.</p><div class="pilgrimage-groups">${influences.filter(g=>!g.url.startsWith('#/node/') || ids.has(g.url.slice(7))).map(g=>`<section><h3><a href="${esc(g.url)}"${g.url.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':''}>${esc(g.title)} ↗</a></h3><p>${esc(g.note)}</p><ul>${g.names.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></section>`).join('')}</div></details></section>`;
}
