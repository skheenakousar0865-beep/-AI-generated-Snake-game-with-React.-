import React, { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const directionRef = useRef(direction);
  directionRef.current = direction;

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setHasStarted(true);
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && hasStarted && !gameOver) {
        setIsPaused(p => !p);
        return;
      }

      if (!hasStarted || isPaused || gameOver) return;

      const { x, y } = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasStarted, isPaused, gameOver]);

  useEffect(() => {
    if (!hasStarted || isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check collision with walls
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          const currentHiScore = parseInt(localStorage.getItem('snakeHiScore') || '0');
          if (score > currentHiScore) {
            localStorage.setItem('snakeHiScore', score.toString());
          }
          return prevSnake;
        }

        // Check collision with self
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          const currentHiScore = parseInt(localStorage.getItem('snakeHiScore') || '0');
          if (score > currentHiScore) {
            localStorage.setItem('snakeHiScore', score.toString());
          }
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const speed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
    const intervalId = setInterval(moveSnake, speed);

    return () => clearInterval(intervalId);
  }, [food, gameOver, hasStarted, isPaused, score, generateFood]);

  return (
    <div className="flex flex-col items-center gap-6">
      <div 
        className="relative bg-black border-2 border-neon-green rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(57,255,20,0.15)]"
        style={{
          width: 400,
          height: 400,
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
        }}
      >
        {/* Grid Background */}
        <div className="absolute inset-0 pointer-events-none" 
             style={{
               backgroundImage: 'linear-gradient(rgba(57, 255, 20, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(57, 255, 20, 0.05) 1px, transparent 1px)',
               backgroundSize: `${400/GRID_SIZE}px ${400/GRID_SIZE}px`
             }} 
        />

        {/* Stats Overlay */}
        <div className="absolute top-5 right-5 text-right pointer-events-none z-10">
          <div className="text-[11px] opacity-50 text-neon-green font-sans tracking-widest">CURRENT SCORE</div>
          <div className="font-mono text-[32px] text-neon-green drop-shadow-[0_0_10px_rgba(57,255,20,1)] leading-none mb-2">
            {score.toString().padStart(4, '0')}
          </div>
          <div className="text-[11px] opacity-50 text-neon-blue font-sans tracking-widest">HI SCORE</div>
          <div className="font-mono text-xl text-neon-blue drop-shadow-[0_0_10px_rgba(0,243,255,1)] leading-none">
            {Math.max(score, parseInt(localStorage.getItem('snakeHiScore') || '0')).toString().padStart(4, '0')}
          </div>
        </div>

        {/* Food */}
        <div 
          className="bg-neon-pink shadow-[0_0_15px_var(--color-neon-pink)] rounded-full"
          style={{
            gridColumnStart: food.x + 1,
            gridRowStart: food.y + 1,
            transform: 'scale(0.8)'
          }}
        />

        {/* Snake */}
        {snake.map((segment, index) => (
          <div
            key={`${segment.x}-${segment.y}-${index}`}
            className={`bg-neon-green shadow-[0_0_10px_var(--color-neon-green)] ${index === 0 ? 'rounded-sm z-10' : 'rounded-sm opacity-90'}`}
            style={{
              gridColumnStart: segment.x + 1,
              gridRowStart: segment.y + 1,
              transform: index === 0 ? 'scale(0.95)' : 'scale(0.85)'
            }}
          />
        ))}

        {/* Overlays */}
        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
            {!hasStarted ? (
              <>
                <h3 className="text-3xl font-bold text-neon-green mb-4 tracking-widest drop-shadow-[0_0_10px_var(--color-neon-green)]">NEON SNAKE</h3>
                <button 
                  onClick={resetGame}
                  className="px-6 py-3 border border-neon-green text-neon-green font-mono hover:bg-neon-green/20 transition-all uppercase tracking-wider rounded"
                >
                  Initialize
                </button>
              </>
            ) : gameOver ? (
              <>
                <h3 className="text-3xl font-bold text-neon-pink mb-2 drop-shadow-[0_0_10px_var(--color-neon-pink)]">SYSTEM FAILURE</h3>
                <p className="text-neon-blue font-mono mb-6 drop-shadow-[0_0_5px_var(--color-neon-blue)]">FINAL SCORE: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-6 py-3 border border-neon-pink text-neon-pink font-mono hover:bg-neon-pink/20 transition-all uppercase tracking-wider rounded"
                >
                  Reboot
                </button>
              </>
            ) : isPaused ? (
              <>
                <h3 className="text-3xl font-bold text-neon-blue mb-6 tracking-widest drop-shadow-[0_0_10px_var(--color-neon-blue)]">PAUSED</h3>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="px-6 py-3 border border-neon-blue text-neon-blue font-mono hover:bg-neon-blue/20 transition-all uppercase tracking-wider rounded"
                >
                  Resume
                </button>
              </>
            ) : null}
          </div>
        )}
      </div>

      <div className="bg-surface border border-white/5 rounded-2xl p-5 w-full max-w-[400px]">
        <span className="text-xs uppercase text-text-dim tracking-[0.15em] mb-3 block">Controls</span>
        <div className="flex gap-2 mb-3">
          {['W', 'A', 'S', 'D'].map(key => (
            <div key={key} className="w-8 h-8 border border-text-dim rounded flex items-center justify-center text-xs font-bold text-text-main">
              {key}
            </div>
          ))}
        </div>
        <p className="text-[11px] text-text-dim">Move to collect bits and grow your stream. Press SPACE to pause.</p>
      </div>
    </div>
  );
}
