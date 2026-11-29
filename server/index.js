import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const PORT = process.env.PORT || 4000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(__dirname, '../data/state.json');
app.use(cors());
app.use(express.json());

const profiles = [
  ['Aanya',22,'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900','Delhi University','Coffee, Photography, Travel'],
  ['Meher',21,'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900','NorthCap University','Music, Books, Cafes'],
  ['Ishita',23,'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900','Gurugram','Fitness, Food, Movies'],
  ['Riya',22,'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900','Amity University','Art, Dogs, Hiking'],
  ['Ananya',24,'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=900','Delhi','Design, Travel, Music'],
  ['Sana',21,'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=900','Gurugram','Fashion, Food, Dance'],
  ['Kiara',22,'https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=900','SRM University','Gaming, Anime, Coffee'],
  ['Tara',23,'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=900','Delhi University','Books, Art, Museums'],
  ['Naina',21,'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900','Gurugram','Startups, Tennis, Travel'],
  ['Myra',22,'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=900','Christ University','Movies, Music, Baking'],
  ['Aarohi',24,'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=900','Delhi','Yoga, Nature, Coffee'],
  ['Zoya',22,'https://images.unsplash.com/photo-1512316609839-ce289d3aba0a?w=900','Jain University','Photography, Food, Art'],
  ['Diya',23,'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900','Gurugram','Movies, Fitness, Travel'],
  ['Sia',21,'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900','NorthCap University','Coding, Music, Cafes'],
  ['Kavya',22,'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900','Delhi University','Poetry, Books, Music'],
  ['Aditi',24,'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900','Gurugram','Running, Travel, Dogs'],
  ['Simran',23,'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=900','Amity University','Dance, Fashion, Food'],
  ['Misha',21,'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=900','Delhi','Gaming, Anime, Art'],
  ['Pihu',22,'https://images.unsplash.com/photo-1526510747491-58f928ec870f?w=900','Gurugram','Coffee, Music, Travel'],
  ['Ira',23,'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=900','Delhi University','Design, Books, Hiking'],
  ['Rhea',24,'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900','Gurugram','Entrepreneurship, Tennis, Food'],
  ['Nitya',21,'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=900','NorthCap University','Movies, Baking, Music'],
  ['Avni',22,'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=900','Delhi','Nature, Yoga, Photography'],
  ['Prisha',23,'https://images.unsplash.com/photo-1512316609839-ce289d3aba0a?w=900','Gurugram','Art, Food, Travel'],
  ['Mahi',21,'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900','Delhi University','Books, Coffee, Music'],
  ['Esha',24,'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900','Amity University','Fitness, Movies, Dance'],
  ['Tia',22,'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=900','Gurugram','Fashion, Art, Travel'],
  ['Navya',23,'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900','Delhi','Dogs, Hiking, Food'],
  ['Shanaya',21,'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=900','NorthCap University','Music, Gaming, Coffee'],
  ['Lavanya',22,'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=900','Gurugram','Photography, Books, Movies']
].map((p, i) => ({ id: `profile-${i + 1}`, name: p[0], age: p[1], photo: p[2], city: p[3], bio: ['Here for good conversations and spontaneous plans.','A little curious, a little chaotic, always up for coffee.','Collecting moments, playlists and places to revisit.','Tell me your most controversial food opinion.'][i % 4], interests: p[4].split(', '), likedYou: [2,5,8,13,19,24,28].includes(i + 1) }));

function initialState() {
  return { profiles, swipes: [], matches: [] };
}
function readState() {
  if (!fs.existsSync(dataFile)) {
    const initial = initialState();
    fs.writeFileSync(dataFile, JSON.stringify(initial, null, 2));
    return initial;
  }
  try { return JSON.parse(fs.readFileSync(dataFile, 'utf8')); }
  catch { return initialState(); }
}
function saveState(state) { fs.writeFileSync(dataFile, JSON.stringify(state, null, 2)); }

app.get('/feed', (req, res) => {
  const state = readState();
  const swipedIds = new Set(state.swipes.map(s => s.profileId));
  res.json(state.profiles.filter(p => !swipedIds.has(p.id)).map(({ likedYou, ...publicProfile }) => publicProfile));
});

app.post('/swipe', (req, res) => {
  const { profileId, action } = req.body || {};
  if (!profileId || !['like', 'pass'].includes(action)) return res.status(400).json({ error: 'profileId and action (like/pass) are required' });
  const state = readState();
  const profile = state.profiles.find(p => p.id === profileId);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });
  if (state.swipes.some(s => s.profileId === profileId)) return res.status(409).json({ error: 'This profile has already been swiped on' });
  state.swipes.push({ profileId, action, createdAt: new Date().toISOString() });
  const isMatch = action === 'like' && profile.likedYou;
  if (isMatch && !state.matches.some(m => m.profileId === profileId)) {
    state.matches.push({ profileId, createdAt: new Date().toISOString() });
  }
  saveState(state);
  res.json({ success: true, isMatch, match: isMatch ? (({ likedYou, ...publicProfile }) => publicProfile)(profile) : null });
});

app.get('/matches', (req, res) => {
  const state = readState();
  res.json(state.matches.map(m => state.profiles.find(p => p.id === m.profileId)).filter(Boolean).map(({ likedYou, ...publicProfile }) => publicProfile));
});

app.post('/reset-demo', (req, res) => {
  saveState(initialState());
  res.json({ success: true });
});

app.listen(PORT, () => console.log(`Coy Discover API running at http://localhost:${PORT}`));
