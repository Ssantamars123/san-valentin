import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { QUIZ_QUESTIONS } from "./questions";

// ---------- Helpers ----------
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
function pct(n01) {
  return Math.round(n01 * 100);
}

// ---------- UI Shell ----------
function ScreenShell({ title, subtitle, children, footer }) {
  return (
    <div className="page">
      <div className="card">
        <div className="header">
          <h1>{title}</h1>
          {subtitle ? <p className="subtitle">{subtitle}</p> : null}
        </div>
        <div className="content">{children}</div>
        {footer ? <div className="footer">{footer}</div> : null}
      </div>
      <FloatingHearts />
    </div>
  );
}

function FloatingHearts() {
  return (
    <div className="hearts" aria-hidden="true">
      {Array.from({ length: 14 }).map((_, i) => (
        <span key={i} className="heart">
          ♥
        </span>
      ))}
    </div>
  );
}

// ---------- Intro ----------
function Intro({ onNext }) {
  return (
    <ScreenShell
      title="Misión: Secreta 💌"
      subtitle="Completa los 3 niveles y consigue 80% para desbloquear la pregunta final."
      footer={
        <button className="btn primary" onClick={onNext}>
          Empezar misión ✨
        </button>
      }
    >
      <div className="stack">
        <div className="pill">Nivel 1: ¿Qué tanto me conoces?</div>
        <div className="pill">Nivel 2: Memory</div>
        <div className="pill">Nivel 3: Atrapa corazones</div>
      </div>

      <div className="note">
        Si no llegas al 80%, puedes reintentar hasta que seas capaz mi cosita
      </div>
    </ScreenShell>
  );
}

// ---------- Nivel 1: Quiz (texto + imagen) ----------
function Quiz({ onNext }) {
  const questions = useMemo(() => QUIZ_QUESTIONS, []);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [correctCount, setCorrectCount] = useState(0);

  const current = questions[idx];

  function pick(i) {
    if (picked !== null) return;
    setPicked(i);

    const ok = i === current.correct;
    const newCorrect = correctCount + (ok ? 1 : 0);
    if (ok) setCorrectCount(newCorrect);

    setTimeout(() => {
      const isLast = idx === questions.length - 1;
      if (isLast) onNext({ correct: newCorrect, total: questions.length });
      else {
        setPicked(null);
        setIdx((x) => x + 1);
      }
    }, 650);
  }

  return (
    <ScreenShell
      title="Nivel 1: ¿Qué tanto me conoces? 😏"
      subtitle={`Pregunta ${idx + 1} / ${questions.length}`}
      footer={<div className="small">Aciertos: {correctCount}</div>}
    >
      <div className="stack gap">
        <div className="question">{current.q}</div>

        <div className="grid">
          {current.options.map((opt, i) => {
            const optObj = typeof opt === "string" ? { text: opt } : opt;

            const isPicked = picked === i;
            const isCorrect = picked !== null && i === current.correct;
            const isWrong = isPicked && !isCorrect;

            return (
              <button
                key={optObj.text}
                className={[
                  "btn option optionCard",
                  picked !== null ? "disabled" : "",
                  isCorrect ? "good" : "",
                  isWrong ? "bad" : "",
                ].join(" ")}
                onClick={() => pick(i)}
                disabled={picked !== null}
              >
                {optObj.img ? <img className="optImg" src={optObj.img} alt="" /> : null}
                <span className="optText">{optObj.text}</span>
              </button>
            );
          })}
        </div>

        <div className="note">A ver si sí me conoces pues</div>
      </div>
    </ScreenShell>
  );
}

// ---------- Nivel 2: Memory (mejorado + fácil + pista) ----------
function Memory({ onNext }) {
  // 6 parejas (12 cartas)
  const symbols = useMemo(() => ["💗", "🌸", "🎀", "🍓", "✨", "🥰"], []);

  const deck = useMemo(() => {
    const pairs = symbols.flatMap((s) => [s, s]);
    return shuffle(pairs.map((sym, i) => ({ id: `${sym}-${i}`, sym, matched: false })));
  }, [symbols]);

  const [cards, setCards] = useState(deck);
  const [open, setOpen] = useState([]);
  const [moves, setMoves] = useState(0);
  const [revealing, setRevealing] = useState(true);
  const [hints, setHints] = useState(1);

  const totalPairs = symbols.length;
  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const allMatched = matchedPairs === totalPairs;

  // Revelación inicial
  useEffect(() => {
    const t = setTimeout(() => setRevealing(false), 1200);
    return () => clearTimeout(t);
  }, []);

  function useHint() {
    if (hints <= 0) return;
    setHints((h) => h - 1);
    setOpen([]);
    setRevealing(true);
    setTimeout(() => setRevealing(false), 900);
  }

  function flip(i) {
    if (revealing) return;
    if (cards[i].matched) return;
    if (open.includes(i)) return;
    if (open.length === 2) return;

    const nextOpen = [...open, i];
    setOpen(nextOpen);

    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextOpen;
      const same = cards[a].sym === cards[b].sym;

      if (same) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, idx) => (idx === a || idx === b ? { ...c, matched: true } : c))
          );
          setOpen([]);
        }, 240);
      } else {
        setTimeout(() => setOpen([]), 520);
      }
    }
  }

  useEffect(() => {
    if (!allMatched) return;
    confetti({ particleCount: 70, spread: 55, origin: { y: 0.65 } });
    setTimeout(() => onNext({ moves, pairs: totalPairs }), 700);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allMatched]);

  return (
    <ScreenShell
      title="Nivel 2: Memory 🧠"
      subtitle="Encuentra todas las parejas"
      footer={
        <div className="levelFooter">
          <div className="small">Movimientos: {moves}</div>
          <div className="small">
            Parejas: {matchedPairs}/{totalPairs}
          </div>
        </div>
      }
    >
      <div className="levelTop">
        <div className="pillMini">
          Progreso: <strong>{Math.round((matchedPairs / totalPairs) * 100)}%</strong>
        </div>

        <button className="btn option hintBtn" onClick={useHint} disabled={hints <= 0}>
          Pista ({hints})
        </button>
      </div>

      <div className="note">Tip: al inicio se revelan todas 1 segundo 😉</div>

      <div className="memory memoryBig">
        {cards.map((c, i) => {
          const isOpen = open.includes(i);
          const show = revealing || isOpen || c.matched;

          return (
            <button
              key={c.id}
              className={["memCard", show ? "shown" : "", c.matched ? "matched" : ""].join(" ")}
              onClick={() => flip(i)}
            >
              <span className="memInner">{show ? c.sym : "?"}</span>
            </button>
          );
        })}
      </div>
    </ScreenShell>
  );
}

// ---------- Nivel 3: Atrapa corazones (mejorado + fácil) ----------
function CatchHearts({ onNext }) {
  const DURATION = 18;
  const TARGET = 12;

  const [time, setTime] = useState(DURATION);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => setTime((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (time <= 0) onNext({ hearts: score });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time]);

  useEffect(() => {
    const spawn = setInterval(() => {
      setHearts((prev) => {
        const id = crypto.randomUUID();
        const x = Math.random() * 86 + 7;
        const y = Math.random() * 56 + 22;

        const isBonus = Math.random() < 0.18;
        const size = isBonus ? Math.random() * 16 + 44 : Math.random() * 14 + 34;
        const life = Date.now() + (isBonus ? 2200 : 1900);

        return [...prev, { id, x, y, size, life, isBonus }].slice(-14);
      });
    }, 520);

    const cleaner = setInterval(() => {
      const now = Date.now();
      setHearts((prev) => prev.filter((h) => h.life > now));
    }, 250);

    return () => {
      clearInterval(spawn);
      clearInterval(cleaner);
    };
  }, []);

  function hit(h) {
    setHearts((prev) => prev.filter((x) => x.id !== h.id));
    setScore((s) => s + (h.isBonus ? 3 : 1));
    if (h.isBonus) confetti({ particleCount: 24, spread: 55, origin: { y: 0.7 } });
  }

  const prog = clamp(score / TARGET, 0, 1);

  return (
    <ScreenShell
      title="Nivel 3: Atrapa corazones 💞"
      subtitle={`Tiempo: ${clamp(time, 0, DURATION)}s`}
      footer={
        <div className="levelFooter">
          <div className="small">Puntos: {score}</div>
          <div className="small">Objetivo: {TARGET}</div>
        </div>
      }
    >
      <div className="progressWrap">
        <div className="progressLabel">
          Progreso: <strong>{pct(prog)}%</strong>
        </div>

        <div className="bar">
          <div className="barFill" style={{ width: `${pct(prog)}%` }} />
        </div>

        <div className="note">
          Los corazones grandes valen <strong>+3</strong> 💖
        </div>
      </div>

      <div className="arena arenaCute">
        <AnimatePresence>
          {hearts.map((h) => (
            <motion.button
              key={h.id}
              className={["tapHeart", h.isBonus ? "bonus" : ""].join(" ")}
              style={{ left: `${h.x}%`, top: `${h.y}%`, fontSize: `${h.size}px` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              onClick={() => hit(h)}
              aria-label="Corazón"
            >
              {h.isBonus ? "💖" : "💗"}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      <div className="note">Tip: apunta a los grandes 😉</div>
    </ScreenShell>
  );
}

// ---------- Resultados + Gate (>= 80% desbloquea) ----------
function ResultsGate({ stats, onPass, onRetry }) {
  const quizPct = stats.quizTotal > 0 ? stats.quizCorrect / stats.quizTotal : 0;

  // Memory: ideal moves = totalPairs. Penaliza 10% por movimiento extra.
  const extraMoves = Math.max(0, stats.memoryMoves - stats.memoryPairs);
  const memoryPct = clamp(1 - extraMoves * 0.1, 0, 1);

  // Hearts: debe coincidir con TARGET del juego
  const HEART_TARGET = 12;
  const heartsPct = clamp(stats.hearts / HEART_TARGET, 0, 1);

  const overall = (quizPct + memoryPct + heartsPct) / 3;
  const pass = overall >= 0.8;

  useEffect(() => {
    if (pass) {
      const t = setTimeout(() => onPass(), 900);
      return () => clearTimeout(t);
    }
  }, [pass, onPass]);

  return (
    <ScreenShell
      title="Resultados 🧾"
      subtitle={pass ? "Desbloqueando pregunta final… ✨" : "Necesitas 80% para desbloquear"}
      footer={
        pass ? (
          <div className="small">¡Bien! ✅</div>
        ) : (
          <button className="btn primary" onClick={onRetry}>
            Reintentar misión ↺
          </button>
        )
      }
    >
      <div className="stack gap">
        <div className="scoreRow">
          <div>Quiz</div>
          <div className="bar">
            <div className="barFill" style={{ width: `${pct(quizPct)}%` }} />
          </div>
          <div className="small">{pct(quizPct)}%</div>
        </div>

        <div className="scoreRow">
          <div>Memory</div>
          <div className="bar">
            <div className="barFill" style={{ width: `${pct(memoryPct)}%` }} />
          </div>
          <div className="small">{pct(memoryPct)}%</div>
        </div>

        <div className="scoreRow">
          <div>Corazones</div>
          <div className="bar">
            <div className="barFill" style={{ width: `${pct(heartsPct)}%` }} />
          </div>
          <div className="small">{pct(heartsPct)}%</div>
        </div>

        <div className="resultBox">
          <div className="big">Total: {pct(overall)}%</div>
          <div className="note">
            {pass
              ? "Te la ganaste mi cosita 🥰"
              : "Casi. Vuelve a intentarlo y desbloqueas la pregunta final."}
          </div>
        </div>
      </div>
    </ScreenShell>
  );
}

// ---------- Final ----------
function Final({ onRestart }) {
  const [answer, setAnswer] = useState(null);

  // Troll stats
  const [noClicks, setNoClicks] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });

  const areaRef = useRef(null);
  const noBtnRef = useRef(null);

  const MAX_NO = 6;

  const noScale = clamp(1 - noClicks * 0.16, 0, 1);
  const yesScale = clamp(1 + noClicks * 0.10, 1, 1.8);
  const noGone = noClicks >= MAX_NO;

  // Textos del botón NO (van cambiando)
  const NO_TEXTS = [
    "No",
    "¿Seguro? 😏",
    "Nop 🙅‍♀️",
    "Ajá… no 😅",
    "Último chance 😳",
    "Noooo 🙈",
  ];
  const noLabel = NO_TEXTS[Math.min(noClicks, NO_TEXTS.length - 1)];

  const [bounds, setBounds] = useState(null);

  function boom() {
    confetti({ particleCount: 140, spread: 80, origin: { y: 0.65 } });
    setTimeout(() => confetti({ particleCount: 90, spread: 110, origin: { y: 0.4 } }), 250);
  }

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function measureBounds() {
    const area = areaRef.current;
    const btn = noBtnRef.current;
    if (!area || !btn) return;

    const pad = 10;
    const areaRect = area.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();

    // posición base del botón dentro del área (cuando x=0,y=0)
    const baseLeft = btnRect.left - areaRect.left;
    const baseTop = btnRect.top - areaRect.top;

    const minX = -(baseLeft - pad);
    const maxX = areaRect.width - pad - btnRect.width - baseLeft;

    const minY = -(baseTop - pad);
    const maxY = areaRect.height - pad - btnRect.height - baseTop;

    setBounds({ minX, maxX, minY, maxY });
  }

  useLayoutEffect(() => {
    measureBounds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noClicks]);

  useEffect(() => {
    const onResize = () => measureBounds();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function moveNo() {
    if (answer !== null) return;
    if (!bounds) {
      measureBounds();
      return;
    }

    let x = 0;
    let y = 0;

    // evita quedarse en el centro (donde suele estar el "Sí")
    for (let k = 0; k < 10; k++) {
      x = rand(bounds.minX, bounds.maxX);
      y = rand(bounds.minY, bounds.maxY);
      const tooCenter = Math.abs(x) < 60 && Math.abs(y) < 28;
      if (!tooCenter) break;
    }

    setNoPos({ x, y });
  }

  function tryNo() {
    if (answer !== null) return;

    setNoClicks((c) => Math.min(c + 1, MAX_NO));
    moveNo();

    confetti({ particleCount: 18, spread: 40, origin: { y: 0.7 } });
  }

  return (
    <ScreenShell
      title="Misión desbloqueada ✅"
      subtitle="Ok… ahora sí:"
      footer={
        <button className="btn ghost" onClick={onRestart}>
          Repetir misión ↺
        </button>
      }
    >
      <div className="finalQ">
        <div className="big">¿Quieres ser mi San Valentín? 💘</div>

        <div
          ref={areaRef}
          className="row gap"
          style={{
            position: "relative",
            width: "min(520px, 100%)",
            margin: "0 auto",
            minHeight: 140,
            padding: 10,
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* SÍ crece */}
          <motion.button
            className="btn primary"
            onClick={() => {
              setAnswer("yes");
              boom();
            }}
            disabled={answer !== null}
            animate={{ scale: answer ? 1 : yesScale }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
            style={{ transformOrigin: "center" }}
          >
            Sí 💗
          </motion.button>

          {/* NO se mueve + se encoge hasta desaparecer */}
          <AnimatePresence>
            {!noGone && (
              <motion.button
                ref={noBtnRef}
                key="noBtn"
                className="btn option"
                onMouseEnter={moveNo}
                onPointerEnter={moveNo}
                onFocus={moveNo}
                onClick={tryNo}
                disabled={answer !== null}
                animate={{
                  x: answer ? 0 : noPos.x,
                  y: answer ? 0 : noPos.y,
                  scale: answer ? 1 : noScale,
                  opacity: answer ? 1 : Math.max(0.12, noScale),
                }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 18 }}
                style={{ transformOrigin: "center" }}
              >
                {noLabel}
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Mensaje final cuando NO desaparece */}
        <AnimatePresence>
          {answer === null && noGone && (
            <motion.div
              key="only-yes"
              className="result softBox"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{ textAlign: "center" }}
            >
              <div className="big">Ok ok ya </div>
              <div className="note">Solo queda decir que sí 💗</div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {answer === "yes" && (
            <motion.div
              key="yes"
              className="result goodBox"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <div className="big">Yessss 🥰</div>
              <div className="note">Te ganaste: plan bonito + comida rica + besitos ricossssss.</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ScreenShell>
  );
}


// ---------- App ----------
export default function App() {
  // 0 intro, 1 quiz, 2 memory, 3 hearts, 4 results gate, 5 final
  const [step, setStep] = useState(0);

  const [stats, setStats] = useState({
    quizCorrect: 0,
    quizTotal: 0,
    memoryMoves: 0,
    memoryPairs: 0,
    hearts: 0,
  });

  const restart = () => {
    setStats({ quizCorrect: 0, quizTotal: 0, memoryMoves: 0, memoryPairs: 0, hearts: 0 });
    setStep(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="intro" {...fade}>
            <Intro onNext={() => setStep(1)} />
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="quiz" {...fade}>
            <Quiz
              onNext={({ correct, total }) => {
                setStats((s) => ({ ...s, quizCorrect: correct, quizTotal: total }));
                setStep(2);
              }}
            />
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="memory" {...fade}>
            <Memory
              onNext={({ moves, pairs }) => {
                setStats((s) => ({ ...s, memoryMoves: moves, memoryPairs: pairs }));
                setStep(3);
              }}
            />
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="catch" {...fade}>
            <CatchHearts
              onNext={({ hearts }) => {
                setStats((s) => ({ ...s, hearts }));
                setStep(4);
              }}
            />
          </motion.div>
        )}

        {step === 4 && (
          <motion.div key="results" {...fade}>
            <ResultsGate stats={stats} onPass={() => setStep(5)} onRetry={restart} />
          </motion.div>
        )}

        {step === 5 && (
          <motion.div key="final" {...fade}>
            <Final onRestart={restart} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.22 },
};
