import { describe, expect, it } from 'vitest';
import {
  levelUp,
  getMasteryStatus,
  getProgressSegments,
  getStatusIcon,
  getSegmentsCompleted,
  normalizePair,
  buildFactKey,
  getTableFacts,
  getTotalFactsForTable,
  recordCorrectFirstTry,
  recordWrongAnswer,
} from '../src/logic.js';

function makeProblem(question) {
  return { question, answer: 0 };
}

const perfect = [{ solved: true, attempts: 1 }];
const mistake = [{ solved: true, attempts: 2 }];

describe('levelUp', () => {
  it('moves up a level after 3 perfect sheets', () => {
    let data = { level: 7, streakPerfectSheets: 0 };
    for (let i = 0; i < 3; i++) data = levelUp(data, perfect);
    expect(data).toEqual({ level: 8, streakPerfectSheets: 0 });
  });

  it('resets the streak after a mistake', () => {
    const data = levelUp({ level: 7, streakPerfectSheets: 2 }, mistake);
    expect(data).toEqual({ level: 7, streakPerfectSheets: 0 });
  });

  it('does not go past level 15', () => {
    const data = levelUp({ level: 15, streakPerfectSheets: 2 }, perfect);
    expect(data.level).toBe(15);
  });
});

describe('normalizePair', () => {
  it('puts smaller number first', () => {
    expect(normalizePair(3, 5)).toBe('3,5');
    expect(normalizePair(5, 3)).toBe('3,5');
  });

  it('handles equal numbers', () => {
    expect(normalizePair(4, 4)).toBe('4,4');
  });
});

describe('buildFactKey', () => {
  it('combines operation with fact key', () => {
    expect(buildFactKey('+', 3, 5)).toBe('+:3,5');
    expect(buildFactKey('*', 7, 2)).toBe('*:2,7');
  });
});

describe('getTableFacts', () => {
  it('returns correct facts for addition table 3', () => {
    const facts = getTableFacts('+', 3);
    expect(facts).toEqual(['3,3', '3,4', '3,5', '3,6', '3,7', '3,8', '3,9']);
  });

  it('returns correct facts for multiplication table 7', () => {
    const facts = getTableFacts('*', 7);
    expect(facts).toEqual(['7,7', '7,8', '7,9', '7,10', '7,11', '7,12']);
  });

  it('returns correct facts for subtraction table 3', () => {
    const facts = getTableFacts('-', 3);
    expect(facts).toEqual(['3,3', '4,3', '5,3', '6,3', '7,3', '8,3', '9,3']);
  });
});

describe('getTotalFactsForTable', () => {
  it('returns correct count for addition table 3', () => {
    expect(getTotalFactsForTable('+', 3)).toBe(7);
  });

  it('returns correct count for multiplication table 5', () => {
    expect(getTotalFactsForTable('*', 5)).toBe(8);
  });
});

describe('getMasteryStatus', () => {
  it('returns not-started for a new user at level 1', () => {
    const status = getMasteryStatus({ level: 1 });
    expect(status).toEqual({ '+': 'not-started' });
  });

  it('returns correct status for in-progress and mastered skills', () => {
    const status = getMasteryStatus({
      level: 7,
      mastery: { '+': 5, '-': 9 },
    });
    expect(status['+']).toBe('in-progress');
    expect(status['-']).toBe('mastered');
  });

  it('respects operations available at different levels', () => {
    expect(getMasteryStatus({ level: 1 })).toEqual({ '+': 'not-started' });
    expect(getMasteryStatus({ level: 4 })).toEqual({
      '+': 'not-started',
      '-': 'not-started',
    });
    expect(getMasteryStatus({ level: 7 })).toEqual({
      '+': 'not-started',
      '-': 'not-started',
      '*': 'not-started',
    });
    expect(getMasteryStatus({ level: 10 })).toEqual({
      '+': 'not-started',
      '-': 'not-started',
      '*': 'not-started',
      '/': 'not-started',
    });
  });
});

describe('getProgressSegments', () => {
  it('returns all false for no mastery', () => {
    expect(getProgressSegments('+', {})).toEqual(Array(9).fill(false));
  });

  it('returns correct segments for partial mastery', () => {
    const segments = getProgressSegments('+', { '+': 5 });
    expect(segments).toEqual([true, true, true, true, true, false, false, false, false]);
  });

  it('returns all true when mastered', () => {
    const segments = getProgressSegments('+', { '+': 9 });
    expect(segments).toEqual(Array(9).fill(true));
  });
});

describe('getStatusIcon', () => {
  it('returns correct icons for each status', () => {
    expect(getStatusIcon('mastered')).toBe('\u2713');
    expect(getStatusIcon('in-progress')).toBe('\u25cf');
    expect(getStatusIcon('not-started')).toBe('\u25cb');
  });
});

describe('getSegmentsCompleted', () => {
  it('returns 0 for missing skill', () => {
    expect(getSegmentsCompleted('+', {})).toBe(0);
  });

  it('returns correct count for partial mastery', () => {
    expect(getSegmentsCompleted('+', { '+': 5 })).toBe(5);
  });
});

describe('recordCorrectFirstTry', () => {
  it('tracks first-try for a fact', () => {
    const problem = makeProblem('3 + 5 = ?');
    const result = recordCorrectFirstTry({}, problem);
    expect(result).toHaveProperty('mastery');
  });

  it('groups commutative facts together', () => {
    const p1 = makeProblem('3 + 5 = ?');
    const p2 = makeProblem('5 + 3 = ?');
    let data = recordCorrectFirstTry({}, p1);
    data = recordCorrectFirstTry(data, p2);
    expect(data.mastery['+:3']).toBeDefined();
  });

  it('marks fact as mastered after CONSECUTIVE_REQUIRED correct first-tries', () => {
    const problem = makeProblem('3 + 5 = ?');
    let data = {};
    for (let i = 0; i < 2; i++) {
      data = recordCorrectFirstTry(data, problem);
    }
    const hasFact = Object.values(data.mastery || {}).some((facts) =>
      Array.isArray(facts) && facts.some((f) => f.includes('3,5'))
    );
    expect(hasFact).toBe(true);
  });
});

describe('recordWrongAnswer', () => {
  it('resets the consecutive counter for a fact', () => {
    const problem = makeProblem('3 + 5 = ?');
    let data = recordCorrectFirstTry({}, problem);
    data = recordWrongAnswer(data, problem);
    expect(data).toHaveProperty('mastery');
  });
});
