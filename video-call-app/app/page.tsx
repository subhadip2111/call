'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedEmail = localStorage.getItem('vc_email');
    if (savedEmail) router.replace('/dashboard');
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError('email required'); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) { setError('invalid email format'); return; }
    setLoading(true); setError('');
    await new Promise((r) => setTimeout(r, 500));
    localStorage.setItem('vc_email', email.trim().toLowerCase());
    router.push('/dashboard');
  };

  if (!mounted) return null;

  return (
    <main style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '24px 16px', position: 'relative', zIndex: 1,
    }}>
      {/* Corner decorations */}
      <div style={{ position: 'fixed', top: 0, left: 0, width: 120, height: 120, borderTop: '1px solid rgba(0,255,170,0.12)', borderLeft: '1px solid rgba(0,255,170,0.12)', borderRadius: '0 0 100% 0', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: 0, right: 0, width: 120, height: 120, borderBottom: '1px solid rgba(0,255,170,0.12)', borderRight: '1px solid rgba(0,255,170,0.12)', borderRadius: '100% 0 0 0', pointerEvents: 'none' }} />

      {/* Logo */}
      <div className="animate-fadeInUp" style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{
          width: 64, height: 64, margin: '0 auto 16px',
          border: '1px solid rgba(0,255,170,0.3)',
          borderRadius: 12,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28,
          background: 'rgba(0,255,170,0.04)',
          boxShadow: '0 0 30px rgba(0,255,170,0.15)',
          animation: 'neonPulse 3s ease-in-out infinite',
        }}>📹</div>
        <h1 className="login-hero-title">
          <span className="text-gradient">VideoConnect</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 300, margin: '10px auto 0', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.02em' }}>
          // secure peer-to-peer video calls
        </p>
      </div>

      {/* Card */}
      <div className="card animate-fadeInUp" style={{
        width: '100%', maxWidth: 400, padding: 28,
        animationDelay: '0.1s',
        boxShadow: '0 0 40px rgba(0,255,170,0.05), 0 20px 60px rgba(0,0,0,0.8)',
      }}>
        {/* Terminal-style header */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, marginBottom: 20,
          paddingBottom: 14, borderBottom: '1px solid var(--border)',
        }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--danger)', boxShadow: '0 0 4px var(--danger-glow)' }} />
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--warning)', boxShadow: '0 0 4px rgba(255,170,0,0.4)' }} />
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 4px var(--accent-glow)' }} />
          <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace" }}>auth.connect()</span>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 7, fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {'>'} email_address
            </label>
            <input
              className="input"
              type="email"
              placeholder="user@domain.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              autoComplete="email"
              autoFocus
              disabled={loading}
              style={{ fontSize: 16 }}
            />
          </div>

          {error && (
            <div style={{
              background: 'rgba(255,51,85,0.06)',
              border: '1px solid rgba(255,51,85,0.2)',
              borderRadius: 'var(--radius-sm)', padding: '8px 12px',
              color: 'var(--danger)', fontSize: 12, marginBottom: 14,
              fontFamily: "'JetBrains Mono', monospace",
              textShadow: '0 0 8px rgba(255,51,85,0.3)',
            }}>
              ERROR: {error}
            </div>
          )}

          <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ fontSize: 14, padding: '13px 24px' }}>
            {loading ? <><div className="spinner" />initializing...</> : '$ connect --now'}
          </button>
        </form>

        <div className="divider" />
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          {['🔒 encrypted', '⚡ low-latency', '🌐 p2p'].map((f) => (
            <span key={f} style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: "'JetBrains Mono', monospace" }}>{f}</span>
          ))}
        </div>
      </div>

      {/* Feature pills */}
      <div className="animate-fadeInUp" style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10,
        maxWidth: 400, width: '100%', marginTop: 20, animationDelay: '0.2s',
      }}>
        {[
          { icon: '🎥', label: 'HD_VIDEO' },
          { icon: '🎙️', label: 'AUDIO' },
          { icon: '🖥️', label: 'SCREEN' },
        ].map((f) => (
          <div key={f.label} className="card" style={{ padding: '10px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: 18, marginBottom: 4 }}>{f.icon}</div>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--accent)', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.06em' }}>{f.label}</div>
          </div>
        ))}
      </div>
    </main>
  );
}
