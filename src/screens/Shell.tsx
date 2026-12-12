import { useState, type ReactNode } from 'react';
import { setData, useAppData } from '../lib/storage';
import { IconGear, Wordmark } from '../components/icons';

export const APP_VERSION = '1.0.0';

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'S';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

/** Gateway-style page chrome: white header (wordmark, centered title, avatar), grey body, small footer. */
export function Shell({ title, onHome, children }: { title: string; onHome?: () => void; children: ReactNode }) {
  const data = useAppData();
  const [profile, setProfile] = useState(false);
  return (
    <div className="gw" style={{ minHeight: '100vh' }}>
      <header className="gw-header">
        <div className="gw-logo" onClick={onHome} role={onHome ? 'link' : undefined} title={onHome ? 'My Online Tests' : undefined}>
          <Wordmark color="#1B2A57" width={108} />
          <span>Practice Simulator</span>
        </div>
        <h1 className="gw-title">{title}</h1>
        <div className="gw-avatarwrap">
          <button className="gw-avatar" onClick={() => setProfile(true)} aria-label="Profile and settings" title="Profile and settings">
            {initials(data.settings.studentName)}
            <span className="gw-gear"><IconGear size={14} /></span>
          </button>
        </div>
      </header>
      <main className="gw-main">{children}</main>
      <footer className="gw-foot">
        <span>Original practice content</span>
        <span>·</span>
        <span>Not affiliated with or endorsed by ACT, Inc.</span>
        <span>·</span>
        <span>Scores are unofficial estimates</span>
        <span className="v">v{APP_VERSION}</span>
      </footer>
      {profile && <ProfileModal onClose={() => setProfile(false)} />}
    </div>
  );
}

function ProfileModal({ onClose }: { onClose: () => void }) {
  const data = useAppData();
  const [name, setName] = useState(data.settings.studentName);
  const [date, setDate] = useState(data.settings.testDate);
  return (
    <Modal title="Student Profile" onClose={onClose}>
      <p style={{ fontSize: 14, color: '#555', marginTop: 0 }}>This information stays on this computer and is only used to label your practice results.</p>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 700, margin: '14px 0 6px' }} htmlFor="pf-name">Name shown on the dashboard</label>
      <input id="pf-name" className="gw-input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
      <label style={{ display: 'block', fontSize: 13, fontWeight: 700, margin: '14px 0 6px' }} htmlFor="pf-date">Your test date</label>
      <input id="pf-date" className="gw-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
        <button className="gw-btn outline" onClick={onClose}>Cancel</button>
        <button className="gw-btn green" onClick={() => {
          setData((d) => ({ ...d, settings: { ...d.settings, studentName: name.trim() || 'Student', testDate: date || d.settings.testDate } }));
          onClose();
        }}>Save</button>
      </div>
    </Modal>
  );
}

export function Modal({ title, onClose, children, width }: { title: string; onClose: () => void; children: ReactNode; width?: number }) {
  return (
    <div className="gw-modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="gw-modal" role="dialog" aria-modal="true" aria-label={title} style={width ? { width } : undefined}>
        <button onClick={onClose} aria-label="Close" style={{ position: 'absolute', right: 14, top: 10, border: 0, background: 'none', fontSize: 26, cursor: 'pointer', color: '#555' }}>×</button>
        <h2 className="gw-h2" style={{ paddingRight: 30 }}>{title}</h2>
        {children}
      </div>
    </div>
  );
}
