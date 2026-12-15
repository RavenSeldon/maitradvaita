// Public room names can change without replacing records, bookmarks or saves.
const hallId = 'motif-nirvana';
const legacyHall = `#/node/${hallId}`;
export const recordHref = id => id === hallId ? '#/cyberhalla' : `#/node/${encodeURIComponent(id)}`;
export const resolveRoomRoute = hash => hash === '#/cyberhalla' || hash === '#/cyberhalla/' ? legacyHall : hash;
