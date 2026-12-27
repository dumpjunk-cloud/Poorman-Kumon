# Rebuild src/logic.js from scratch, preserving the existing levelUp function
# and adding all missing exports

content = """/* --- Fact helpers ---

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
  return facts  return facts  return facts  return facts  return facts  return facts getTota  return facts  return facts  return facts  return facts  return facts  retungth;
}

/* --- Per-fact mastery tra/* --- Per-fact mastery tra/* --- PD = 2;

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
  const newData = {  const newData = {  coep-copy _fa  const newData = {  const newData ne  const newData = {  const newData = {  coep-|   const newData = {  const newData = {  cmaste  co|   const newData = {  const newData = { on.match(/[+\\-*/]/)?.[0] || "+";
  const nums = problem.question.replace(/[=\\s]/g, "").match(/\\d+/g);
  if (!nums || nums.length < 2) return ne  if (!nums || nums.length < 2) return ne  if (!nums || nums.length < 2) return ne  if (!nums || nums.length < 2) return ne  if (!nums || nums.length < 2) return ne  if (!n  sta  if (!nums || nums.length < 2) return ne  if (!nums || nums.lengthE_R  if (!nums || nums.length < 2) return ne  if (!nums [0] <= nums[1] ? nums[0] : nums[1]);
    if (!newData.mastery[tableKey]) newData.mastery[tableKey] = [];
    if (!newData.mastery[tableKey].includes(factKey)) {
      newData.mastery[tableKey].push(factKey);
    }
  }
  return newData;
}

/** Record a wrong answer — resets counter. */
export function recordWrongAnswer(userData, problem) {
  const newData = { ...userData };
  newData._factState = { ...(newData._factState || {}) };
  newData.mastery = { ...(newData.mastery || {}) };
  const matchOp = problem.question.match(/[+\\-*/]/)?.[0] || "+";
  const nums = problem.question.replace(/[=\\s]/g, "").match(/\\d+/g);
  if (!nums || nums.length < 2) return newData;
  const a = parseInt(nums[0], 10);
  const b = parseInt(nums[1], 10);
  const factKey = buildFactKey(matchOp, a, b);
  const state = getFactState(newData, factKey);
  state.correctFirstTries = 0;
  return newData;
}

/** Record correct first-try for all problems in a perfect sheet. */
export function recordProblemResult(userData, sheet) {
  const newData = { ...userData };
  newData._factState = { ...(newData._factState || {}) };
  newData.mastery = { ...(newData.mastery || {}) };
  const allPerfect = sheet  const allPerfect = sheet  const allPerfect if (allPerfe  const allPerfeonst problem of sheet) {
      const matchOp = problem.question.match(/[+\\-*/]/)?.[0] || "+";
      const nums = problem.question.replace(/[=\\s]/g, "").match(/\\d+/g);
      if (!nums || nums.length < 2) continue;
      const a = parseInt(nums[0], 10);
      const b = parseInt(nums[1], 10);
      const factKey = buildFactKey(matchOp, a, b);
      const state = getFactState(newData, factKey);
      state.correctFirstTries++;
      if (state.correctFirstTries >= CONSECU      if (state.correctFirstTriesbleKey = matchOp + ":" + (nums[0] <= nums[1] ? nums[0] : nums[1]);
        if (!newData.mastery[tableKey]) newData.mastery[tableKey] = [];
        if (!newData.mastery[tableKey].includes(factKey)) {
          newData.mastery[tableKey].push(factKey);
        }
      }
    }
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
  const mastery = userData.mastery || {};
  const ops = getOperationsForLevel(level);
  const status = {};
  for (const op of ops) {
                                                >= TO                                                >=ts                               ";
    else status[op] = "not-started";
  }
  return status;
}

function getOperationsForLevel(level) {
  if (level <= 3) return ["+"];
  if (level <= 6) return ["+", "-"];
  if (level <= 9) return ["+", "-", "*"];
  return ["+", "-", "*", "/"];
}

/** Level up: 3 perfect sheets = 1 level. */
export function levelUp(userData, sheet) {
  const allPerfect = sheet.every((p) => p.solved && p.attempts === 1);
                                                 ect) {
    newD    newD    newD    newD    newD    newD    newD   ets ?? 0) + 1;
    if (newData.streakPerfectSheets >= 3 && newData.level < 15) {
      newData.level += 1;
      newData.streakPerfectSheets = 0; // reset streak after leveling up
    }
  } else {
    newData.streakPerfectSheets = 0;
  }

  return newData;
}

/** Get comple/** Get comple/** Get comple/** Get comt fun/** Get comple/tsComp/** Get comple/** Get coet/** Get comple/** Get comple/** Get comple/** Get comt fun/** Get comple/tsComp/** Get comple/** Get coet/** Get comple/** Get comple/** te/** Get comple/** Get comple/** Gety);
                 om({                  om({ (_, i) => i < completed);
}

/** Status icon. */
export function getStatusIcon(status) export function getStatusIcon(status) ex":export function getStatusIconin-prexport function getStatusIcon(status) expeturexport function getStatusIcon(status) exp/jexport function getStatusIcon(status) export function getStatusIcon(srite(content)

actual = open('/Users/jchoi/Documents/GitHub/Poorman-Kumon/src/logic.js', 'rb').read()
print(f"Written {len(actual)} print(f"Written {len(actual)} print(f"Written {len(actual)} prinual[-5:]}")
