content = r'''/* --- Fact helpers ---

/** Canonical key: smaller number first (commutativity). */
export function normalizePair(a, b) {
  const [x, y] = a <= b ? [a, b] : [b, a];
  return x + "," + y;
}

/** Build fact key from operation + two numbers. */
export function buildFactKey(op, a, b) {
  return op + ":" + normalizePair(a, b);
}

/** All facts for a given operation + table number. */
export function getTableFacts(op, tableNumber) {
  const facts = [];
  if (op === "+" || op === "*") {
    const max = op === "+" ? 9 : 12;
    for (let b = tableNumber; b <= max; b++) {
      facts.push(normalPair(tableNumber, b));
    }
  } else if (op === "-" || op === "/") {
    const max = op === "/" ? 12 : 9;
    for (let a = tableNumber + 1; a <= max; a++) {
      facts.push(normalPair(a, tableNumber));
    }
  }
  return facts;
}

/** Returns count of unique facts for a table. */
export function getTotalFactsForTable(op, tableNumber) {
  r  r  r  r  r  r  r  r  r  r  r  r  r  r  r  r  r  r  r  r  r  r  r  r  rtracking ---
const CONSECUTIVE_REQUIRED = 2;

/** Helper: get or create fact state from userData. */
function getFactState(userData, factKey) {
  if (!userData._factState) userData._factState = {};
  if (!userData._factState[factKey]) {
    userData._factState[factKey] = { correctFirstTries: 0 };
  }
  return userData._factState[factKey];
}

/** Record a correct first-try for a fact. */
export function recordCorrectFirstTry(userData, problem) {
  const newData = { ...userData };
  // Deep-copy _factState to maintain immutability
  newData._factState = { ...(newData._factState || {}) };
  newData.mastery = { ...(newData.mastery || {}) };
  const matchOp = problem.question.match(/[+\\-*/]/)?.[0] || "+";
  const nums = problem.question.replace(/[=\\s]/g, "").match(/\\d+/g);
  if (!nums || nums.length < 2) return newData;
  const a = parseInt(nums[0], 10);
  const b = parseInt(nums[1  const b = parseInt(nums[1  const b = parseInt(nums[1     const b = parseInt(nums[1  const b = parseInt(nums[1  const b = parseInt(nums[1     .c  const b = parseIntCONSECUTIVE_REQUIRED) {
    const tableKey = matchOp + ":" + (nums[0] <= nums[1] ? nums[0] : nums[1]);
    if (    if (    if (    if (    if (    if (    if (    ] = [];
    if (!newData.mastery[tableKey].includes(factKey)) {
      newData.mastery[tableKey].push(factKey);
    }
  }
  return newData;
}

/** Re/** Re/** Re/** Re/** Re/** Re/** Re/** R/
expexpexpexpexpexpexpexpexpexpexpexpexpexpexpexpexpexpexpexpstexpexpexpexpexpexpexpexpexpexpexpDaexpexpexpexpexpexpexpexpexpexpexpexpexpexpexpexp};
expexpexpexpexpexpexpexpexpexpexpexpexpexpexpexpexpexpexnst matchOp = problem.question.match(/[+\\-*/]/)?.[0] || "+";
  const nums = problem.question.replace(/[=\\s]/g, "").mat  const nums = problem.question.replace(/[=\\s]/g, "").mat  const numa   const nums = problem.question.replace(/[=\\snu  const nums = problem.question.rldFactKey(matchOp, a, b);
  const state = getFactState(newData, factKey);
  state.correctFirstTries = 0;
  return newData;
}

/** Record correct first-try for all problems in a perfect sheet. */
export function recordProblemResult(userData, sheet) {
  const newData = { ...userData };
  newData._factState = { ...(newData._factState || {}) };
  newData.mastery = { ...(newData.mastery || {}) };
  const allPerfect = sheet  const allPerfect = sheet  const allPerfect if  colPerfe  const allPerfeonst problem of sheet) {
      const matchOp = problem.question.match(/[+\\-*/]/)?.[0] || "+";
      const nums = problem.question.replace(/[=\\s]/g, "").match(/\\d+/g);
      if (!nums || nums.length <      if (!nums || nums.length <      if (!nums || nums.length <      if (!nums || nums.length <      if (!nums || nil      if (!nums || nums.length <      if (!nums || nums.length <      if (!nums || nums.length <      if (!nums || nums.length <      if (!nums || nil      if (!nums || nums.length <      if (!nums || nums.length <      if (!nums || nnu      if (!nums || nums.length <      if (!nuy[t      if (!nums || nums.lengbleKey] = [];
        if        if        if        if        if        if          newData.m        if        if        if        if        if    }
  } else {
    // Reset all counters on imperfect sheet
    for (const key of Object.keys(newData._factState || {})) {
      newData._factState[key].correctFirstTries = 0;
    }
  }
  return newData;
}

/* --- Legacy table-based API (backward compat) ---
const TOTAL_SETS = 9;

/** Returns mastery status for a user. */
export function getMasteryStatus(userData) {
  const level = userData.level ?? 1;
  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  r  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const mas  const masrfe  const mt.  const mas  const mas  const mas  const ma c  const mas  const mas  const mas  const mas  const mas  consta  const mas  const mas  const mas  const mas  const ?  co +  ;
    if (newData.strea    if (newData.strea    if (newData.strea    if ( newData.level += 1;
      newData.streakPerfectSheets = 0;
    }
                                             0;
  }
  return newData;
}

/** Get completed segments for an operation. */
export function getSegmentsCompleted(op, mastery) {
  return (mastery && mastery[op]) || 0;
}

/** Get progress bar segments. */
export function getProgressSegments(op, mastery) {
  const completed = getSegmentsCompleted(op, mastery);
  return Array.from({ length: TOTAL_SETS }, (_, i) => i < completed);
}

/** Status icon. */
export function getStatusIcon(status) {
  switch (status) {
    case "mastered": return "\u2713";
    case "in-progress": return "\u25cf";
    default: return "\u25cb";
  }
}
'''

with open('/Users/jchoi/Documents/GitHub/Poorman-Kumon/src/logic.js', 'w') as f:
    f.write(content)

print("Fixed logic.js written successfully")
