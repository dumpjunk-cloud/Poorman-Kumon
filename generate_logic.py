#!/usr/bin/env python3
"""Generate the corrected logic.js file."""

lines = []
def w(s=""):
    lines.append(s)

# --- normalizePair ---
w('/** Canonical key: smaller number first (commutativity). */')
w('export function normalizePair(a, b) {')
w('  const [x, y] = a <= b ? [a, b] : [b, a];')
w('  return x + "," + y;')
w('}')
w()

# --- buildFactKey ---
w('/** Build fact key from operation + two numbers. */')
w('export function buildFactKey(op, a, b) {')
w('  return op + ":" + normalizePair(a, b);')
w('}')
w()

# --- getFactKey ---
w('/** Extract the operation symbol and operands from a question string.')
w(' *  Handles "×" (multiplication sign) and "÷" (division sign) by mapping')
w(' *  them to "*" and "/" respectively. Also handles ASCII "x" and "/". */')
w('export function getFactKey(problem) {')
w('  const matchOp = problem.question.match(/[+x×\\-÷/]/)?.[0] || "+";')
w('  const mappedOp = matchOp === "×" ? "*" : matchOp === "÷" ? "/" : matchOp;')

# --- getFactKey (continued) ---
w('  const nums = problem.question.replace(/[=\\s]/g, "").match(/\\d+/g);')
w('  if (!nums || nums.length < 2) return null;')
w('  const a = parseInt(nums[0], 10);')
w('  const b = parseInt(nums[1], 10);')
w('  return buildFactKey(mappedOp, a, b);')
w('}')
w()

# --- getTableFacts ---
w('/** All facts for a given operation + table number. */')
w('export function getTableFacts(op, tableNumber) {')
w('  const facts = [];')
w('  if (op === "+" || op === "*") {')
w('    const max = op === "+" ? 9 : 12;')
w('    for (let b = tableNumber; b <= max; b++) {')
w('      facts.push(normalizePair(tableNumber, b));')
w('    }')
w('  } else if (op === "-") {')
w('    for (let a = tableNumber; a <= 18; a++) {')
w('      facts.push(a + "," + tableNumber);')
w('    }')
w('  } else if (op === "/") {')
w('    for (let quotient = 2; quotient <= 12; quotient++) {')
w('      facts.push(tableNumber * quotient + "," + tableNumber);')
w('    }')
w('  }')
w('  return facts;')
w('}')
w()

# --- getTotalFactsForTable ---
w('/** Returns count of unique facts for a table. */')
w('export function getTotalFactsForTable(op, tableNumber) {')
w('  return getTableFacts(op, tableNumber).length;')
w('}')
w()

# --- getFactState ---
w('/** Helper: ensure a fact exists in _factState. */')
w('function getFactState(userData, factKey) {')
w('  if (!userData._factState) userData._factState = {};')
w('  if (!userData._factState[factKey]) {')
w('    userData._factState[factKey] = { correctFirstTries: 0 };')
w('  }')
w('  return userData._factState[factKey];')
w('}')
w()

# --- recordCorrectFirstTry ---
w('/** Record a correct first-try for a fact. */')
w('export function recordCorrectFirstTry(userData, problem) {')
w('  const newData = { ...userData };')
w('  newData._factState = { ...(newData._factState || {}) };')
w('  newData.mastery = { ...(newData.mastery || {}) };')
w('  const factKey = getFactKey(problem);')
w('  if (!factKey) return newData;')
w('  const state = getFactState(newData, factKey);')
w('  state.correctFirstTries++;')
w('  if (state.correctFirstTries >= 2) {')
w('    const parts = factKey.split(":");')
w('    const tableKey = parts[0] + ":" + parts[1];')
w('    if (!newData.mastery[tableKey]) newData.mastery[tableKey] = [];')
w('    if (!newData.mastery[tableKey].includes(factKey)) {')
w('      newData.mastery[tableKey].push(factKey);')
w('    }')
w('  }')
w('  return newData;')
w('}')
w()

# --- recordWrongAnswer ---
w('/** Record a wrong answer — resets that fact\'s counter. */')
w('export function recordWrongAnswer(userData, problem) {')
w('  const newData = { ...userData };')
w('  newData._factState = { ...(newData._factState || {}) };')
w('  const factKey = getFactKey(problem);')
w('  if (!factKey) return newData;')
w('  const state = getFactState(newData, factKey);')
w('  state.correctFirstTries = 0;')
w('  return newData;')
w('}')

# Write the generated content to logic.js
output_path = '/Users/jchoi/Documents/GitHub/Poorman-Kumon/src/logic.js'
with open(output_path, 'w') as f:
    f.write('\n'.join(lines) + '\n')

print(f"Written {len(lines)} lines to {output_path}")
