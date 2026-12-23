import React, { useRef, useEffect, useCallback } from 'react';
import { Chess } from 'chess.js';
import useGameStore from '../store/gameStore';
import { drawChessboard } from '../utils/drawChessboard';

const BOARD_SIZE = 480;
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

const PROMOTION_PIECES = [
  { piece: 'q', name: 'Queen' },
  { piece: 'r', name: 'Rook' },
  { piece: 'b', name: 'Bishop' },
  { piece: 'n', name: 'Knight' },
];

function CubeSmallIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.29 7 12 12 20.71 7" />
      <line x1="12" y1="22" x2="12" y2="12" />
    </svg>
  );
}

export default function ActiveBoardPanel() {
  const canvasRef = useRef(null);
  const topFace = useGameStore((s) => s.topFace);
  const viewedFace = useGameStore((s) => s.viewedFace);
  const viewMoveIndex = useGameStore((s) => s.viewMoveIndex);
  const boardStatus = useGameStore((s) => s.boardStatus);
  const games = useGameStore((s) => s.games);
  const phase = useGameStore((s) => s.phase);
  const gameMode = useGameStore((s) => s.gameMode);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const legalMoves = useGameStore((s) => s.legalMoves);
  const moveHistory = useGameStore((s) => s.moveHistory);
  const promotionPending = useGameStore((s) => s.promotionPending);
  const selectSquare = useGameStore((s) => s.selectSquare);
  const promoteAndMove = useGameStore((s) => s.promoteAndMove);
  const handleResign = useGameStore((s) => s.handleResign);
  const setGameOverMsg = useGameStore((s) => s.setGameOverMsg);
  const setViewedFace = useGameStore((s) => s.setViewedFace);
  const myColor = useGameStore((s) => s.myColor);

  // Determine which FEN to show
  let fen = viewedFace !== null ? games[viewedFace] : null;
  const history = viewedFace !== null ? moveHistory[viewedFace] : [];

  if (viewedFace !== null && viewMoveIndex[viewedFace] !== -1) {
    const chess = new Chess();
    const movesToPlay = history.slice(0, viewMoveIndex[viewedFace] + 1);
    for (const m of movesToPlay) {
      chess.move(m);
    }
    fen = chess.fen();
  }

  // Draw the board
  useEffect(() => {
    if (!canvasRef.current || viewedFace === null || !fen) return;

    const canvas = canvasRef.current;
    canvas.width = BOARD_SIZE;
    canvas.height = BOARD_SIZE;
    const ctx = canvas.getContext('2d');

    const isCurrentTop = viewedFace === topFace && viewMoveIndex[viewedFace] === -1;

    drawChessboard(ctx, BOARD_SIZE, fen, viewedFace, {
      isActive: isCurrentTop,
      selectedSquare: (phase === 'PLAYER_TURN' && isCurrentTop) ? selectedSquare : null,
      legalMoves: (phase === 'PLAYER_TURN' && isCurrentTop) ? legalMoves : [],
      lastMoveFrom: null,
      lastMoveTo: null,
      isFlipped: myColor === 'b',
    });
  }, [fen, viewedFace, topFace, viewMoveIndex, selectedSquare, legalMoves, phase, myColor]);

  // Handle click on the board canvas
  const handleCanvasClick = useCallback(
    (e) => {
      if (phase !== 'PLAYER_TURN' || topFace === null || viewedFace !== topFace) return;
      if (viewMoveIndex[viewedFace] !== -1) return; // Cannot play in past
      if (boardStatus[viewedFace] !== null) return; // Cannot play on finished board

      const chess = new Chess(fen);
      if (chess.isGameOver()) return;

      // In bot mode, only white can play
      if (gameMode === 'bot' && chess.turn() !== 'w') return;

      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();

      // Scale from display size to logical board
      const scaleX = BOARD_SIZE / rect.width;
      const scaleY = BOARD_SIZE / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;

      let col = Math.floor(x / (BOARD_SIZE / 8));
      let row = Math.floor(y / (BOARD_SIZE / 8));

      if (myColor === 'b') {
        col = 7 - col;
        row = 7 - row;
      }

      if (col < 0 || col > 7 || row < 0 || row > 7) return;

      const square = FILES[col] + RANKS[row];
      selectSquare(square);
    },
    [phase, topFace, viewedFace, viewMoveIndex, boardStatus, fen, selectSquare, gameMode, myColor]
  );

  if (viewedFace === null || fen === null) return null;

  const chess = new Chess(fen);
  const isGameOver = chess.isGameOver();
  const turn = chess.turn();

  let gameOverMessage = '';
  if (boardStatus[viewedFace] === 'w') {
    gameOverMessage = gameMode?.startsWith('online') ? 'White wins by checkmate!' : 'Player 1 wins by checkmate!';
  } else if (boardStatus[viewedFace] === 'b') {
    gameOverMessage = gameMode?.startsWith('online') ? 'Black wins by checkmate!' : 'Player 2 wins by checkmate!';
  } else if (boardStatus[viewedFace] === 'draw') {
    gameOverMessage = 'Draw';
  }

  // Status text
  const getStatusText = () => {
    if (viewMoveIndex[viewedFace] !== -1) return 'Viewing History';
    if (boardStatus[viewedFace] !== null) return `Finished: ${gameOverMessage}`;
    if (viewedFace !== topFace) return 'Viewing Board (Inactive)';
    if (isGameOver) return gameOverMessage;
    if (phase === 'BOT_TURN') return 'Bot is thinking...';
    if (phase === 'OPPONENT_TURN') return 'Opponent is thinking...';
    if (phase === 'PLAYER_TURN') {
      if (gameMode === 'local') {
        return turn === 'w' ? 'Player 1 (White) — select a piece' : 'Player 2 (Black) — select a piece';
      }
      return 'Your turn — select a piece';
    }
    return '';
  };

  return (
    <div className="board-panel-backdrop" onClick={(e) => e.target === e.currentTarget && null}>
      <section className="board-panel" aria-label={`Chessboard Face ${viewedFace + 1}`}>
        <div className="board-panel-header">
          <div className="board-panel-title">
            <span>Board</span>
            <span className="face-badge">FACE {viewedFace + 1}</span>
            {viewedFace !== topFace && <span className="inactive-badge">Inactive</span>}
          </div>
          <div className="board-panel-header-right">
            <span className="board-panel-status">{getStatusText()}</span>
            <button
              type="button"
              className="panel-die-btn"
              onClick={() => setViewedFace(null)}
              aria-label="Inspect 3D die"
              title="Inspect 3D die"
            >
              <CubeSmallIcon />
              <span>3D</span>
            </button>
          </div>
        </div>

        <div className="board-canvas-wrapper">
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            aria-label={`Interactive chessboard for Face ${viewedFace + 1}`}
            style={{
              cursor:
                phase === 'PLAYER_TURN' &&
                viewedFace === topFace &&
                viewMoveIndex[viewedFace] === -1 &&
                boardStatus[viewedFace] === null
                  ? 'pointer'
                  : 'default',
            }}
          />

          {/* Game Over Overlay */}
          {boardStatus[viewedFace] !== null && (
            <div className="game-over-overlay">
              <h3>Board Finished</h3>
              <p>{gameOverMessage}</p>
            </div>
          )}

          {/* Promotion Dialog */}
          {promotionPending && (
            <div className="promotion-dialog" role="dialog" aria-label="Choose pawn promotion piece">
              <span className="promotion-title">Promote Pawn</span>
              <div className="promotion-options">
                {PROMOTION_PIECES.map(({ piece, name }) => (
                  <button
                    key={piece}
                    type="button"
                    className="promotion-piece"
                    onClick={() => promoteAndMove(piece)}
                    aria-label={`Promote to ${name}`}
                    title={name}
                  >
                    <img src={`./pieces/${turn}${piece}.svg`} alt={name} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="board-panel-info">
          <div className="turn-meta">
            <div className="turn-indicator">
              <span className={`turn-dot ${turn === 'w' ? 'white' : 'black'}`} aria-hidden="true" />
              <span>
                {gameMode === 'local'
                  ? (turn === 'w' ? 'Player 1 (White)' : 'Player 2 (Black)')
                  : (turn === 'w' ? 'White' : 'Black')} to move
              </span>
            </div>
            <span className="move-counter">Move {Math.ceil(history.length / 2) || 1}</span>
          </div>

          {phase !== 'GAME_OVER' && boardStatus[viewedFace] === null && gameMode?.startsWith('online') && (
            <div className="panel-actions">
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={() => setGameOverMsg('Draw accepted!')}
              >
                Propose Draw
              </button>
              <button
                type="button"
                className="btn-danger-sm"
                onClick={() => handleResign(true)}
              >
                Resign
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
