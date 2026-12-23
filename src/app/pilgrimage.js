// Editorial wayfinding only. References are not graph edges, lore claims or game assets.
// No timers, saves, remote fetches, gameplay changes, or new acceptance states.
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const elden = 'https://www.bandainamcoent.com/games/elden-ring';
const shadow = 'https://www.bandainamcoent.com/games/elden-ring/shadow-of-the-erdtree';
const strands = 'https://gameinformer.com/preview/2025/05/08/meet-the-strange-and-powerful-members-of-drawbridge';
const strandOfficial = 'https://www.playstation.com/en-ca/games/death-stranding-2-on-the-beach/';

export const passages = [
  { id:'motif-council-threshold', name:'The Threshold', lead:'Choose what you carry.', detail:'A failed judgment can teach you something. Return with a better question.', refs:'Elden Ring · guidance, return and discovery', href:'#/node/motif-council-threshold' },
  { id:'motif-stillpoint-dojo', name:'The Cyber Dojo', lead:'Read the opening.', detail:'Commit, recover, and learn from each resolved exchange. Three rounds, no debt beyond the door.', refs:'Malenia · Radahn · deliberate combat', href:'#/node/motif-stillpoint-dojo' },
  { id:'motif-manjushri', name:'The Blade', lead:'Cut the confusion.', detail:'Look for the distinction between observation, interpretation and myth before proceeding.', refs:'Ranni · questions of order and choice', href:'#/node/motif-manjushri' },
  { id:'motif-empty-seat', name:'The Seventh Chair', lead:'Leave something for the next visitor.', detail:'A connection has consequences beyond the person who makes it.', refs:'Death Stranding 2 · connection and its costs', href:'#/node/motif-empty-seat' },
];
export const influences = [
  { title:'The Lands Between', url:elden, names:['Malenia','Starscourge Radahn','Ranni the Witch','Melina','Queen Marika'], note:'Exploration, divergent motivations, commitment and choices. The palace adapts these as design questions, not borrowed encounters.' },
  { title:'Land of Shadow', url:shadow, names:['Miquella','Messmer'], note:'Hidden history and the cost of power. An invitation to revisit the records rather than to declare an interpretation true.' },
  { title:'Drawbridge', url:strands, names:['Fragile','Rainy','Dollman','Tomorrow'], note:'Four character references for connection, care, observation and futures; these are editorial readings, not new character lore.' },
  { title:'Death Stranding 2: On the Beach', url:strandOfficial, names:['Sam Porter Bridges'], note:'The journey between places matters as much as arrival. Ask what others inherit from a choice.' },
  { title:'Archives of possibility', url:'https://benamuwo.me/sdz/', names:['Tserriednich Hui Guo Rou','Chrollo Lucilfer','Hisoka Morow','Ging Freecss','Beyond Netero','Isaac Netero','Meruem','Kurapika','Gon Freecss','Killua Zoldyck','Ryōmen Sukuna','Satoru Gojo','Mahoraga','Modulo Yuji','Dabura','Yūjirō Hanma','Chihiro Rokuhira','Akemura Soga','Sora Siruha','Queem McMann','Tokio Kurohara','Monkey D. Luffy','Boruto / Uzuhiko','Coco','Qifrey','Rimuru'], note:'Named influences recovered from the current palace, SDZ and Ben’s prior references. GOJOKUNA and the paired Netero/Meruem exhibit are Ben’s editorial juxtapositions, not new franchise canon.' },
  { title:'Compassion and discernment', url:'https://maitrism.com/', names:['Mañjuśrī','Avalokiteśvara','Kṣitigarbha','Samantabhadra','Śāriputra','Amitābha','Maitreya','Siddhārtha Gautama'], note:'Religious traditions are kept distinct from fictional character references. The arrangement is an invitation to contemplate, not a religious claim.' },
  { title:'Speculation and judgment', url:'#/node/motif-council-threshold', names:['Laplace’s demon','Lucifer','Leto II','The Seventh Seat','The Reality Monitor'], note:'Existing council figures and concepts remain distinct; the palace is an original fictional interpretation.' }
];
export function pilgrimageMarkup(visible) {
  const ids = new Set(visible.nodes.map(n=>n.id));
  if (!ids.has('motif-nirvana')) return '';
  const doors = passages.filter(p=>ids.has(p.id));
  return `<section class="cyberhalla-pilgrimage" aria-labelledby="pilgrimage-heading"><header><div><p class="wakanda-kicker">BEN.MD · THE INNER PATH</p><h2 id="pilgrimage-heading">Where will you go?</h2></div><p>Choose a doorway. Every path remains open; nothing requires winning a bout.</p></header>
    <nav aria-label="Cyberhalla paths" class="pilgrimage-doors">${doors.map(p=>`<a href="${esc(p.href)}"><strong>${esc(p.name)}</strong><em>${esc(p.lead)}</em><span>${esc(p.detail)}</span><small>${esc(p.refs)} <b aria-hidden="true">↗</b></small></a>`).join('')}</nav>
    <details data-place="influence-atlas" class="pilgrimage-atlas"><summary>Influence atlas <span>Elden Ring · Death Stranding 2 · anime · philosophy</span></summary><p>Referenced worlds keep their own authors and characters. These are creative readings and design influences, not evidence or claims of ownership.</p><div class="pilgrimage-groups">${influences.filter(g=>!g.url.startsWith('#/')||ids.has('motif-council-threshold')).map(g=>`<section><h3><a href="${esc(g.url)}"${g.url.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':''}>${esc(g.title)} ↗</a></h3><p>${esc(g.note)}</p><ul>${g.names.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></section>`).join('')}</div></details></section>`;
}
