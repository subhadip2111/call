'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { LiveKitRoom, VideoConference, RoomAudioRenderer } from '@livekit/components-react';
import '@livekit/components-styles';

type SetupState = 'loading' | 'error' | 'ready';

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;

  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<SetupState>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');

  const livekitUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL ?? '';

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const fetchToken = useCallback(async (emailAddr: string) => {
    try {
      const res = await fetch(`/api/get-token?roomName=${encodeURIComponent(roomId)}&participantName=${encodeURIComponent(emailAddr)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to get token');
      setToken(data.token); setState('ready');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unknown error');
      setState('error');
    }
  }, [roomId]);

  useEffect(() => {
    const storedEmail = localStorage.getItem('vc_email');
    if (!storedEmail) { router.replace('/'); return; }
    setEmail(storedEmail);
    fetchToken(storedEmail);
    const newRoom = { id: roomId, created: new Date().toISOString() };
    const existing = JSON.parse(localStorage.getItem('vc_rooms') || '[]');
    const filtered = existing.filter((r: { id: string }) => r.id !== roomId);
    localStorage.setItem('vc_rooms', JSON.stringify([newRoom, ...filtered].slice(0, 10)));
  }, [roomId, router, fetchToken]);

  const roomLink = typeof window !== 'undefined' ? `${window.location.origin}/room/${roomId}` : '';

  const copyLink = () => {
    navigator.clipboard.writeText(roomLink).then(() => {
      setCopied(true);
      showToast('[COPIED] invite link is in your clipboard');
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleDisconnect = () => router.push('/dashboard');

  // ── Error ──
  if (state === 'error') {
    const isCreds = errorMsg.includes('credentials');
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 16px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>⚠️</div>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10, fontFamily: "'JetBrains Mono', monospace", color: 'var(--danger)', textShadow: '0 0 10px var(--danger-glow)' }}>CONNECTION_FAILED</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 440, marginBottom: 20, lineHeight: 1.7, fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>
          {isCreds ? '// missing LIVEKIT credentials in .env.local' : `// ${errorMsg}`}
        </p>
        {isCreds && (
          <div className="card" style={{ padding: 18, maxWidth: 440, width: '100%', textAlign: 'left', marginBottom: 20, borderColor: 'rgba(0,255,170,0.15)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8, fontFamily: "'JetBrains Mono', monospace" }}>// .env.local</div>
            <pre style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: 'var(--accent)', lineHeight: 2, whiteSpace: 'pre-wrap', textShadow: '0 0 6px rgba(0,255,170,0.3)' }}>
{`NEXT_PUBLIC_LIVEKIT_URL=wss://...
LIVEKIT_API_KEY=APIxxx
LIVEKIT_API_SECRET=xxx`}
            </pre>
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn btn-ghost" onClick={() => { setState('loading'); fetchToken(email); }}>$ retry</button>
          <button className="btn btn-primary" onClick={() => router.push('/dashboard')}>← dashboard</button>
        </div>
      </div>
    );
  }

  // ── Loading ──
  if (state === 'loading') {
    return (
      <div className="loading-screen" style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ width: 64, height: 64, border: '1px solid rgba(0,255,170,0.3)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, background: 'rgba(0,255,170,0.04)', boxShadow: '0 0 30px rgba(0,255,170,0.15)', animation: 'neonPulse 2s ease-in-out infinite' }}>📹</div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <div className="spinner" style={{ width: 24, height: 24 }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>initializing_connection...</p>
          <code style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace' " }}>{roomId}</code>
        </div>
      </div>
    );
  }

  // ── Live Room ──
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      <div className={`toast${toast ? ' show' : ''}`}>{toast}</div>

      {/* Header */}
      <div className="room-header">
        <div className="room-header-left">
          <div style={{ width: 28, height: 28, border: '1px solid rgba(0,255,170,0.2)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, background: 'rgba(0,255,170,0.04)', flexShrink: 0 }}>📹</div>
          <span style={{ fontWeight: 700, fontSize: 13, fontFamily: "'JetBrains Mono', monospace", color: 'var(--accent)', flexShrink: 0, textShadow: '0 0 8px var(--accent-glow)' }}>VideoConnect</span>
          <span style={{ color: 'var(--border)', flexShrink: 0 }}>|</span>
          <code className="room-id-badge">{roomId}</code>
        </div>

        <div className="room-header-right">
          <span className="badge badge-success">
            <span style={{ width: 5, height: 5, background: 'var(--accent)', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 5px var(--accent-glow)' }} />
            LIVE
          </span>
          <button className="btn btn-ghost" onClick={() => setShowShare(true)} style={{ padding: '6px 12px', fontSize: 12 }}>
            🔗 <span className="hide-mobile">share</span>
          </button>
          <button className="btn btn-ghost" onClick={() => router.push('/dashboard')} style={{ padding: '6px 10px', fontSize: 12 }}>
            ← <span className="hide-mobile">exit</span>
          </button>
        </div>
      </div>

      {/* LiveKit */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        <LiveKitRoom
          token={token}
          serverUrl={livekitUrl}
          connect={true}
          video={true}
          audio={true}
          onDisconnected={handleDisconnect}
          style={{ height: '100%' }}
          data-lk-theme="default"
        >
          <VideoConference />
          <RoomAudioRenderer />
        </LiveKitRoom>
      </div>

      {/* Share Modal */}
      {showShare && (
        <div className="modal-overlay animate-fadeIn" onClick={(e) => { if (e.target === e.currentTarget) setShowShare(false); }}>
          <div className="modal-box">
            {/* Title row */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", color: 'var(--accent)', textShadow: '0 0 10px var(--accent-glow)' }}>share_room()</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 4, fontFamily: "'JetBrains Mono', monospace" }}>// send link → no account required</p>
              </div>
              <button className="btn btn-ghost btn-icon-sm" onClick={() => setShowShare(false)} style={{ fontFamily: 'monospace', fontSize: 16 }}>✕</button>
            </div>

            {/* Room ID */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, padding: '8px 12px', background: 'rgba(0,255,170,0.04)', border: '1px solid rgba(0,255,170,0.1)', borderRadius: 6 }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace" }}>room_id:</span>
              <code style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: 'var(--accent)', letterSpacing: '0.05em', textShadow: '0 0 8px var(--accent-glow)' }}>{roomId}</code>
            </div>

            {/* Link box */}
            <div className="link-box" style={{ marginBottom: 12 }}>{roomLink}</div>

            {/* Copy button */}
            <button className={`btn btn-full ${copied ? 'btn-success' : 'btn-primary'}`} onClick={copyLink} style={{ fontSize: 13, padding: '12px 24px', marginBottom: 12 }}>
              {copied ? '✓ link_copied' : '$ copy --invite-link'}
            </button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace" }}>// or share the room id</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            </div>

            {/* Info card */}
            <div className="card" style={{ padding: '12px 14px', borderColor: 'rgba(0,255,170,0.07)' }}>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.8, fontFamily: "'JetBrains Mono', monospace" }}>
                // recipient opens link → enters email → joins instantly
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
