import React, { useState, useEffect } from 'react';
import questionsData from '../cloud_computing_assignments.json';
import { 
  CheckCircle, AlertCircle, RefreshCcw, 
  ChevronRight, Brain, Trophy, ChevronsRight 
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const LOCAL_STORAGE_KEY = 'iot_test_v2_state';

export default function App() {
  const [allQuestions, setAllQuestions] = useState([]);
  const [remainingPool, setRemainingPool] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [status, setStatus] = useState('loading'); // loading, answering, revealed, complete
  const [score, setScore] = useState(0);
  const [totalAttempted, setTotalAttempted] = useState(0);

  // Persistence: Restore on mount
  useEffect(() => {
    const savedState = localStorage.getItem(LOCAL_STORAGE_KEY);
    
    // Cleaning text (same as before)
    const citeRegex = /\s*\[cite:[^\]]*\]/g;
    const cleanText = (text) => text ? text.replace(citeRegex, '').trim() : '';

    const flattened = questionsData.assignments.flatMap(a => 
      a.questions.map(q => {
        const cleanedOptions = q.options.map(opt => `${opt.key}. ${cleanText(opt.text)}`);
        const correctOpt = q.options.find(o => o.key === (q.correctAnswer ? q.correctAnswer[0] : ''));
        const cleanedCorrect = correctOpt ? `${correctOpt.key}. ${cleanText(correctOpt.text)}` : '';

        return {
          ...q,
          question: cleanText(q.question),
          options: cleanedOptions,
          explanation: cleanText(q.explanation),
          correct_answer: cleanedCorrect,
          assignmentId: a.week,
          poolId: `${a.week}-${q.id}`
        };
      })
    );
    setAllQuestions(flattened);

    if (savedState) {
      const state = JSON.parse(savedState);
      setRemainingPool(state.remainingPool);
      setScore(state.score);
      setTotalAttempted(state.totalAttempted);
      
      if (state.remainingPool.length === 0) {
        setStatus('complete');
      } else {
        setCurrentQuestion(state.remainingPool[0]);
        setStatus('answering');
      }
    } else {
      initTest(flattened);
    }
  }, []);

  // Persistence: Save on changes
  useEffect(() => {
    if (status !== 'loading') {
      const stateToSave = {
        remainingPool,
        score,
        totalAttempted
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stateToSave));
    }
  }, [remainingPool, score, totalAttempted, status]);

  const initTest = (pool) => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setRemainingPool(shuffled);
    setScore(0);
    setTotalAttempted(0);
    loadNextQuestion(shuffled);
  };

  const loadNextQuestion = (pool) => {
    if (pool.length === 0) {
      setStatus('complete');
      return;
    }
    setCurrentQuestion(pool[0]);
    setSelectedIdx(null);
    setStatus('answering');
  };

  const normalize = (str) => {
    if (!str) return '';
    const withoutCite = str.split(' [cite:')[0].trim().toLowerCase();
    return withoutCite.replace(/^(\(?[a-z0-9][\.\)]\s*)/i, '').trim();
  };

  const handleOptionSelect = (option, idx) => {
    if (status !== 'answering') return;
    
    setSelectedIdx(idx);
    const isCorrect = normalize(option) === normalize(currentQuestion.correct_answer);
    if (isCorrect) setScore(prev => prev + 1);
    
    setTotalAttempted(prev => prev + 1);
    setStatus('revealed');
  };

  const handleNext = () => {
    const newPool = remainingPool.slice(1);
    setRemainingPool(newPool);
    loadNextQuestion(newPool);
  };

  const handleReset = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    initTest(allQuestions);
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <Brain size={48} className="text-accent-teal" />
          <p className="text-accent-teal font-medium tracking-widest uppercase">Initializing Quiz Engine</p>
        </div>
      </div>
    );
  }

  if (status === 'complete') {
    const percentageNum = totalAttempted > 0 ? (score / totalAttempted) * 100 : 0;
    return (
      <div className="min-h-screen relative flex items-center justify-center p-6 md:p-14">
        {/* Mesh Background Decor */}
        <div className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent-teal/10 blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] rounded-full bg-accent-teal/5 blur-[100px]" />
        </div>

        <div className="max-w-3xl w-full glass-card p-14 md:p-24 space-y-12 animate-fade-in text-center relative border-white/10">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-accent-teal to-transparent shadow-[0_0_20px_rgba(100,255,218,0.5)]" />
          
          <div className="flex justify-center mb-6">
            <div className="p-8 rounded-full bg-accent-teal/10 border border-accent-teal/20 shadow-[0_0_50px_rgba(100,255,218,0.1)]">
              <Trophy size={100} className="text-accent-teal" />
            </div>
          </div>
          
          <div className="space-y-4">
            <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-none">MASTERY <span className="text-accent-teal">ARCHIVED</span></h1>
            <p className="text-slate-dim text-xl tracking-[0.4em] uppercase font-black opacity-60">System Performance Finalized</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
            <div className="p-10 rounded-3xl bg-white/[0.03] border border-white/[0.08] flex flex-col items-center justify-center space-y-3 group hover:border-accent-teal/30 transition-all">
              <p className="text-[10px] uppercase tracking-[0.5em] text-accent-teal font-black opacity-70">Knowledge Rank</p>
              <p className="text-7xl font-black text-white group-hover:scale-105 transition-transform">{percentageNum.toFixed(0)}<span className="text-2xl text-accent-teal">%</span></p>
            </div>
            <div className="p-10 rounded-3xl bg-white/[0.03] border border-white/[0.08] flex flex-col items-center justify-center space-y-3 group hover:border-white/20 transition-all">
              <p className="text-[10px] uppercase tracking-[0.5em] text-slate-dim font-black opacity-70">Data Accuracy</p>
              <p className="text-7xl font-black text-white group-hover:scale-105 transition-transform">{score}<span className="text-2xl text-slate-dim">/{totalAttempted}</span></p>
            </div>
          </div>

          <button 
            onClick={handleReset} 
            className="glass-button glass-button-primary w-full py-8 text-3xl font-black tracking-[0.1em] shadow-[0_20px_50px_rgba(0,0,0,0.5)] group"
          >
            <RefreshCcw size={32} className="group-hover:rotate-180 transition-transform duration-700" />
            INITIATE RE-SYNC
          </button>
        </div>
      </div>
    );
  }

  const progress = allQuestions.length > 0 
    ? ((allQuestions.length - remainingPool.length) / allQuestions.length) * 100 
    : 0;

  return (
    <div className="min-h-screen relative flex flex-col max-w-5xl mx-auto p-6 md:p-14 space-y-12">
      {/* Mesh Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent-teal/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] rounded-full bg-accent-teal/3 blur-[100px]" />
      </div>

      {/* Top Header */}
      <nav className="flex items-center justify-between pb-8 border-b border-white/[0.03]">
        <div className="flex items-center gap-5">
          <div className="p-4 glass-card bg-accent-teal/[0.03] border-accent-teal/20 backdrop-blur-3xl shadow-[0_0_30px_rgba(100,255,218,0.05)]">
            <Brain className="text-accent-teal" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight leading-none mb-1">CLOUD <span className="text-accent-teal">NPTEL</span></h1>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-teal animate-pulse" />
              <p className="text-[9px] text-slate-dim uppercase tracking-[0.4em] font-black">Persistence Matrix v2.0</p>
            </div>
          </div>
        </div>

        <button 
          onClick={handleReset}
          className="glass-button glass-button-ghost py-3 px-6 h-fit bg-transparent hover:bg-white/[0.03]"
        >
          <RefreshCcw size={12} />
          <span className="text-[10px] tracking-widest font-black">RESET RELAY</span>
        </button>
      </nav>

      {/* Progress Matrix */}
      <div className="space-y-4">
        <div className="flex justify-between items-end px-1">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-black tracking-[0.3em] text-accent-teal opacity-70">Syncing Progress</span>
            <div className="text-2xl font-black text-white">{progress.toFixed(0)}% Complete</div>
          </div>
          <span className="text-[10px] font-black text-slate-dim tracking-widest bg-white/5 px-3 py-1 rounded-full">{allQuestions.length - remainingPool.length} // {allQuestions.length}</span>
        </div>
        <div className="progress-bar-container h-1.5 bg-white/[0.03] overflow-hidden rounded-full border border-white/[0.05]">
          <div 
            className="progress-bar-fill h-full bg-accent-teal shadow-[0_0_15px_rgba(100,255,218,0.5)] transition-all duration-700 ease-out" 
            style={{ width: `${progress}%` }} 
          />
        </div>
      </div>

      {/* Main Terminal Card */}
      {currentQuestion && (
        <div className="flex-1 space-y-12 pb-20">
          {/* Question Hub */}
          <div className="glass-card p-12 md:p-20 relative group border-white/10">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-accent-teal/40 to-transparent opacity-50" />
            
            <div className="flex items-center gap-4 mb-10">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-accent-teal bg-accent-teal/10 px-4 py-2 rounded-lg border border-accent-teal/20">
                MODULE {currentQuestion.assignmentId} // Q{currentQuestion.id}
              </span>
              <div className="h-[1px] flex-1 bg-white/[0.05]" />
            </div>

            <h2 className="text-3xl md:text-5xl font-black leading-[1.1] text-white tracking-tight">
              {currentQuestion.question}
            </h2>
          </div>

          {/* Option Grid */}
          <div className="grid grid-cols-1 gap-5">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedIdx === idx;
              const isRevealed = status === 'revealed';
              const isCorrect = normalize(option) === normalize(currentQuestion.correct_answer);
              
              return (
                <button
                  key={idx}
                  disabled={isRevealed}
                  onClick={() => handleOptionSelect(option, idx)}
                  className={cn(
                    "option-card group flex items-center justify-between p-8",
                    isSelected && "option-card-selected",
                    isRevealed && isCorrect && "status-correct",
                    isRevealed && isSelected && !isCorrect && "status-incorrect"
                  )}
                >
                  <div className="flex items-center gap-6 flex-1">
                    <span className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs border transition-all duration-300",
                      isSelected ? "bg-accent-teal text-primary-navy border-accent-teal" : "border-white/10 bg-white/[0.02] text-slate-dim group-hover:border-accent-teal/40 group-hover:text-accent-teal"
                    )}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-xl md:text-2xl font-bold tracking-tight text-slate-light leading-relaxed">
                      {option}
                    </span>
                  </div>
                  
                  <div className="flex items-center shrink-0 ml-4">
                    {isRevealed && isCorrect && <CheckCircle className="text-green-400" size={30} fill="currentColor" fillOpacity="0.1" />}
                    {isRevealed && isSelected && !isCorrect && <AlertCircle className="text-red-400" size={30} fill="currentColor" fillOpacity="0.1" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Rational Section */}
          {status === 'revealed' && (
            <div className="space-y-10 animate-fade-in">
              <div className="glass-card p-10 bg-white/[0.02] border-white/[0.05] relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none">
                  <Brain size={120} />
                </div>
                <p className="text-slate-light text-xl leading-[1.6] relative z-10">
                  <span className="text-accent-teal font-black uppercase tracking-[0.4em] text-[10px] block mb-6">INTELLIGENCE LOG // RATIONALE</span>
                  {currentQuestion.explanation}
                </p>
              </div>

              <button 
                onClick={handleNext}
                className="glass-button glass-button-primary w-full py-8 text-2xl font-black tracking-[0.2em] group"
              >
                PROCEED TO NEXT SEQUENCE
                <ChevronsRight size={32} className="group-hover:translate-x-2 transition-transform" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

