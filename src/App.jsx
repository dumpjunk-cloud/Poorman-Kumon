import React, { useState } from 'react';
import { generateWorksheet } from './data/curriculum.js';
import ProblemScreen from './components/ProblemScreen.jsx';
import { levelUp } from './logic.js';

// Users we can pick from
const USERS = ['Lauren', 'Lana'];
// Default level if no stored data
const DEFAULT_LEVEL = 7;

/**
 * Load or create a user's data object.
 */
function getUserData(name) {
  const raw = localStorage.getItem(`poorman-kumon-${name}`);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      // corrupted data, fall back to defaults
    }
  }
  return { level: DEFAULT_LEVEL, streakPerfectSheets: 0 };
}

/**
 * Generate a worksheet for the current user.
 */
const newSheet = (name) => {
  const problems = generateWorksheet(getUserData(name).level).problems;
  return problems.map((p) => ({ ...p, solved: false, attempts: 0 }));
};

export default function App() {
  const [user, setUser] = useState(USERS[0]);
  // Store one sheet per user so we can refresh without losing the other
  const [sheets, setSheets] = useState(() =>
    Object.fromEntries(USERS.map((name) => [name, newSheet(name)]))
  );

  const refresh = () => setSheets({ ...sheets, [user]: newSheet(user) });

  // State for the problem currently being solved
  const [currentProblem, setCurrentProblem] = useState(null);

  // Open a problem for solving
  const openProblem = (problem) => {
    setCurrentProblem(problem);
  };

  // Handle a correct answer
  const handleCorrect = (problem) => {
    // Update sheet state for this problem
    const updatedSheet = sheets[user].map((p) =>
      p.id === problem.id
        ? { ...p, solved: true, attempts: p.attempts + 1 }
        : p
    );
    setSheets((prev) => ({ ...prev, [user]: updatedSheet }));
    setCurrentProblem(null);

    // If all problems solved, check for level up
    if (updatedSheet.every((p) => p.solved)) {
      const userData = getUserData(user);
      const updatedData = levelUp(userData, updatedSheet);
      localStorage.setItem(`poorman-kumon-${user}`, JSON.stringify(updatedData));
      // Generate a fresh sheet for next round
      setSheets((prev) => ({ ...prev, [user]: newSheet(user) }));
    }
  };

  // Handle a wrong answer – keep the problem screen open
  const handleWrong = () => {
    if (!currentProblem) return;
    // Increment attempts for the problem
    const updatedSheet = sheets[user].map((p) =>
      p.id === currentProblem.id
        ? { ...p, attempts: p.attempts + 1 }
        : p
    );
    setSheets((prev) => ({ ...prev, [user]: updatedSheet }));
    // Do NOT close the problem screen; ProblemScreen will flash red and clear input
  };

  // If a problem is being solved, show the ProblemScreen component.
  if (currentProblem) {
    return (
      <ProblemScreen
        problem={currentProblem}
        problemIndex={sheets[user].findIndex(p => p.id === currentProblem.id)}
        onCorrect={handleCorrect}
        onWrong={handleWrong}
        onBack={() => setCurrentProblem(null)}
      />
    );
  }

  return (
    <main className="screen">
      <header className="header">
        <div className="toggle">
          {USERS.map((name) => (
            <button
              key={name}
              className={name === user ? 'active' : ''}
              onClick={() => setUser(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <button className="refresh" aria-label="New problems" onClick={refresh}>
          ↻
        </button>
      </header>

        {sheets[user].map((problem) => {
          const parts = problem.question
            .replace('×', 'x')
            .replace('÷', '/')
            .split(' ');
          return (
            <div className="row" key={problem.id}>
              {/* Equation part – left side of the grid */}
              <div className="equation">
                {parts.map((part, i) => (
                  <span key={i}>{part}</span>
                ))}
              </div>
              {problem.solved ? (
                <div className="answer-box solved">{problem.answer}</div>
              ) : (
                <button
                  className="answer-box"
                  aria-label={`Answer ${problem.question}`}
                  onClick={() => openProblem(problem)}
                />
              )}
            </div>
          );
        })}
    </main>
  );
}
