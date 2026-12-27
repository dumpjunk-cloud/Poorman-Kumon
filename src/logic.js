/** Canonical key: smaller number first (commutativity). */
export function normalizePair(a, b) {
  const [x, y] = a <= b ? [a, b] : [b, a];
  return x + "," + y;
}

/** Build fact key from operation + two numbers. */
export function buildFactKey(op, a, b) {
  return op + ":" + normalizePair(a, b);
}

/** Extract the operation symbol and operands from a question string.
 *  Handles "×" (multiplication sign) and "÷" (division sign) by mapping
 *  them to "*" and "/" respectively. Also handles ASCII "x" and "/". */
export function getFactKey(problem) {
  const matchOp = problem.question.match(/[+x×\-÷/]/)?.[0] || "+";
  const mappedOp = matchOp === "×" ? "*" : matchOp === "÷" ? "/" : matchOp;
  const nums = problem.question.replace(/[=\s]/g, "").match(/\d+/g);
  if (!nums || nums.length < 2) return null;
  const a = parseInt(nums[0], 10);
  const b = parseInt(nums[1], 10);
  return buildFactKey(mappedOp, a, b);
}

/** Number of consecutive correct first-tries required to master a fact. */
export const CONSECUTIVE_REQUIRED = 2;

/** All facts for a given operation + table number. */
export function getTableFacts(op, tableNumber) {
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

/** Returns count of unique facts for a table. */
export function getTotalFactsForTable(op, tableNumber) {
  return getTableFacts(op, tableNumber).length;
}

/** Record a correct first-try for a fact. */
export function recordCorrectFirstTry(userData, problem) {
  const newData = { ...userData };
  newData.mastery = { ...(newData.mastery || {}) };
  const factKey = getFactKey(problem);
  if (!factKey) return newData;

  // factKey format: "op:a,b" (e.g. "+:3,5")
  const colonIdx = factKey.indexOf(":");
  const op = factKey.slice(0, colonIdx);
  const pairStr = factKey.slice(colonIdx + 1); // "3,5"
  const [aStr, bStr] = pairStr.split(",");

  // Key: "op:table" (e.g. "+:3")
  const tableNum = parseInt(aStr, 10);
  const tableKey = op + ":" + tableNum;
  if (!newData.mastery[tableKey]) {
    newData.mastery[tableKey] = [];
  }
  const factsArr = newData.mastery[tableKey];

  // Add the fact key if not already present (handles commutativity)
  const normalized = normalizePair(parseInt(aStr, 10), parseInt(bStr, 10));
  const factEntry = op + ":" + normalized;
  if (!factsArr.includes(factEntry)) {
    factsArr.push(factEntry);
  }

  return newData;
}

/** Record a wrong answer — resets that fact's counter. */
export function recordWrongAnswer(userData, problem) {
  const newData = { ...userData };
  const factKey = getFactKey(problem);
  if (!factKey) return newData;

  // factKey format: "op:a,b"
  const colonIdx = factKey.indexOf(":");
  const op = factKey.slice(0, colonIdx);
  const pairStr = factKey.slice(colonIdx + 1); // "3,5"
  const [aStr, bStr] = pairStr.split(",");

  // Key: "op:table"
  const tableNum = parseInt(aStr, 10);
  const tableKey = op + ":" + tableNum;
  if (newData.mastery && Array.isArray(newData.mastery[tableKey])) {
    newData.mastery = { ...newData.mastery };
    // Mark the fact as not mastered by removing it from the array
    const normalized = normalizePair(parseInt(aStr, 10), parseInt(bStr, 10));
    const factEntry = op + ":" + normalized;
    newData.mastery[tableKey] = newData.mastery[tableKey].filter(
      (f) => f !== factEntry
    );
  }

  return newData;
}

/** Determine mastery status for each operation at a given level. */
export function getMasteryStatus(userData) {
  const level = userData?.level || 1;
  const mastery = userData?.mastery || {};
  const status = {};

  if (level <= 3) {
    status['+'] = 'not-started';
  } else if (level <= 6) {
    status['+'] = 'not-started';
    status['-'] = 'not-started';
  } else if (level <= 9) {
    status['+'] = 'not-started';
    status['-'] = 'not-started';
    status['*'] = 'not-started';
  } else {
    status['+'] = 'not-started';
    status['-'] = 'not-started';
    status['*'] = 'not-started';
    status['/'] = 'not-started';
  }

  // Check mastery data if provided (supports both numeric and array formats)
  for (const [op, value] of Object.entries(mastery)) {
    if (status[op] === undefined) continue;

    if (typeof value === 'number') {
      // Numeric format: { '+': 5 }
      const maxFacts = getTableFacts(op, 1).length; // base table = 1
      if (value >= maxFacts && maxFacts > 0) {
        status[op] = 'mastered';
      } else if (value > 0) {
        status[op] = 'in-progress';
      }
    } else if (Array.isArray(value)) {
      // Array format: { '+:3': ['3,5', '4,3'] }
      const parts = op.split(":");
      if (parts.length < 2) continue;
      const tableOp = parts[0];
      const tableNum = parseInt(parts[1], 10);
      if (status[tableOp] === undefined) continue;
      const maxFacts = getTableFacts(tableOp, tableNum).length;
      if (value.length >= maxFacts && maxFacts > 0) {
        status[tableOp] = 'mastered';
      } else if (value.length > 0) {
        status[tableOp] = 'in-progress';
      }
    }
  }

  return status;
}

/** Get progress segments (boolean array) for an operation. */
export function getProgressSegments(op, mastery) {
  const max = (op === "*") ? 12 : 9;
  let count = 0;

  if (mastery && typeof mastery[op] === 'number') {
    count = mastery[op];
  } else if (mastery) {
    // Check array format: sum up all facts for tables starting with this op
    for (const [tableKey, factsArr] of Object.entries(mastery)) {
      if (!Array.isArray(factsArr)) continue;
      const parts = tableKey.split(":");
      if (parts[0] === op) {
        count += factsArr.length;
      }
    }
  }

  const segments = [];
  for (let i = 0; i < max; i++) {
    segments.push(i < count);
  }
  return segments;
}

/** Get status icon for a given status string. */
export function getStatusIcon(status) {
  switch (status) {
    case 'mastered': return '\u2713';
    case 'in-progress': return '\u25cf';
    case 'not-started': return '\u25cb';
    default: return '';
  }
}

/** Get the number of segments completed for an operation. */
export function getSegmentsCompleted(op, mastery) {
  if (!mastery) return 0;
  if (typeof mastery[op] === 'number') return mastery[op];
  // Sum up all facts from array format
  let count = 0;
  for (const [tableKey, factsArr] of Object.entries(mastery)) {
    if (Array.isArray(factsArr)) {
      const parts = tableKey.split(":");
      if (parts[0] === op) {
        count += factsArr.length;
      }
    }
  }
  return count;
}

/**
 * Level-up logic for the Poorman Kumon app.
 *
 * A user can level up after completing 3 consecutive "perfect" sheets.
 * A perfect sheet is defined as every problem solved on the first try
 * (i.e. `attempts === 1`).
 */
export function levelUp(userData, sheet) {
  const allPerfect = sheet.every((p) => p.solved && p.attempts === 1);
  const newData = { ...userData };

  if (allPerfect) {
    newData.streakPerfectSheets = (newData.streakPerfectSheets ?? 0) + 1;
    if (newData.streakPerfectSheets >= 3 && newData.level < 15) {
      newData.level += 1;
      newData.streakPerfectSheets = 0; // reset streak after leveling up
    }
  } else {
    newData.streakPerfectSheets = 0;
  }

  return newData;
}
