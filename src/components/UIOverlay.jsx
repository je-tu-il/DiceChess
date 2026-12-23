import React, { useEffect, useState } from 'react';
import { Chess } from 'chess.js';
import useGameStore from '../store/gameStore';
import ActiveBoardPanel from './ActiveBoardPanel';
import { peerManager } from '../utils/peerManager';

const FACE_LABELS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

function LogoDieIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function CubeIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.29 7 12 12 20.71 7" />
      <line x1="12" y1="22" x2="12" y2="12" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export default function UIOverlay() {
  const phase = useGameStore((s) => s.phase);
  const gameMode = useGameStore((s) => s.gameMode);
  const topFace = useGameStore((s) => s.topFace);
  const viewedFace = useGameStore((s) => s.viewedFace);
  const viewMoveIndex = useGameStore((s) => s.viewMoveIndex);
  const games = useGameStore((s) => s.games);
  const roomId = useGameStore((s) => s.roomId);
  const backToMenu = useGameStore((s) => s.backToMenu);
  const setViewedFace = useGameStore((s) => s.setViewedFace);
  const navigateHistory = useGameStore((s) => s.navigateHistory);
  const setPhase = useGameStore((s) => s.setPhase);
  const gameOverMsg = useGameStore((s) => s.gameOverMsg);

  const [localRoomId, setLocalRoomId] = useState('');
  const [copyStatus, setCopyStatus] = useState('Copy');

  // PeerJS Connection Management
  useEffect(() => {
    if (gameMode === 'online_host' && phase === 'WAITING_FOR_OPPONENT') {
      if (!peerManager.peer) {
        // If we have roomId (due to takeover), force it. Otherwise undefined.
        peerManager.initialize(true, (id) => {
          setLocalRoomId(id);
        }, undefined, roomId || undefined);
      }
      peerManager.onConnection(() => {
        const state = useGameStore.getState();
        if (state.topFace !== null) {
          // Reconnecting to an existing game
          peerManager.send({
            type: 'SYNC_STATE',
            data: {
              games: state.games,
              moveHistory: state.moveHistory,
              boardStatus: state.boardStatus,
              topFace: state.topFace,
              rollTargetFace: state.rollTargetFace,
              rollCount: state.rollCount,
              phase: state.phase,
              currentPlayer: state.currentPlayer,
              hostColor: state.myColor
            }
          });
          // Restore host's phase
          setPhase(state.currentPlayer === state.myColor ? 'PLAYER_TURN' : 'OPPONENT_TURN');
        } else {
          // First time roll
          const nextFace = Math.floor(Math.random() * 6);
          useGameStore.getState().rollDie(nextFace);
          peerManager.send({ type: 'ROLL', face: nextFace });
        }
      });
      peerManager.onClose(() => {
        setPhase('WAITING_FOR_OPPONENT');
      });
      peerManager.onData((data) => {
        const state = useGameStore.getState();
        if (data.type === 'MOVE_AND_ROLL') {
          state.applyOpponentMove(data.face, data.move, data.nextFace);
        } else if (data.type === 'MOVE_AND_END') {
          state.applyOpponentMove(data.face, data.move, null);
        } else if (data.type === 'RESIGN') {
          state.handleResign(false);
        } else if (data.type === 'ROLL') {
          state.rollDie(data.face);
        }
      });
    } else if (gameMode === 'online_join' && phase === 'CONNECTING') {
      if (!peerManager.peer) {
        peerManager.initialize(false, () => {
          peerManager.connect(roomId, () => {
            if (useGameStore.getState().phase === 'CONNECTING') {
              setPhase('READY');
            }
          });
        });
      } else {
        peerManager.connect(roomId, () => {
          if (useGameStore.getState().phase === 'CONNECTING') {
            setPhase('READY');
          }
        });
      }

      peerManager.onClose(() => {
        const store = useGameStore.getState();
        if (store.phase !== 'MENU') {
          // Host Takeover! The host dropped, so we become the host using the SAME room ID.
          peerManager.destroy();
          store.setGameMode('online_host');
          store.setPhase('WAITING_FOR_OPPONENT');
        }
      });

      peerManager.onData((data) => {
        const state = useGameStore.getState();
        if (data.type === 'SYNC_STATE') {
          state.syncState(data.data);
        } else if (data.type === 'MOVE_AND_ROLL') {
          state.applyOpponentMove(data.face, data.move, data.nextFace);
        } else if (data.type === 'MOVE_AND_END') {
          state.applyOpponentMove(data.face, data.move, null);
        } else if (data.type === 'RESIGN') {
          state.handleResign(false);
        } else if (data.type === 'ROLL') {
          state.rollDie(data.face);
        } else if (data.type === 'KICK') {
          peerManager.destroy();
          state.backToMenu("Vous avez été exclu par l'hôte.");
        }
      });
    }

    return () => {
      if (useGameStore.getState().phase === 'MENU') peerManager.destroy();
    };
  }, [gameMode, phase, roomId]);

  // Keyboard navigation for history
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        navigateHistory(-1);
      } else if (e.key === 'ArrowRight') {
        navigateHistory(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigateHistory]);

  // Status text
  const getStatusText = () => {
    switch (phase) {
      case 'MENU': return '';
      case 'WAITING_FOR_OPPONENT': return 'Waiting for opponent...';
      case 'CONNECTING': return 'Connecting to host...';
      case 'READY': return 'Starting game...';
      case 'ROLLING': return 'Rolling die...';
      case 'GAME_OVER': return gameOverMsg || 'Game Over';
      case 'PLAYER_TURN':
        if (topFace !== null) {
          const chess = new Chess(games[topFace]);
          if (chess.isGameOver()) return `Board #${topFace + 1} — Game Over`;
          return `Your turn on Board #${topFace + 1}`;
        }
        return 'Your turn';
      case 'OPPONENT_TURN':
        return `Opponent's turn on Board #${topFace + 1}`;
      default:
        return '';
    }
  };

  const getPhaseClass = () => {
    switch (phase) {
      case 'ROLLING': return 'rolling';
      case 'PLAYER_TURN': return 'player';
      case 'OPPONENT_TURN': return 'bot';
      case 'GAME_OVER': return 'game-over';
      default: return 'ready';
    }
  };

  const showPanel = (phase === 'PLAYER_TURN' || phase === 'OPPONENT_TURN' || phase === 'GAME_OVER') && viewedFace !== null;
  const canInspectFaces = phase !== 'ROLLING' && phase !== 'READY' && phase !== 'WAITING_FOR_OPPONENT' && phase !== 'CONNECTING';
  const displayRoomId = localRoomId || roomId || '...';

  const handleCopyRoomId = () => {
    const input = document.getElementById('room-code-input');
    if (input) input.select();
    try {
      if (navigator.clipboard && displayRoomId !== '...') {
        navigator.clipboard.writeText(displayRoomId);
      } else {
        document.execCommand('copy');
      }
      setCopyStatus('Copied!');
    } catch {
      setCopyStatus('Copied!');
    }
    setTimeout(() => setCopyStatus('Copy'), 2000);
  };

  // Don't render overlay in menu phase
  if (phase === 'MENU') return null;

  return (
    <div className="ui-overlay">
      {/* Top Bar */}
      <header className="top-bar">
        <div className="logo">
          <div className="logo-icon">
            <LogoDieIcon />
          </div>
          <span className="logo-text">DiceChess</span>
          {gameMode && (
            <span className="mode-badge">
              {gameMode.startsWith('online') && (
                <>
                  <GlobeIcon />
                  <span>Online</span>
                </>
              )}
            </span>
          )}
        </div>

        <div
          className={`status-banner ${phase === 'PLAYER_TURN' || phase === 'OPPONENT_TURN' ? 'active' : ''}`}
          role="status"
          aria-live="polite"
        >
          <span className={`phase-dot ${getPhaseClass()}`} aria-hidden="true" />
          <span>{getStatusText()}</span>
        </div>

        <div className="top-bar-actions">
          {gameMode === 'online_host' && phase !== 'WAITING_FOR_OPPONENT' && phase !== 'GAME_OVER' && (
            <button
              type="button"
              className="kick-btn"
              onClick={() => {
                peerManager.send({ type: 'KICK' });
                if (peerManager.connection) {
                  peerManager.connection.close();
                  peerManager.connection = null;
                }
                setPhase('WAITING_FOR_OPPONENT');
              }}
              aria-label="Kick opponent from room"
              title="Kick Opponent"
            >
              Kick
            </button>
          )}
          <button
            type="button"
            className="back-menu-btn"
            onClick={() => {
              if (gameMode?.startsWith('online')) peerManager.destroy();
              backToMenu();
            }}
            aria-label="Return to main menu"
            title="Back to menu"
          >
            <CloseIcon />
          </button>
        </div>
      </header>

      {/* Board Indicators (Left Side / Bottom on Mobile) */}
      <nav className="board-indicators" aria-label="Die faces">
        {games.map((fen, i) => {
          const chess = new Chess(fen);
          const isOver = chess.isGameOver();
          const isTop = topFace === i;
          return (
            <button
              key={i}
              type="button"
              disabled={!canInspectFaces}
              onClick={() => {
                if (canInspectFaces) {
                  setViewedFace(i);
                }
              }}
              className={`board-indicator ${viewedFace === i ? 'active' : ''} ${isOver ? 'game-over' : ''} ${isTop ? 'top-face-highlight' : ''}`}
              aria-label={`View Board ${i + 1}${isTop ? ' (Active face)' : ''}${isOver ? ' (Finished)' : ''}`}
              aria-pressed={viewedFace === i}
              title={`Board #${i + 1}${isTop ? ' (Active)' : ''}`}
            >
              {FACE_LABELS[i]}
            </button>
          );
        })}

        {/* View 3D Die Button */}
        {(phase === 'PLAYER_TURN' || phase === 'OPPONENT_TURN' || phase === 'GAME_OVER') && (
          <button
            type="button"
            onClick={() => setViewedFace(null)}
            className={`board-indicator die-view-btn ${viewedFace === null ? 'active' : ''}`}
            aria-label="View 3D Die"
            aria-pressed={viewedFace === null}
            title="View 3D Die"
          >
            <CubeIcon />
          </button>
        )}
      </nav>

      {/* Room Created Side Card */}
      {phase === 'WAITING_FOR_OPPONENT' && (
        <aside className="side-message" aria-label="Room invitation">
          <div className="side-message-header">
            <span className="side-message-dot" aria-hidden="true" />
            <h2>Room Created</h2>
          </div>
          <p>Share this code with your opponent:</p>
          <div className="room-id-box">
            <input
              id="room-code-input"
              className="room-id-input"
              value={displayRoomId}
              readOnly
              aria-label="Room code"
              onClick={(e) => e.target.select()}
            />
            <button
              type="button"
              className="copy-btn"
              onClick={handleCopyRoomId}
              aria-label="Copy room code"
            >
              {copyStatus === 'Copied!' ? <CheckIcon /> : <CopyIcon />}
              <span>{copyStatus}</span>
            </button>
          </div>
        </aside>
      )}

      {/* Game Over Modal */}
      {phase === 'GAME_OVER' && (
        <div className="center-message game-over-screen" role="dialog" aria-modal="true" aria-labelledby="game-over-title">
          <div className="game-over-badge">
            <TrophyIcon />
          </div>
          <h2 id="game-over-title">{gameOverMsg}</h2>
          <button
            type="button"
            onClick={() => {
              peerManager.destroy();
              backToMenu();
            }}
          >
            Return to Menu
          </button>
        </div>
      )}

      {/* Bottom Controls */}
      <div className="bottom-controls">
        {viewedFace !== null && viewMoveIndex && viewMoveIndex[viewedFace] !== -1 && (
          <div className="history-controls" role="region" aria-label="Move history navigation">
            <button
              type="button"
              className="history-btn"
              onClick={() => navigateHistory(-1)}
              aria-label="Previous move"
            >
              <ChevronLeftIcon />
              <span>Prev</span>
            </button>
            <span className="history-badge">
              Move #{viewMoveIndex[viewedFace] + 1}
            </span>
            <button
              type="button"
              className="history-btn"
              onClick={() => navigateHistory(1)}
              aria-label="Next move"
            >
              <span>Next</span>
              <ChevronRightIcon />
            </button>
          </div>
        )}
      </div>

      {/* Active Board Panel */}
      {showPanel && <ActiveBoardPanel />}
    </div>
  );
}
