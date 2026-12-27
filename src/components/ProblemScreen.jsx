import React, { useState, useEffect, useRef } from 'react';
import ScratchPad from './ScratchPad.jsx';

const MESSAGES = [
  'Great job!',
  'Awesome!',
  'You did it!',
  'Super star!',
  'Way to go!',
];

function randomMessage() {
  return MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
}

// Filled paths from the user's SVG files (30×30 viewBox)
const PENCIL_PATH = 'M9.48,22.97l-2.65.99c-.22.08-.43.04-.63-.15s-.25-.4-.15-.66l.98-2.63,11.58-11.6,2.45,2.45-11.58,11.6ZM22.25,10.18l-2.45-2.45,1.27-1.27c.3-.3.63-.46.98-.47s.67.12.96.42l.56.57c.29.29.43.61.42.95s-.17.67-.47.97l-1.28,1.27Z';
const ERASER_PATH = 'M7.1,19.28c-.71-.71-1.08-1.46-1.1-2.25s.32-1.52,1.01-2.21l.98-.98,8.17,8.17-.98.98c-.68.68-1.42,1.02-2.2,1s-1.54-.38-2.25-1.1l-3.63-3.63ZM9.24,12.59l5.83-5.83c.51-.51,1.06-.77,1.64-.76s1.13.27,1.65.79l4.85,4.85c.52.52.79,1.08.79,1.65s-.25,1.13-.76,1.64l-5.83,5.83-8.17-8.17Z';

/**
 * ProblemScreen displays a single problem and an answer box that opens the
 * native number pad.
 *
 * Props:
 * - problem: { id, question, answer }
 * - onCorrect(problem): called when the user enters the correct answer
 * - onWrong(): called when an incorrect answer is entered
 * - onBack(): close the screen and return to the list
 * - problemIndex: number (0-based) for "Problem N" heading
 */
export default function ProblemScreen({ problem, onCorrect, onWrong, onBack, problemIndex }) {
  const [input, setInput] = useState('');
  const answerStr = problem.answer.toString();
  const inputRef = useRef(null);
  const scratchRef = useRef(null);
  const [isWrong, setIsWrong] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [tool, setTool] = useState('pen');

  // Focus the input automatically when the screen opens
  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, []);

  const handleChange = (e) => {
    const value = e.target.value;
    // Ignore input while the wrong-answer flash is active
    if (isWrong) return;
    // Ignore input while the success message is showing
    if (successMsg) return;
    // Allow only numeric input
    if (!/^[0-9]*$/.test(value)) return;
    setInput(value);
    if (value === answerStr) {
      setSuccessMsg(randomMessage());
      // Delay calling onCorrect so the user can see the success message
      setTimeout(() => {
        setSuccessMsg(null);
        setInput('');
        onCorrect(problem);
      }, 1200);
    } else if (value.length >= answerStr.length && value !== answerStr) {
      setIsWrong(true);
      onWrong();
      // flash red for a short period, then clear the input
      setTimeout(() => {
        setIsWrong(false);
        setInput('');
      }, 300);
    }
  };

  return (
    <div className="problem-screen">
      {/* Heading with problem number and close button */}
      <header className="problem-header">
        <span className="problem-title">Problem {problemIndex + 1}</span>
        <button
          className="close-btn"
          onClick={onBack}
          aria-label="Close"
          disabled={!!successMsg}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </header>

      {/* Equation + answer input */}
      <div className="row">
        <div className="equation">
          {problem.question.replace('×', 'x').replace('÷', '/').split(' ').map((part, i) => (
            <span key={i}>{part}</span>
          ))}
        </div>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          ref={inputRef}
          value={successMsg ? '' : input}
          onChange={handleChange}
          className={`answer-input${isWrong ? ' wrong' : ''}`}
        />
      </div>

      {/* Success message */}
      {successMsg && (
        <div className="success-message">{successMsg}</div>
      )}

      {/* Inline scratch pad section */}
      <section className="inline-scratch">
        <span className="inline-scratch-label">Scratch Pad</span>
        <div className="toggle" role="group" aria-label="Drawing tool">
          <button
            className={`tool-btn ${tool === 'pen' ? 'active' : ''}`}
            onClick={() => setTool('pen')}
            aria-label="Pen tool"
          >
            <svg width="28" height="28" viewBox="6 6 18 18" fill="currentColor">
              <path d={PENCIL_PATH} />
            </svg>
          </button>
          <button
            className={`tool-btn ${tool === 'eraser' ? 'active' : ''}`}
            onClick={() => setTool('eraser')}
            aria-label="Eraser tool"
          >
            <svg width="28" height="28" viewBox="6 6 18 18" fill="currentColor">
              <path d={ERASER_PATH} />
            </svg>
          </button>
        </div>
        <button
          className="clear-btn clear-btn-inline"
          onClick={() => scratchRef.current?.clear()}
          aria-label="Clear canvas"
        >
          Clear
        </button>
      </section>

      {/* Inline scratch pad canvas */}
      <ScratchPad ref={scratchRef} tool={tool} />
    </div>
  );
}
