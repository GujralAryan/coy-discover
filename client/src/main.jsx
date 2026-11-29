import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Heart, X, Home, Compass, Users, MapPin, Sparkles, RotateCcw, MessageCircle, ShieldCheck } from 'lucide-react';
import './style.css';

const API = 'http://localhost:4000';
function App() {
  const [tab, setTab] = useState('discover');
  const [feed, setFeed] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [match, setMatch] = useState(null);
  const [toast, setToast] = useState('');
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const start = useRef(null);
  const busy = useRef(false);

  async function load() {
    setLoading(true);
    try {
      const [f, m] = await Promise.all([fetch(`${API}/feed`), fetch(`${API}/matches`)]);
      if (!f.ok || !m.ok) throw new Error('Could not load data');
      setFeed(await f.json()); setMatches(await m.json());
    } catch { setToast('Could not connect to the server. Start the backend first.'); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toast]);

  async function swipe(action) {
    if (!feed.length || busy.current) return;
    busy.current = true;
    const current = feed[0];
    setDrag({ x: action === 'like' ? 560 : -560, y: 0 });
    try {
      const response = await fetch(`${API}/swipe`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profileId: current.id, action }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Swipe failed');
      setTimeout(() => {
        setFeed(old => old.filter(p => p.id !== current.id));
        setDrag({ x: 0, y: 0 });
        if (result.isMatch) { setMatch(result.match); setMatches(old => [result.match, ...old.filter(p => p.id !== result.match.id)]); }
        busy.current = false;
      }, 220);
    } catch (e) { setDrag({ x: 0, y: 0 }); busy.current = false; setToast(e.message); }
  }
  function pointerDown(e) { start.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }
  function pointerMove(e) { if (!start.current || busy.current) return; setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y }); }
  function pointerUp() { if (!start.current) return; const x = drag.x; start.current = null; if (x > 100) swipe('like'); else if (x < -100) swipe('pass'); else setDrag({ x: 0, y: 0 }); }
  async function resetDemo() { await fetch(`${API}/reset-demo`, { method: 'POST' }); setMatch(null); setTab('discover'); await load(); setToast('Demo data reset'); }

  const current = feed[0];
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><span className="brand-mark">c</span><span>coy<span className="brand-dot">.</span></span></div><div className="top-right"><span className="privacy"><ShieldCheck size={14}/> Private by design</span><button className="reset-btn" onClick={resetDemo} title="Reset demo"><RotateCcw size={16}/></button><div className="avatar">A</div></div></header>
    <main className="main-wrap">
      <section className="intro"><div><div className="eyebrow"><Sparkles size={14}/> YOUR NEXT CONNECTION</div><h1>{tab === 'discover' ? 'Discover' : tab === 'matches' ? 'Your matches' : 'Home'}</h1><p>{tab === 'discover' ? 'Good connections start with a little curiosity.' : tab === 'matches' ? 'The feeling is mutual. Say hello when you’re ready.' : 'Your space. More coming soon.'}</p></div>{tab === 'discover' && <div className="counter"><span>{feed.length}</span><small>profiles left</small></div>}</section>
      <nav className="tabs"><button className={tab === 'home' ? 'active' : ''} onClick={() => setTab('home')}><Home size={17}/> Home</button><button className={tab === 'discover' ? 'active' : ''} onClick={() => setTab('discover')}><Compass size={17}/> Discover</button><button className={tab === 'matches' ? 'active' : ''} onClick={() => setTab('matches')}><Users size={17}/> Matches <span className="match-count">{matches.length}</span></button></nav>
      {tab === 'home' && <div className="blank-state"><div className="blank-icon"><Home size={26}/></div><h2>Your home, your space.</h2><p>This tab is intentionally kept as a placeholder for the assignment.</p><button className="primary-btn" onClick={() => setTab('discover')}>Explore Discover <Compass size={16}/></button></div>}
      {tab === 'discover' && <div className="discover-layout"><div className="card-stage">{loading ? <div className="loading">Finding people near you…</div> : current ? <><div className="swipe-card" style={{ transform: `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 18}deg)`, transition: start.current ? 'none' : 'transform .25s ease' }} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}><img className="profile-photo" src={current.photo} alt={current.name} draggable="false"/><div className="photo-shade"/><div className="swipe-stamp like-stamp" style={{ opacity: Math.min(Math.max(drag.x / 90, 0), 1) }}>LIKE</div><div className="swipe-stamp pass-stamp" style={{ opacity: Math.min(Math.max(-drag.x / 90, 0), 1) }}>PASS</div><div className="card-top"><span className="verified"><ShieldCheck size={13}/> COY PROFILE</span><span className="distance">DISCOVER</span></div><div className="profile-info"><div className="name-line"><h2>{current.name}, {current.age}</h2><span className="online-dot"/></div><div className="location"><MapPin size={14}/>{current.city}</div><p className="bio">{current.bio}</p><div className="interests">{current.interests.map(tag => <span key={tag}>{tag}</span>)}</div></div></div><div className="swipe-actions"><button className="action-btn pass" onClick={() => swipe('pass')} aria-label="Pass"><X size={25}/></button><span className="swipe-hint">PASS <span>·</span> LIKE</span><button className="action-btn like" onClick={() => swipe('like')} aria-label="Like"><Heart size={23} fill="currentColor"/></button></div><p className="gesture-note">← Pass <span>•</span> Drag or tap to like →</p></> : <div className="empty-state"><div className="empty-icon"><Sparkles size={27}/></div><h2>You’re all caught up.</h2><p>You’ve seen everyone in this round. Check back later for more profiles.</p><button className="secondary-btn" onClick={resetDemo}><RotateCcw size={16}/> Reset demo profiles</button></div>}</div><aside className="side-note"><div className="note-icon"><ShieldCheck size={20}/></div><h3>Your likes stay yours.</h3><p>We’ll never show you who liked you unless you like them back. A match is always mutual.</p><div className="note-divider"/><div className="note-stat"><span className="stat-dot"/> <span>Privacy-first discovery</span></div><div className="note-stat"><span className="stat-dot"/> <span>No one-sided like reveals</span></div></aside></div>}
      {tab === 'matches' && <div className="matches-wrap">{matches.length ? <div className="matches-grid">{matches.map(person => <div className="match-card" key={person.id}><img src={person.photo} alt={person.name}/><div className="match-card-info"><div><h3>{person.name}, {person.age}</h3><p><MapPin size={12}/>{person.city}</p></div><span className="mutual"><Heart size={13} fill="currentColor"/></span></div><div className="match-bio">{person.bio}</div></div>)}</div> : <div className="empty-state match-empty"><div className="empty-icon"><Heart size={26}/></div><h2>Your story starts with a match.</h2><p>When you and someone else like each other, they’ll show up here.</p><button className="primary-btn" onClick={() => setTab('discover')}>Discover people <Compass size={16}/></button></div>}</div>}
    </main>
    <footer><span>COY DISCOVER</span><span>Made for meaningful connections <Heart size={12}/></span></footer>
    {toast && <div className="toast">{toast}</div>}
    {match && <div className="modal-backdrop" onClick={() => setMatch(null)}><div className="match-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setMatch(null)}>×</button><div className="match-spark">✦</div><div className="eyebrow">IT’S MUTUAL</div><h2>It’s a match!</h2><p>You and {match.name} liked each other.</p><div className="match-photos"><div className="you-photo">A</div><img src={match.photo} alt={match.name}/></div><div className="match-modal-actions"><button className="primary-btn" onClick={() => { setMatch(null); setTab('matches'); }}>View matches <Users size={16}/></button><button className="secondary-btn" onClick={() => setMatch(null)}>Keep discovering</button></div><small>Only mutual matches are shown. Always.</small></div></div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
