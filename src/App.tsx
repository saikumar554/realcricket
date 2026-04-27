import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Target, Play, RotateCcw, Info, Settings, User } from 'lucide-react';
import { GameManager } from './game/GameManager';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const managerRef = useRef<GameManager | null>(null);
  const [score, setScore] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [status, setStatus] = useState("Ready to Play");
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [overs, setOvers] = useState(0);
  const [ballsThisOver, setBallsThisOver] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        if (!isGameStarted) {
          setIsGameStarted(true);
        } else {
          handleBowl();
        }
      }
      if (e.code === 'Enter') {
        handleSwing();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGameStarted]);

  useEffect(() => {
    if (isGameStarted && containerRef.current && !managerRef.current) {
      const manager = new GameManager(containerRef.current, (newScore, newStatus) => {
        setScore(newScore);
        setStatus(newStatus);
        setWickets(manager.getWickets());
        
        // Update overs logic
        setBallsThisOver(prev => {
          if (prev === 5) {
            setOvers(o => o + 1);
            return 0;
          }
          return prev + 1;
        });
      });
      managerRef.current = manager;

      const handleResize = () => manager.resize();
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        manager.cleanup();
        managerRef.current = null;
      };
    }
  }, [isGameStarted]);

  const handleBowl = () => {
    managerRef.current?.bowlnext();
  };

  const handleSwing = () => {
    managerRef.current?.swingBat();
  };

  return (
    <div className="relative w-full h-screen bg-[#020617] overflow-hidden font-sans text-white">
      {/* Theme Background Elements */}
      <div className="absolute inset-0 stadium-glow pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1400px] h-[350px] pitch-perspective opacity-10 pointer-events-none" />

      {/* HUD - TOP */}
      <div className="absolute top-0 w-full h-24 flex justify-between items-center px-12 z-30">
        <div className="flex items-center gap-4">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-12 h-12 bg-[#fde047] rounded-full flex items-center justify-center font-black text-black text-xl shadow-[0_0_20px_rgba(250,204,21,0.4)]"
          >
            C
          </motion.div>
          <div className="flex flex-col">
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="text-3xl font-black tracking-tighter italic"
            >
              ULTIMATE <span className="text-[#fde047]">CRICKET</span> PRO
            </motion.div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">Broadcast Edition • Session 2026</span>
          </div>
        </div>

        <div className="flex gap-8 items-center">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex gap-8 items-center"
          >
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-yellow-400 font-bold uppercase tracking-widest">WCC CHAMPIONS TROPHY</span>
              <span className="text-2xl font-black text-white">{score} <span className="text-slate-500">/</span> {wickets}</span>
            </div>
            <div className="w-px h-8 bg-white/10"></div>
            <div className="flex items-center gap-4 glass rounded-xl px-4 py-2 bg-blue-900/40">
              <div className="flex flex-col items-end leading-none">
                <span className="text-[9px] text-blue-300 font-bold uppercase mb-1">Overs</span>
                <span className="text-lg font-black tracking-tighter italic">{overs}.{ballsThisOver}</span>
              </div>
              <div className="w-10 h-10 rounded-lg bg-yellow-400 flex items-center justify-center rotate-3 shadow-lg">
                <Trophy className="w-5 h-5 text-black" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content Area */}
      {!isGameStarted ? (
        <>
          <div className="absolute left-12 top-1/2 -translate-y-1/2 flex flex-col gap-1 z-30">
            <motion.div 
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              onClick={() => setIsGameStarted(true)}
              className="group relative px-10 py-6 transition-all cursor-pointer flex flex-col border-l-8 border-yellow-400 bg-gradient-to-r from-yellow-400/20 to-transparent hover:from-yellow-400/40"
            >
              <div className="absolute top-0 right-0 p-2 opacity-20"><Play className="w-12 h-12 fill-white" /></div>
              <span className="text-6xl font-black italic tracking-tighter text-white group-hover:translate-x-2 transition-transform uppercase">PLAY MATCH</span>
              <span className="text-[12px] uppercase tracking-[0.5em] text-yellow-400 font-black">World Cup • Professional</span>
            </motion.div>

            {['QUICK PLAY', 'MULTIPLAYER', 'MY CAREER'].map((item, idx) => (
              <motion.div 
                key={item}
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 * (idx + 1) }}
                className="group px-10 py-5 transition-all cursor-pointer flex flex-col border-l-8 border-transparent hover:border-white/20 opacity-50 hover:opacity-100 hover:bg-white/5"
              >
                <span className="text-4xl font-black italic tracking-tighter uppercase group-hover:translate-x-2 transition-transform">{item}</span>
                <span className="text-[11px] uppercase tracking-[0.4em] text-slate-500 font-bold">Arena Status: Online</span>
              </motion.div>
            ))}
          </div>

          <div className="absolute bottom-0 right-0 w-3/4 h-full z-10 flex items-end justify-end pointer-events-none overflow-hidden">
             <motion.div 
               initial={{ x: 200, opacity: 0 }}
               animate={{ x: 0, opacity: 1 }}
               className="relative"
             >
                <div className="absolute -inset-20 bg-blue-500/20 blur-[150px] rounded-full" />
                <div className="text-[15rem] font-black italic text-white/5 leading-none absolute -bottom-10 right-0 tracking-tighter select-none uppercase">CRICKET</div>
             </motion.div>
          </div>
        </>
      ) : (
        <>
          <div ref={containerRef} className="w-full h-full" onClick={handleSwing} />
          
          {/* Timing Bar - WCC Style */}
          <div className="absolute top-32 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center">
             <div className="w-64 h-1.5 bg-black/40 rounded-full border border-white/10 overflow-hidden relative">
                <div className="absolute left-1/2 -translate-x-1/2 w-4 h-full bg-yellow-400 shadow-[0_0_10px_#fde047]" />
                <div className="absolute left-[40%] w-24 h-full bg-green-500/30" />
             </div>
             <span className="text-[8px] uppercase tracking-widest text-white/40 mt-1">Swing Timing Meter</span>
          </div>

          {/* Status Message Overlay */}
          <AnimatePresence mode="wait">
             <motion.div 
               key={status}
               initial={{ scale: 0, rotate: -10, opacity: 0 }}
               animate={{ scale: 1, rotate: 0, opacity: 1 }}
               exit={{ scale: 2, rotate: 10, opacity: 0 }}
               className="absolute left-1/2 bottom-48 -translate-x-1/2 z-40 pointer-events-none text-center"
             >
               <div className="relative">
                  <span className="text-8xl font-black italic uppercase tracking-tighter text-white drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)] block">
                    {status.split(':')[0]}
                  </span>
                  {status.includes(':') && (
                    <div className="inline-block bg-yellow-400 px-6 py-2 rounded-sm rotate-2 mt-4 shadow-xl">
                      <span className="text-4xl font-black italic uppercase tracking-tighter text-black">
                         {status.split(':')[1].trim()}
                      </span>
                    </div>
                  )}
               </div>
             </motion.div>
          </AnimatePresence>

          {/* Controls Area */}
          <div className="absolute right-12 bottom-12 w-80 flex flex-col gap-4 z-30">
            <div className="glass p-6 rounded-2xl border-t-2 border-yellow-400/50">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#fde047]">Performance Analysis</span>
                <div className="flex gap-1">
                   {[1,2,3,4,5,6].map(i => (
                     <div key={i} className={`w-2 h-2 rounded-full ${i <= ballsThisOver ? 'bg-yellow-400' : 'bg-white/10'}`} />
                   ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-center">
                 <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                    <div className="text-[9px] text-slate-500 uppercase font-black">Run Rate</div>
                    <div className="text-xl font-black">{(score / (overs + ballsThisOver/6 || 1)).toFixed(2)}</div>
                 </div>
                 <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                    <div className="text-[9px] text-slate-500 uppercase font-black">Confidence</div>
                    <div className="text-xl font-black text-emerald-400">HIGH</div>
                 </div>
              </div>
            </div>

            <div className="glass p-6 rounded-2xl bg-gradient-to-b from-blue-900/40 to-black/40">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                <Target className="w-3 h-3 text-red-500" />
                Bowling Action
              </div>
              <button 
                onClick={handleBowl}
                className="w-full bg-yellow-400 text-black font-black py-5 rounded-xl text-lg italic tracking-tighter hover:bg-white transition-all active:scale-95 flex items-center justify-center gap-2 shadow-[0_0_30px_#fde04733]"
              >
                <Play className="w-5 h-5 fill-current" />
                DELIVER BALL
              </button>
              <div className="mt-3 flex justify-between px-1 text-[8px] font-bold text-slate-500 uppercase tracking-widest">
                 <span>Space to Bowl</span>
                 <span>Enter to Swing</span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Footer Info */}
      <div className="absolute bottom-0 w-full h-12 border-t border-white/5 flex items-center px-12 justify-between z-30 bg-black/60 backdrop-blur-xl">
        <div className="flex gap-8 text-[10px] font-black tracking-[0.3em] text-slate-400 uppercase">
          <span className="hover:text-yellow-400 cursor-pointer transition-colors flex items-center gap-2"><Settings className="w-3 h-3" /> Settings</span>
          <span className="hover:text-yellow-400 cursor-pointer transition-colors flex items-center gap-2"><Trophy className="w-3 h-3" /> Tournament</span>
        </div>
        <div className="flex gap-4 items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <div className="text-[9px] font-black tracking-widest text-slate-500 uppercase">WCC PRO ENGINE • ASIA SERVER</div>
        </div>
      </div>
    </div>
  );
}

