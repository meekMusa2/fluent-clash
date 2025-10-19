import { useState, useEffect, useRef } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';

export default function TicTacToe() {
  const playerHandle = 'musaabdulquadr2';
  const teamHandles = [
    'tmsdkeys',
    'zkElliot',
    '0xYaoWang',
    'Scott_0x',
    'medasgrd',
    'dmitry_savonin',
    'toghrulmaharram',
    'blendino_',
    'purr___cat',
    'chickenuggetoes'
  ];

  const getRandomTeamHandle = () => teamHandles[Math.floor(Math.random() * teamHandles.length)];

  const [inputName, setInputName] = useState('');
  const [playerName, setPlayerName] = useState('');

  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [scores, setScores] = useState({ player: 0, ai: 0, draws: 0 });
  const [soundOn, setSoundOn] = useState(true);
  const [gameMode, setGameMode] = useState(null);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [page, setPage] = useState('welcome');
  const [showEndGameModal, setShowEndGameModal] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [nextPlayerStarts, setNextPlayerStarts] = useState(false);
  const [roundCount, setRoundCount] = useState(1);
  const [sessionGames, setSessionGames] = useState(0);
  const [winStreak, setWinStreak] = useState(0);
  const [particles, setParticles] = useState([]);
  const [glitch, setGlitch] = useState(false);
  const [opponentHandle, setOpponentHandle] = useState(getRandomTeamHandle());
  const resultsRef = useRef(null);

  const winRate = sessionGames > 0 ? Math.round((scores.player / sessionGames) * 100) : 0;

  const playSound = (type) => {
    if (!soundOn) return;
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      const sounds = {
        click: { freq: 400, duration: 0.1 },
        aiMove: { freq: 350, duration: 0.15 },
        win: { freq: 600, duration: 0.3 },
        lose: { freq: 200, duration: 0.4 },
        draw: { freq: 500, duration: 0.2 },
      };

      const sound = sounds[type] || sounds.click;
      oscillator.frequency.value = sound.freq;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + sound.duration);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + sound.duration);
    } catch (e) {
      console.log('Audio error:', e);
    }
  };

  const createParticles = (e) => {
    if (!e) return;
    const newParticles = Array.from({ length: 10 }).map((_, i) => ({
      id: Math.random(),
      x: e.clientX,
      y: e.clientY,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
    }));
    setParticles(p => [...p, ...newParticles]);
    setTimeout(() => setParticles([]), 1000);
  };

  const triggerGlitch = () => {
    setGlitch(true);
    setTimeout(() => setGlitch(false), 100);
  };

  const calculateWinner = (squares) => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  const minimax = (squares, depth, isMaximizing) => {
    const winner = calculateWinner(squares);
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (squares.every(sq => sq !== null)) return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'O';
          const score = minimax(squares, depth + 1, false);
          squares[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'X';
          const score = minimax(squares, depth + 1, true);
          squares[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  };

  const getAIMove = (squares, difficulty) => {
    if (difficulty === 'easy') {
      const empty = squares.map((sq, i) => (sq === null ? i : null)).filter(i => i !== null);
      return empty[Math.floor(Math.random() * empty.length)];
    } else {
      let bestScore = -Infinity;
      let bestMove = 0;
      for (let i = 0; i < 9; i++) {
        if (squares[i] === null) {
          squares[i] = 'O';
          const score = minimax(squares, 0, false);
          squares[i] = null;
          if (score > bestScore) {
            bestScore = score;
            bestMove = i;
          }
        }
      }
      return bestMove;
    }
  };

  useEffect(() => {
    if (page !== 'game' || !gameMode || isXNext || isAIThinking || gameEnded) return;

    const currentWinner = calculateWinner(board);
    const isFull = board.every(sq => sq !== null);
    if (currentWinner || isFull) return;

    const timer = setTimeout(() => {
      setIsAIThinking(true);
      setTimeout(() => {
        const aiMove = getAIMove(board, gameMode === 'ai-easy' ? 'easy' : 'hard');
        const newBoard = [...board];
        newBoard[aiMove] = 'O';
        setBoard(newBoard);
        playSound('aiMove');
        setIsXNext(true);
        setIsAIThinking(false);
      }, 500);
    }, 500);

    return () => clearTimeout(timer);
  }, [board, isXNext, gameMode, isAIThinking, page, gameEnded]);

  const winner = calculateWinner(board);
  const isBoardFull = board.every(square => square !== null);

  useEffect(() => {
    if (page !== 'game' || gameEnded) return;
    if (winner || isBoardFull) {
      setGameEnded(true);
      triggerGlitch();
      
      if (winner === 'X') {
        playSound('win');
        setScores(prev => ({ ...prev, player: prev.player + 1 }));
        setWinStreak(prev => prev + 1);
      } else if (winner === 'O') {
        playSound('lose');
        setScores(prev => ({ ...prev, ai: prev.ai + 1 }));
        setWinStreak(0);
      } else {
        playSound('draw');
        setScores(prev => ({ ...prev, draws: prev.draws + 1 }));
        setWinStreak(0);
      }
      setSessionGames(prev => prev + 1);
      setShowEndGameModal(true);
    }
  }, [winner, isBoardFull, page, gameEnded]);

  const handleClick = (index, e) => {
    if (board[index] || gameEnded || !gameMode || !isXNext) return;

    playSound('click');
    createParticles(e);
    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);
    setIsXNext(false);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setGameEnded(false);
    setShowEndGameModal(false);
  };

  const playAgain = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(!nextPlayerStarts);
    setGameEnded(false);
    setShowEndGameModal(false);
    setNextPlayerStarts(!nextPlayerStarts);
    setRoundCount(prev => prev + 1);
    setOpponentHandle(getRandomTeamHandle());
  };

  const startNewGame = (mode) => {
    setGameMode(mode);
    setPage('game');
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setGameEnded(false);
    setShowEndGameModal(false);
    setRoundCount(1);
    setSessionGames(0);
    setWinStreak(0);
    setScores({ player: 0, ai: 0, draws: 0 });
    setOpponentHandle(getRandomTeamHandle());
  };

  const shareToX = () => {
    const result = winner === 'X' ? 'won' : winner === 'O' ? 'lost' : 'drew';
    const gameResult = winner === 'X' ? `I ${result}! 🎉` : winner === 'O' ? `I ${result}! 😤` : `We ${result}! 🤝`;
    const scoreText = `Me: ${scores.player} | @${opponentHandle}: ${scores.ai} | Draws: ${scores.draws}`;
    const message = `Just played FLUENT CLASH! ${gameResult}\n\nScores:\n${scoreText}\n\nPlay now: https://fluent-clash.vercel.app\n@fluentxyz`;
    const xUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(message)}`;
    window.open(xUrl, '_blank');
  };

  const handleWelcomeSubmit = () => {
    if (inputName.trim()) {
      setPlayerName(inputName);
      setPage('menu');
    }
  };

  const Square = ({ value, index }) => (
    <button
      onClick={(e) => handleClick(index, e)}
      className="w-20 h-20 bg-gradient-to-br from-purple-900 to-indigo-900 border-3 border-pink-400 text-4xl font-black hover:from-purple-800 hover:to-indigo-800 transition-all duration-200 cursor-pointer transform hover:scale-110 active:scale-95"
      style={{
        boxShadow: value ? `0 0 20px ${value === 'X' ? '#fbbf24' : '#ec4899'}, inset 0 0 10px ${value === 'X' ? '#fbbf24' : '#ec4899'}` : 'inset 0 0 10px rgba(236, 72, 153, 0.2)',
        animation: value ? 'popIn 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)' : 'none',
        color: value === 'X' ? '#fbbf24' : '#ec4899',
        textShadow: value ? `0 0 10px ${value === 'X' ? '#fbbf24' : '#ec4899'}` : 'none',
      }}
    >
      {value}
    </button>
  );

  if (page === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-950 relative overflow-hidden flex items-center justify-center p-4">
        <style>{`
          @keyframes popIn { 0% { transform: scale(0) rotate(-180deg); } 50% { transform: scale(1.2) rotate(10deg); } 100% { transform: scale(1) rotate(0deg); } }
          @keyframes glow { 0%, 100% { text-shadow: 0 0 10px #a78bfa, 0 0 20px #8b5cf6; } 50% { text-shadow: 0 0 20px #a78bfa, 0 0 40px #8b5cf6, 0 0 60px #7c3aed; } }
          .particle { position: fixed; pointer-events: none; width: 8px; height: 8px; border-radius: 50%; background: #a78bfa; box-shadow: 0 0 10px #a78bfa; }
        `}</style>
        
        {particles.map(p => (
          <div key={p.id} className="particle" style={{left: p.x, top: p.y, animation: `popIn 0.8s ease-out forwards`, transform: `translate(${p.vx * 10}px, ${p.vy * 10}px)`, opacity: 0}} />
        ))}

        <div className="relative z-10 text-center">
          <h1 className="text-7xl font-black mb-2 tracking-wider" style={{background: 'linear-gradient(135deg, #a78bfa 0%, #ec4899 50%, #fbbf24 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>FLUENT</h1>
          <p className="text-2xl font-bold text-pink-400">CLASH</p>
          <p className="text-xl text-purple-200 mb-12 font-light">Powered by Fluent Labs</p>
          
          <div className="bg-slate-900 border-2 border-purple-500 p-8 rounded-2xl shadow-2xl max-w-md w-full" style={{boxShadow: '0 0 40px rgba(168, 85, 247, 0.3), inset 0 0 20px rgba(168, 85, 247, 0.1)'}}>
            <label className="block text-lg font-bold mb-3 text-purple-300">ENTER YOUR X HANDLE</label>
            <input
              type="text"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleWelcomeSubmit()}
              placeholder="@yourhandle"
              className="w-full px-4 py-3 bg-slate-800 border-2 border-purple-500 rounded-lg text-purple-200 placeholder-purple-500 focus:outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-400"
            />
            <button
              onClick={handleWelcomeSubmit}
              className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white text-lg font-black rounded-lg hover:from-purple-500 hover:to-violet-500 transition transform hover:scale-105 active:scale-95"
              style={{boxShadow: '0 0 20px rgba(168, 85, 247, 0.6)'}}
            >
              START GAME
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (page === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-950 relative overflow-hidden flex items-center justify-center p-4">
        <style>{`@keyframes glow { 0%, 100% { text-shadow: 0 0 10px #a78bfa, 0 0 20px #8b5cf6; } 50% { text-shadow: 0 0 20px #a78bfa, 0 0 40px #8b5cf6, 0 0 60px #7c3aed; } }`}</style>
        <div className="relative z-10 text-center">
          <h1 className="text-6xl font-black mb-2 tracking-wider" style={{background: 'linear-gradient(135deg, #a78bfa 0%, #ec4899 50%, #fbbf24 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>FLUENT</h1>
          <p className="text-2xl text-pink-400 mb-3 font-bold">CLASH</p>
          <p className="text-xl text-purple-200 mb-12 font-light">Choose Your Opponent</p>
          
          <div className="flex gap-6 flex-col">
            <button onClick={() => startNewGame('ai-easy')} className="px-8 py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white text-xl font-black rounded-lg hover:from-purple-500 hover:to-violet-500 transition transform hover:scale-105 active:scale-95" style={{boxShadow: '0 0 20px rgba(168, 85, 247, 0.6)'}}>▶ PLAY BASIC</button>
            <button onClick={() => startNewGame('ai-hard')} className="px-8 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white text-xl font-black rounded-lg hover:from-violet-500 hover:to-fuchsia-500 transition transform hover:scale-105 active:scale-95" style={{boxShadow: '0 0 20px rgba(196, 181, 253, 0.6)'}}>▶ PLAY GURU</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-950 relative overflow-hidden p-4 flex flex-col items-center justify-center`} style={{filter: glitch ? 'hue-rotate(90deg)' : 'none'}}>
      <style>{`
        @keyframes popIn { 0% { transform: scale(0) rotate(-180deg); } 50% { transform: scale(1.2) rotate(10deg); } 100% { transform: scale(1) rotate(0deg); } }
        @keyframes glow { 0%, 100% { text-shadow: 0 0 10px #a78bfa, 0 0 20px #8b5cf6; } 50% { text-shadow: 0 0 20px #a78bfa, 0 0 40px #8b5cf6, 0 0 60px #7c3aed; } }
        .particle { position: fixed; pointer-events: none; width: 8px; height: 8px; border-radius: 50%; background: #a78bfa; box-shadow: 0 0 10px #a78bfa; }
      `}</style>

      {particles.map(p => (
        <div key={p.id} className="particle" style={{left: p.x, top: p.y, animation: `popIn 0.8s ease-out forwards`, transform: `translate(${p.vx * 10}px, ${p.vy * 10}px)`, opacity: 0}} />
      ))}

      <div className="relative z-10 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-5xl font-black tracking-wider" style={{background: 'linear-gradient(135deg, #a78bfa 0%, #ec4899 50%, #fbbf24 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>FLUENT</h1>
            <p className="text-pink-400 font-bold">CLASH</p>
          </div>
          <button onClick={() => setSoundOn(!soundOn)} className="p-3 bg-slate-800 border-2 border-pink-500 rounded-lg hover:bg-slate-700 transition text-pink-400"><Volume2 size={28} /></button>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-6 text-center">
          <div className="bg-slate-800 border-2 border-purple-500 p-2 rounded-lg text-xs font-mono text-purple-300" style={{boxShadow: '0 0 10px rgba(168, 85, 247, 0.2)'}}><p className="text-xs">ROUND</p><p className="text-2xl font-black">{roundCount}</p></div>
          <div className="bg-slate-800 border-2 border-purple-500 p-2 rounded-lg text-xs font-mono text-purple-300" style={{boxShadow: '0 0 10px rgba(168, 85, 247, 0.2)'}}><p className="text-xs">GAMES</p><p className="text-2xl font-black">{sessionGames}</p></div>
          <div className="bg-slate-800 border-2 border-violet-500 p-2 rounded-lg text-xs font-mono text-violet-300" style={{boxShadow: '0 0 10px rgba(139, 92, 246, 0.2)'}}><p className="text-xs">STREAK</p><p className="text-2xl font-black">{winStreak}</p></div>
          <div className="bg-slate-800 border-2 border-fuchsia-500 p-2 rounded-lg text-xs font-mono text-fuchsia-300" style={{boxShadow: '0 0 10px rgba(217, 70, 239, 0.2)'}}><p className="text-xs">WIN%</p><p className="text-2xl font-black">{winRate}%</p></div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-slate-800 border-2 border-purple-500 p-4 rounded-lg text-center" style={{boxShadow: '0 0 15px rgba(168, 85, 247, 0.3)'}}><p className="text-xs font-mono text-purple-300 mb-1">{playerName.toUpperCase()}</p><p className="text-4xl font-black text-purple-300">{scores.player}</p></div>
          <div className="bg-slate-800 border-2 border-slate-600 p-4 rounded-lg text-center" style={{boxShadow: '0 0 15px rgba(100, 100, 100, 0.3)'}}><p className="text-xs font-mono text-slate-300 mb-1">DRAWS</p><p className="text-4xl font-black text-slate-300">{scores.draws}</p></div>
          <div className="bg-slate-800 border-2 border-violet-500 p-4 rounded-lg text-center" style={{boxShadow: '0 0 15px rgba(139, 92, 246, 0.3)'}}><p className="text-xs font-mono text-violet-300 mb-1">@{opponentHandle.toUpperCase()}</p><p className="text-4xl font-black text-violet-300">{scores.ai}</p></div>
        </div>

        <div className="mb-8 text-center font-mono">
          {gameEnded ? (winner ? <p className="text-3xl font-black" style={{color: winner === 'X' ? '#c4b5fd' : '#a78bfa', textShadow: `0 0 20px ${winner === 'X' ? '#c4b5fd' : '#a78bfa'}`}}>⚡ {winner === 'X' ? playerName.toUpperCase() : opponentHandle.toUpperCase()} WINS! ⚡</p> : <p className="text-3xl font-black" style={{color: '#d8b4fe', textShadow: '0 0 20px #d8b4fe'}}>🤝 DRAW! 🤝</p>) : isAIThinking ? <p className="text-2xl font-black text-violet-400" style={{textShadow: '0 0 15px #8b5cf6', animation: 'pulse 1s infinite'}}>⏳ @{opponentHandle.toUpperCase()} THINKING... ⏳</p> : <p className="text-2xl font-black text-purple-300">{isXNext ? `❌ ${playerName.toUpperCase()}'S TURN` : `⭕ @${opponentHandle.toUpperCase()}'S TURN`}</p>}
        </div>

        <div className="flex justify-center mb-8">
          <div className="grid grid-cols-3 gap-3 bg-slate-900 p-4 rounded-lg border-4 border-purple-500" style={{boxShadow: '0 0 30px rgba(168, 85, 247, 0.4), inset 0 0 20px rgba(168, 85, 247, 0.1)'}}>
            {board.map((value, index) => (<Square key={index} value={value} index={index} />))}
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <button onClick={resetGame} className="px-6 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white font-black rounded-lg hover:from-purple-500 hover:to-violet-500 transition transform hover:scale-105 active:scale-95 flex items-center gap-2" style={{boxShadow: '0 0 20px rgba(168, 85, 247, 0.6)'}}><RotateCcw size={20} /> RESET</button>
          <button onClick={() => setPage('menu')} className="px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-black rounded-lg hover:from-violet-500 hover:to-fuchsia-500 transition transform hover:scale-105 active:scale-95" style={{boxShadow: '0 0 20px rgba(196, 181, 253, 0.6)'}}>MENU</button>
        </div>
      </div>

      {showEndGameModal && (
        <div className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-slate-900 border-2 border-purple-500 rounded-lg shadow-2xl p-8 max-w-md w-full" style={{boxShadow: '0 0 40px rgba(168, 85, 247, 0.6), inset 0 0 20px rgba(168, 85, 247, 0.1)'}}>
            <h2 className="text-4xl font-black mb-6 text-center font-mono tracking-wider" style={{color: '#e879f9', textShadow: '0 0 20px #e879f9'}}>GAME OVER!</h2>
            
            <div ref={resultsRef} className="bg-slate-800 border-2 border-purple-500 p-4 rounded-lg mb-6">
              {winner ? <p className="text-2xl font-black text-center font-mono" style={{color: winner === 'X' ? '#c4b5fd' : '#a78bfa', textShadow: `0 0 15px ${winner === 'X' ? '#c4b5fd' : '#a78bfa'}`}}>{winner === 'X' ? playerName : opponentHandle} WINS!</p> : <p className="text-2xl font-black text-center font-mono" style={{color: '#d8b4fe', textShadow: '0 0 15px #d8b4fe'}}>IT'S A DRAW!</p>}
              
              <div className="mt-4 text-center font-mono text-sm text-purple-300 space-y-1">
                <p className="font-bold">FLUENT CLASH</p>
                <p>{playerName}: {scores.player} | @{opponentHandle}: {scores.ai}</p>
                <p>Draws: {scores.draws} | Win Rate: {winRate}%</p>
                <p className="text-xs mt-2 text-purple-400">Built by <a href="https://x.com/musaabdulquadr2" target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:text-pink-300 underline">@musaabdulquadr2</a> | Powered by Fluent Labs</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button onClick={playAgain} className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white font-black rounded-lg hover:from-purple-500 hover:to-violet-500 transition" style={{boxShadow: '0 0 15px rgba(168, 85, 247, 0.5)'}}>▶ PLAY AGAIN</button>
              <button onClick={() => {setShowEndGameModal(false); setPage('menu');}} className="w-full px-4 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-black rounded-lg hover:from-violet-500 hover:to-fuchsia-500 transition" style={{boxShadow: '0 0 15px rgba(196, 181, 253, 0.5)'}}>▶ MENU</button>
              <button onClick={shareToX} className="w-full px-4 py-3 bg-gradient-to-r from-slate-700 to-slate-600 text-purple-200 font-black rounded-lg hover:from-slate-600 hover:to-slate-500 transition" style={{boxShadow: '0 0 15px rgba(100, 100, 100, 0.5)'}}>𝕏 SHARE WITH @FLUENTXYZ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
