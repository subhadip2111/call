'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

function generateRoomId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${seg()}-${seg()}-${seg()}`;
}

function formatDate(d: Date) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

interface RoomHistory { id: string; created: string; }

export default function DashboardPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [recentRooms, setRecentRooms] = useState<RoomHistory[]>([]);
  const [joining, setJoining] = useState('');
  const [joinLink, setJoinLink] = useState('');
  const [joinLinkError, setJoinLinkError] = useState('');
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const storedEmail = localStorage.getItem('vc_email');
    if (!storedEmail) { router.replace('/'); return; }
    setEmail(storedEmail);
    try {
      const rooms = JSON.parse(localStorage.getItem('vc_rooms') || '[]');
      setRecentRooms(rooms.slice(0, 6));
    } catch { setRecentRooms([]); }
  }, [router]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const createRoom = useCallback(async () => {
    setCreating(true);
    const roomId = generateRoomId();
    const newRoom: RoomHistory = { id: roomId, created: new Date().toISOString() };
    const existing: RoomHistory[] = JSON.parse(localStorage.getItem('vc_rooms') || '[]');
    localStorage.setItem('vc_rooms', JSON.stringify([newRoom, ...existing].slice(0, 10)));
    await new Promise((r) => setTimeout(r, 300));
    router.push(`/room/${roomId}`);
  }, [router]);

  const joinRoom = (roomId: string) => { setJoining(roomId); setTimeout(() => router.push(`/room/${roomId}`), 200); };

  const parseRoomId = (input: string): string => {
    const trimmed = input.trim();
    try {
      const url = new URL(trimmed);
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts[0] === 'room' && parts[1]) return parts[1];
      return parts[parts.length - 1] ?? trimmed;
    } catch { return trimmed; }
  };

  const joinFromLink = (e: React.FormEvent) => {
    e.preventDefault();
    setJoinLinkError('');
    const roomId = parseRoomId(joinLink);
    if (!roomId || roomId.length < 4) { setJoinLinkError('invalid room link or id'); return; }
    joinRoom(roomId);
  };

  const copyLink = (roomId: string) => {
    const link = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(roomId); showToast('[COPIED] room link in clipboard');
      setTimeout(() => setCopied(''), 2500);
    });
  };

  const signOut = () => { localStorage.removeItem('vc_email'); router.push('/'); };
  const avatar = email ? email[0].toUpperCase() : '?';
  const emailShort = email.split('@')[0];

  return (
    <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      <div className={`toast${toast ? ' show' : ''}`}>{toast}</div>

      {/* Header */}
      <header style={{ borderBottom: '1px solid rgba(0,255,170,0.08)', background: 'rgba(0,0,0,0.96)', backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 20px', maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, border: '1px solid rgba(0,255,170,0.25)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, background: 'rgba(0,255,170,0.04)', boxShadow: '0 0 12px rgba(0,255,170,0.1)', flexShrink: 0 }}>📹</div>
            <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: '-0.02em' }}>
              <span className="text-gradient">VideoConnect</span>
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,255,170,0.04)', border: '1px solid rgba(0,255,170,0.12)', borderRadius: 6, padding: '5px 12px 5px 5px' }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'transparent', border: '1px solid var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--accent)', fontFamily: "'JetBrains Mono', monospace", flexShrink: 0, textShadow: '0 0 8px var(--accent-glow)' }}>{avatar}</div>
              <span className="header-email-full" style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: "'JetBrains Mono', monospace", maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>{email}</span>
              <span className="header-email-short" style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: "'JetBrains Mono', monospace" }}>{emailShort}</span>
            </div>
            <button className="btn btn-ghost" onClick={signOut} style={{ padding: '6px 12px', fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>
              $ exit
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 800, margin: '0 auto', padding: '36px 20px 64px' }}>
        {/* Hero */}
        <div className="animate-fadeInUp" style={{ textAlign: 'center', marginBottom: 36 }}>
          <span className="badge badge-accent" style={{ marginBottom: 14 }}>
            <span style={{ width: 6, height: 6, background: 'var(--accent)', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 6px var(--accent-glow)' }} />
            SYSTEM ONLINE
          </span>
          <h1 className="dashboard-hero-title" style={{ marginBottom: 10 }}>
            Start a <span className="text-gradient">session</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 360, margin: '0 auto', fontFamily: "'JetBrains Mono', monospace" }}>
            // create room → share link → anyone joins
          </p>
        </div>

        {/* Action Cards */}
        <div className="action-grid animate-fadeInUp" style={{ marginBottom: 32, animationDelay: '0.1s' }}>
          {/* Create */}
          <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 28 }}>⚡</div>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 5, fontFamily: "'JetBrains Mono', monospace", color: 'var(--accent)' }}>new_room()</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Spawn an instant video session. Get a shareable link.</p>
            </div>
            <button className="btn btn-primary btn-full" onClick={createRoom} disabled={creating} style={{ marginTop: 'auto', fontSize: 13 }}>
              {creating ? <><div className="spinner" />spawning...</> : '$ create --room'}
            </button>
          </div>

          {/* Join */}
          <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 28 }}>🔗</div>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 5, fontFamily: "'JetBrains Mono', monospace", color: 'var(--accent)' }}>join_room(link)</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Paste a room link or ID to connect to an active session.</p>
            </div>
            <form onSubmit={joinFromLink} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
              <div className="input-group">
                <input className="input" placeholder="paste link or room id..." value={joinLink} onChange={(e) => { setJoinLink(e.target.value); setJoinLinkError(''); }} style={{ fontSize: 13 }} />
                <button className="btn btn-primary" type="submit" style={{ borderRadius: '0 var(--radius-md) var(--radius-md) 0', padding: '0 14px', fontSize: 13 }}>join</button>
              </div>
              {joinLinkError && <span style={{ color: 'var(--danger)', fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>ERROR: {joinLinkError}</span>}
            </form>
          </div>
        </div>

        {/* Recent Rooms */}
        {recentRooms.length > 0 && (
          <div className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.1em', textTransform: 'uppercase' }}>session_history[]</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {recentRooms.map((room) => (
                <div key={room.id} className="card room-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 6px var(--accent-glow)', flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", color: 'var(--accent)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textShadow: '0 0 8px rgba(0,255,170,0.25)' }}>{room.id}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>{formatDate(new Date(room.created))}</div>
                    </div>
                  </div>
                  <div className="room-row-actions" style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button className="btn btn-ghost" onClick={() => copyLink(room.id)} style={{ padding: '6px 12px', fontSize: 12 }}>
                      {copied === room.id ? '✓ copied' : '🔗 copy'}
                    </button>
                    <button className="btn btn-primary" onClick={() => joinRoom(room.id)} disabled={joining === room.id} style={{ padding: '6px 14px', fontSize: 12 }}>
                      {joining === room.id ? 'joining...' : 'rejoin →'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
