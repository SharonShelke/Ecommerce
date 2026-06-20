import React, { useState } from 'react';
import { X, MessageCircle, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';

const KC_URL = 'https://kingschat.online/conversations';

export default function KingsChatWidget() {
  const { user } = useApp();
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);

  return (
    <>
      {/* Floating Button */}
      <button
        className={`kc-fab ${open ? 'kc-fab-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        title="KingsChat Messaging"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Messaging Panel */}
      {open && (
        <div className="kc-panel glass-panel">
          {/* Header */}
          <div className="kc-panel-header">
            <div className="kc-panel-title">
              <div className="kc-logo">
                <MessageCircle size={18} color="#fff" />
              </div>
              <div>
                <p>KingsChat Hub</p>
                <span>Social Commerce</span>
              </div>
            </div>
            <div className="kc-panel-actions">
              <a
                href={KC_URL}
                target="_blank"
                rel="noreferrer"
                className="kc-open-btn"
                title="Open KingsChat in full window"
              >
                <ExternalLink size={15} />
              </a>
              <button className="kc-close-btn" onClick={() => setOpen(false)} title="Close Chat">
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Chat Body */}
          <div className="kc-panel-body">
            {!entered ? (
              <div className="kc-login-screen">
                <div className="kc-login-icon">
                  <MessageCircle size={36} color="#3b82f6" />
                </div>
                <h3>KingsChat Connect</h3>
                <p>
                  Chat directly with sellers, negotiate prices, or discuss item details in real-time.
                </p>

                {user ? (
                  <div className="kc-user-hint">
                    <div className="kc-user-avatar">
                      {user.avatar}
                    </div>
                    <div>
                      <p>{user.name}</p>
                      <span>{user.kingschatId}</span>
                    </div>
                  </div>
                ) : (
                  <div className="kc-guest-note">
                    <p>Browsing as Guest</p>
                    <span>Login to link your profile</span>
                  </div>
                )}

                <button className="kc-login-btn" onClick={() => setEntered(true)}>
                  <MessageCircle size={16} />
                  Start Messaging
                </button>

                <p className="kc-note">
                  Loads KingsChat online application within this panel securely.
                </p>
              </div>
            ) : (
              <iframe
                src={KC_URL}
                title="KingsChat Integration"
                className="kc-iframe"
                allow="microphone; camera; notifications"
              />
            )}
          </div>
        </div>
      )}

      <style>{`
        .kc-guest-note {
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px dashed rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-sm);
          width: 100%;
          margin-bottom: 24px;
          text-align: center;
        }
        
        .kc-guest-note p {
          color: var(--text-primary);
          font-weight: 600;
          margin-bottom: 2px !important;
        }
        
        .kc-guest-note span {
          font-size: 0.75rem;
          color: var(--text-muted);
        }
      `}</style>
    </>
  );
}
