import React, { useMemo, useState } from 'react';
import useGameStore from '../store/gameStore';

function DieChessLogoIcon() {
  return (
    <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function HostIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function JoinIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

export default function GameModeMenu() {
  const startGame = useGameStore((s) => s.startGame);
  const menuMsg = useGameStore((s) => s.menuMsg);
  const [hoveredMode, setHoveredMode] = useState(null);
  const [roomCode, setRoomCode] = useState('');

  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: `${((i * 37) % 94) + 3}%`,
        animationDelay: `${((i * 1.3) % 6).toFixed(2)}s`,
        animationDuration: `${(4.5 + ((i * 1.7) % 4)).toFixed(2)}s`,
      })),
    []
  );

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    const normalized = roomCode.trim().toUpperCase();
    if (normalized) {
      startGame('online_join', normalized, 'b');
    }
  };

  return (
    <div className="menu-overlay">
      <div className="menu-particles" aria-hidden="true">
        {particles.map((style, i) => (
          <div key={i} className="particle" style={style} />
        ))}
      </div>

      <main className="menu-container" aria-label="DiceChess main menu">
        <div className="menu-logo">
          {menuMsg && (
            <div className="menu-msg error-msg" role="alert">
              <AlertIcon />
              <span>{menuMsg}</span>
            </div>
          )}
          <div className="menu-dice-icon">
            <span className="dice-face">
              <DieChessLogoIcon />
            </span>
          </div>
          <h1 className="menu-title">
            Dice<span className="menu-title-accent">Chess</span>
          </h1>
          <p className="menu-subtitle">Roll the die. Play the face. Master all six boards.</p>
        </div>

        <div className="menu-modes">
          {!hoveredMode?.startsWith('online_join_input') ? (
            <>
              <button
                type="button"
                className={`mode-card ${hoveredMode === 'online_host' ? 'hovered' : ''}`}
                onClick={() => startGame('online_host')}
                onMouseEnter={() => setHoveredMode('online_host')}
                onMouseLeave={() => setHoveredMode(null)}
              >
                <div className="mode-icon">
                  <HostIcon />
                </div>
                <div className="mode-info">
                  <h2 className="mode-name">Host Game</h2>
                  <p className="mode-desc">Create an online room code and invite an opponent</p>
                </div>
                <span className="mode-arrow">
                  <ChevronRightIcon />
                </span>
              </button>

              <button
                type="button"
                className={`mode-card ${hoveredMode === 'online_join' ? 'hovered' : ''}`}
                onClick={() => setHoveredMode('online_join_input')}
                onMouseEnter={() => setHoveredMode('online_join')}
                onMouseLeave={() => setHoveredMode(null)}
              >
                <div className="mode-icon">
                  <JoinIcon />
                </div>
                <div className="mode-info">
                  <h2 className="mode-name">Join Game</h2>
                  <p className="mode-desc">Enter a 6-character room code to connect</p>
                </div>
                <span className="mode-arrow">
                  <ChevronRightIcon />
                </span>
              </button>
            </>
          ) : (
            <form className="join-form" onSubmit={handleJoinSubmit}>
              <label className="join-label" htmlFor="join-id">
                Room Code
              </label>
              <input
                type="text"
                id="join-id"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="ROOM ID"
                maxLength={6}
                autoComplete="off"
                autoFocus
              />
              <p className="join-input-hint">Ask the host for their 6-character room code</p>
              <div className="join-actions">
                <button type="submit" className="join-btn" disabled={!roomCode.trim()}>
                  Join Game
                </button>
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setHoveredMode(null);
                    setRoomCode('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="menu-rules">
          <p>6 chess boards on 6 faces &bull; Every move rolls the die &bull; Win the majority</p>
        </div>
      </main>
    </div>
  );
}
