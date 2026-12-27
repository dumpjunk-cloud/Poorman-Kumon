import React from 'react';
import { getStatusIcon } from '../logic.js';

/**
 * Mastery progress card displayed on the start screen.
 *
 * Shows a visual progress bar for each skill (operation) with:
 * - Skill name (e.g. "Addition")
 * - 9-segment progress bar (filled/empty)
 * - Status icon (✓ = mastered, ● = in-progress, ○ = not-started)
 * - "All Mastered" banner when all skills are complete
 *
 * @param {{
 *   status: Record<string, 'mastered' | 'in-progress' | 'not-started'>;
 *   segments: boolean[][];
 *   allMastered: boolean;
 * }} props
 */
export default function MasteryCard({ status, segments, allMastered }) {
  if (allMastered) {
    return <div className="mastery-card"><div className="mastery-all-mastered">🎉 All Mastered! 🎉</div></div>;
  }

  // Map operation symbols to readable names
  const skillNames = {
    '+': 'Addition',
    '-': 'Subtraction',
    '*': 'Multiplication',
    '/': 'Division',
  };

  const ops = Object.keys(status);
  if (ops.length === 0) return null;

  return (
    <div className="mastery-card">
      {ops.map((op) => (
        <div key={op}>
          <div className="mastery-header">
            <span className="mastery-skill-name">{skillNames[op] || op}</span>
            <span className="mastery-sets-remaining">
              {9 - (segments[ops.indexOf(op)]?.filter(Boolean).length || 0)} left
            </span>
          </div>
          <div className="mastery-bar-row">
            {(segments[ops.indexOf(op)] || []).map((filled, i) => (
              <div
                key={i}
                className={`mastery-segment ${filled ? 'filled' : ''}`}
              />
            ))}
            <div
              className={`mastery-level-indicator ${status[op]}`}
            >
              {getStatusIcon(status[op])}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}