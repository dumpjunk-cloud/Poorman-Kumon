import React, { useState } from "react";

const OPERATIONS = ["+", "-", "*", "/"];

function getFactKey(fact, op) {
  return op + ":" + fact;
}

function getTableFactsForOp(op, tableNumber) {
  const facts = [];
  if (op === "+" || op === "*") {
    const max = op === "+" ? 9 : 12;
    for (let b = tableNumber; b <= max; b++) {
      facts.push(normalizePair(tableNumber, b));
    }
  } else if (op === "-") {
    for (let a = tableNumber; a <= 9; a++) {
      facts.push(a + "," + tableNumber);
    }
  } else if (op === "/") {
    for (let quotient = 2; quotient <= 12; quotient++) {
      facts.push(tableNumber * quotient + "," + tableNumber);
    }
  }
  return facts;
}

function normalizePair(a, b) {
  const [x, y] = a <= b ? [a, b] : [b, a];
  return x + "," + y;
}

function getOperationLabel(op) {
  switch (op) {
    case "+": return "Addition";
    case "-": return "Subtraction";
    case "*": return "Multiplication";
    case "/": return "Division";
    default: return op;
  }
}

function FactGrid({ op, mastery }) {
  const [hoveredFact, setHoveredFact] = useState(null);

  const tables = [];
  const max = (op === "*" || op === "/") ? 12 : 9;
  for (let t = 2; t <= max; t++) tables.push(t);

  const facts = [];
  for (const table of tables) {
    const tableKey = op + ":" + table;
    const mastered = mastery[tableKey] || [];
    const factsForTable = getTableFactsForOp(op, table);
    for (const fact of factsForTable) {
      facts.push({ key: getFactKey(fact, op), isMastered: mastered.includes(fact) });
    }
  }

  return (
    <div>
      <p style={{ fontSize: 14, color: "#666", margin: "8px 0" }}>
        {facts.filter(f => f.isMastered).length} / {facts.length} facts mastered
      </p>
      <div className="mastery-fact-grid">
        {facts.map(({ key, isMastered }) => (
          <div
            key={key}
            className={`mastery-fact ${isMastered ? "fact-mastered" : ""}`}
            onClick={() => setHoveredFact(hoveredFact === key ? null : key)}
            onMouseEnter={() => setHoveredFact(key)}
            onMouseLeave={() => setHoveredFact(null)}
          >
            {isMastered ? (
              <span style={{ fontSize: 18 }}>✓</span>
            ) : (
              <span style={{ fontSize: 12 }}>●</span>
            )}
            {hoveredFact === key && (
              <div className="mastery-tooltip">
                {key}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProgressScreen({ userData }) {
  const [activeTab, setActiveTab] = useState(OPERATIONS[0]);
  const mastery = userData?.mastery || {};

  return (
    <div className="mastery-card">
      <h3 className="mastery-header">Mastery Dashboard</h3>

      <div className="mastery-tabs">
        {OPERATIONS.map((op) => (
          <button
            key={op}
            className={`mastery-tab ${activeTab === op ? "mastery-tab-active" : ""}`}
            onClick={() => setActiveTab(op)}
          >
            {getOperationLabel(op)}
          </button>
        ))}
      </div>

      <div className="mastery-tab-content">
        {OPERATIONS.map((op) => (
          activeTab === op && <FactGrid key={op} op={op} mastery={mastery} />
        ))}
      </div>

      <div className="mastery-facts-list">
        <h4 style={{ margin: "0 0 8px 0" }}>Facts to Practice</h4>
        {(() => {
          const allUnmastered = [];
          for (const op of OPERATIONS) {
            for (let t = 2; t <= (op === "*" || op === "/" ? 12 : 9); t++) {
              const tableKey = op + ":" + t;
              const mastered = mastery[tableKey] || [];
              const facts = getTableFactsForOp(op, t);
              for (const fact of facts) {
                if (!mastered.includes(fact)) {
                  allUnmastered.push(getFactKey(fact, op));
                }
              }
            }
          }
          if (allUnmastered.length === 0) return <p>No facts to practice — all mastered!</p>;
          return (
            <ul>
              {allUnmastered.map((f) => (
                <li key={f} style={{ marginBottom: 4 }}>{f}</li>
              ))}
            </ul>
          );
        })()}
      </div>
    </div>
  );
}