import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, RefreshCw, Award, Clock, HelpCircle, ArrowRight } from 'lucide-react';
import { User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

// 7 banks of questions that rotate daily based on UTC day-of-year seed
const QUESTION_BANKS: Record<number, Question[]> = {
  0: [
    {
      id: 1,
      question: "Which HTTP header protects against Clickjacking attacks by restricting framing?",
      options: ["X-Content-Type-Options", "X-Frame-Options / CSP frame-ancestors", "Strict-Transport-Security", "Referrer-Policy"],
      correctIndex: 1,
      explanation: "X-Frame-Options or CSP frame-ancestors explicitly instructs browsers whether the site can be embedded in an iframe."
    },
    {
      id: 2,
      question: "What does CWE-89 represent in the OWASP Top 10?",
      options: ["Cross-Site Scripting (XSS)", "SQL Injection (SQLi)", "Path Traversal (LFI)", "Remote Code Execution (RCE)"],
      correctIndex: 1,
      explanation: "CWE-89 represents Improper Neutralization of Special Elements used in an SQL Command (SQL Injection)."
    }
  ],
  1: [
    {
      id: 1,
      question: "What is the primary purpose of the HTTP Strict-Transport-Security (HSTS) header?",
      options: ["Prevent caching of sensitive API routes", "Force browsers to communicate strictly over encrypted HTTPS", "Block cross-origin requests", "Suppress server technology banners"],
      correctIndex: 1,
      explanation: "HSTS instructs the browser to remember to only connect over HTTPS, preventing SSL stripping MITM attacks."
    },
    {
      id: 2,
      question: "Which Nikto scanner check identifies insecure HTTP methods allowing Cross-Site Tracing (XST)?",
      options: ["TRACE and TRACK", "PUT and DELETE", "OPTIONS and HEAD", "CONNECT and PATCH"],
      correctIndex: 0,
      explanation: "HTTP TRACE and TRACK methods echo back request headers, enabling XST attacks and credential sniffing."
    }
  ],
  2: [
    {
      id: 1,
      question: "What does XML-RPC multicall abuse in WordPress lead to?",
      options: ["Cross-Site Scripting", "Volumetric DDoS amplification & brute-force reflection", "SQL database corruption", "Local File Inclusion"],
      correctIndex: 1,
      explanation: "XML-RPC system.multicall allows attackers to send hundreds of login attempts in a single HTTP request."
    },
    {
      id: 2,
      question: "Which encoding is commonly identified in base64 intelligence cipher challenges?",
      options: ["Hexadecimal", "Base64 (RFC 4648)", "ROT13 substitution", "SHA-256 hashing"],
      correctIndex: 1,
      explanation: "Base64 encodes binary or text data into ASCII characters using A-Z, a-z, 0-9, +, and /."
    }
  ],
  3: [
    {
      id: 1,
      question: "What is the security risk of leaving directory indexing enabled on web servers?",
      options: ["Faster static asset loading", "Unintended disclosure of configuration files, backups, and source code", "Slows down HTTP throughput", "Enables HTTPS encryption"],
      correctIndex: 1,
      explanation: "Directory listings allow attackers to discover hidden files, archives, and configuration backups instantly."
    },
    {
      id: 2,
      question: "Which security standard defines requirements for vulnerability disclosure handling?",
      options: ["RFC 9116 (security.txt)", "RFC 2616 (HTTP/1.1)", "RFC 6797 (HSTS)", "RFC 7231 (Semantics)"],
      correctIndex: 1,
      explanation: "RFC 9116 specifies the standard format and location (.well-known/security.txt) for vulnerability disclosure contacts."
    }
  ],
  4: [
    {
      id: 1,
      question: "What is the primary function of a Web Application Firewall (WAF)?",
      options: ["Route packets at Layer 3", "Inspect Layer 7 HTTP/HTTPS traffic to filter malicious payloads", "Compile source code securely", "Manage DNS records"],
      correctIndex: 1,
      explanation: "A WAF inspects application-layer HTTP traffic to block SQLi, XSS, RCE, and automated vulnerability scanners."
    },
    {
      id: 2,
      question: "What does CWE-552 represent?",
      options: ["Files or Directories Accessible to External Users", "Broken Authentication", "Insecure Deserialization", "XML External Entities"],
      correctIndex: 0,
      explanation: "CWE-552 represents sensitive files or configuration documents being accessible to external unauthorized users."
    }
  ],
  5: [
    {
      id: 1,
      question: "How does an SQL tautology like 'OR '1'='1 bypass authentication?",
      options: ["It encrypts the password", "It forces the SQL WHERE clause to always evaluate to true", "It drops the user table", "It changes the database port"],
      correctIndex: 1,
      explanation: "A tautology makes the query condition always true, allowing authentication without valid credentials."
    },
    {
      id: 2,
      question: "What is the recommended remediation for Cross-Site Scripting (XSS)?",
      options: ["Disabling JavaScript entirely", "Context-aware output encoding and strict Content Security Policy (CSP)", "Using HTTP GET instead of POST", "Increasing server RAM"],
      correctIndex: 1,
      explanation: "Context-aware output encoding and a strong CSP prevent injected scripts from executing in the browser."
    }
  ],
  6: [
    {
      id: 1,
      question: "What does a Ray ID represent in Cloudflare / WAF request logs?",
      options: ["The user's credit card number", "A unique cryptographic identifier for tracing a specific HTTP request", "The server IP address", "The database version"],
      correctIndex: 1,
      explanation: "A Ray ID uniquely identifies every edge HTTP request for debugging, audit logging, and incident response."
    },
    {
      id: 2,
      question: "Why should server software banners (like X-Powered-By: Express) be suppressed?",
      options: ["To speed up network ping", "To prevent version fingerprinting and targeted exploit selection", "To reduce SSL handshake time", "To enable DNSsec"],
      correctIndex: 1,
      explanation: "Suppressing software banners prevents attackers from knowing the exact framework and version to target."
    }
  ]
};

export function DailyQuizView({ user }: { user: User | null }) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [streak, setStreak] = useState(3);

  // Determine day of year seed to rotate questions every 24 hours
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = (now.getTime() - start.getTime()) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  const bankIndex = dayOfYear % Object.keys(QUESTION_BANKS).length;
  const currentQuestions = QUESTION_BANKS[bankIndex] || QUESTION_BANKS[0];

  // Calculate countdown to next 24-hour rotation
  useEffect(() => {
    const updateCountdown = () => {
      const tomorrow = new Date();
      tomorrow.setUTCHours(24, 0, 0, 0);
      const diffMs = tomorrow.getTime() - Date.now();
      const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
      setTimeRemaining(`${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`);
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    if (submitted) return;
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmitQuiz = async () => {
    let correctCount = 0;
    currentQuestions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    });
    setScore(correctCount);
    setSubmitted(true);

    if (user && correctCount > 0) {
      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        const currentXp = userSnap.exists() ? (userSnap.data().xp || 0) : 1350;
        await setDoc(userRef, {
          xp: currentXp + (correctCount * 75)
        }, { merge: true });
      } catch (err) {
        console.error('Error crediting quiz XP:', err);
      }
    }
  };

  const handleRestartQuiz = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setScore(0);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500 font-mono">
      {/* Header Banner */}
      <div className="panel p-6 border border-cyan-500/40 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-xs font-bold border border-cyan-500/40 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
              DAILY ROTATING SECURITY QUIZ
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/40">
              +{currentQuestions.length * 75} XP REWARD
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white">Security Intelligence Assessment</h2>
          <p className="text-xs text-slate-400 font-sans">
            Questions rotate automatically every 24 hours to test and sharpen your defensive operations knowledge.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-950/80 px-4 py-3 rounded-xl border border-white/10 shrink-0">
          <div className="text-right">
            <div className="text-[10px] text-slate-400 uppercase">Next Question Refresh</div>
            <div className="text-sm font-bold text-cyan-400">{timeRemaining}</div>
          </div>
          <Clock className="w-5 h-5 text-cyan-400 animate-pulse" />
        </div>
      </div>

      {/* Quiz Form */}
      <div className="space-y-4">
        {currentQuestions.map((q, qIdx) => {
          const isAnswered = selectedAnswers[q.id] !== undefined;
          const isCorrect = submitted && selectedAnswers[q.id] === q.correctIndex;
          const isWrong = submitted && selectedAnswers[q.id] !== q.correctIndex;

          return (
            <div key={q.id} className="panel p-5 space-y-4 border border-white/10 relative">
              <div className="flex items-start justify-between gap-3">
                <div className="text-xs font-bold text-cyan-400">
                  QUESTION {qIdx + 1} OF {currentQuestions.length}
                </div>
                {submitted && (
                  <span className={`text-xs px-2.5 py-0.5 rounded font-bold ${
                    selectedAnswers[q.id] === q.correctIndex ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' : 'bg-rose-950 text-rose-400 border border-rose-500/40'
                  }`}>
                    {selectedAnswers[q.id] === q.correctIndex ? 'CORRECT' : 'INCORRECT'}
                  </span>
                )}
              </div>

              <h3 className="text-sm md:text-base font-bold text-white font-sans">{q.question}</h3>

              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selectedAnswers[q.id] === optIdx;
                  const isOptCorrect = submitted && optIdx === q.correctIndex;
                  const isOptWrong = submitted && isSelected && !isOptCorrect;

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      disabled={submitted}
                      className={`w-full text-left p-3.5 rounded-lg border text-xs font-mono transition-all flex items-center justify-between ${
                        isOptCorrect
                          ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                          : isOptWrong
                          ? 'bg-rose-950/60 border-rose-500 text-rose-200'
                          : isSelected
                          ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_10px_rgba(0,243,255,0.2)]'
                          : 'bg-slate-950/60 border-white/10 text-slate-300 hover:bg-slate-950 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold ${
                          isSelected ? 'border-cyan-400 text-cyan-400 bg-cyan-500/10' : 'border-slate-700 text-slate-500'
                        }`}>
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </div>
                      {isOptCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-500/30 text-xs text-cyan-300 space-y-1">
                  <span className="font-bold block uppercase text-[10px] text-cyan-400">Security Explanation:</span>
                  <p className="text-slate-300 font-sans">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}

        {/* Submit / Restart Actions */}
        <div className="flex items-center justify-between pt-4">
          {!submitted ? (
            <button
              onClick={handleSubmitQuiz}
              disabled={Object.keys(selectedAnswers).length < currentQuestions.length}
              className="px-6 py-3 rounded-xl bg-[var(--color-neon-cyan)] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(0,243,255,0.3)] disabled:opacity-55 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <span>Submit Assessment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center justify-between w-full flex-wrap gap-4">
              <div className="p-3 rounded-xl bg-slate-900 border border-white/10 flex items-center gap-3">
                <Award className="w-6 h-6 text-cyan-400" />
                <div>
                  <div className="text-xs text-slate-400">Assessment Result</div>
                  <div className="text-sm font-bold text-white">Score: {score} / {currentQuestions.length} ({score * 75} XP Earned)</div>
                </div>
              </div>

              <button
                onClick={handleRestartQuiz}
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-2 border border-white/20"
              >
                <RefreshCw className="w-4 h-4" /> Retake / Restart Quiz
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
