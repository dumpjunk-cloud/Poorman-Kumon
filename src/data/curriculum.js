/**
 * Elementary math curriculum generator.
 *
 * The curriculum contains 15 levels, ranging from simple single‑digit
 * addition to full multiplication and division with integer quotients.
 *
 * The exported `generateWorksheet(level)` function returns a worksheet
 * containing six unique random problems and an estimated target time.
 */

const OPERATIONS = ['+', '-', '*', '/'];

/**
 * Returns a random integer between min and max (inclusive).
 */
function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generates a single problem based on the operation type.
 */
function generateProblem(op) {
  switch (op) {
    case '+': {
      const a = getRandomInt(0, 9);
      const b = getRandomInt(0, 9);
      return {
        question: `${a} + ${b} =`,
        answer: a + b,
      };
    }
    case '-': {
      const a = getRandomInt(0, 9);
      const b = getRandomInt(0, a); // ensure non‑negative result
      return {
        question: `${a} - ${b} =`,
        answer: a - b,
      };
    }
  case '*': {
    // Multiplication up to 12
    const a = getRandomInt(1, 12);
    const b = getRandomInt(1, 12);
    return {
      question: `${a} × ${b} =`,
      answer: a * b,
    };
  }
  case '/': {
    // Division with integer quotient, divisor up to 12
    const divisor = getRandomInt(1, 12);
    const quotient = getRandomInt(1, 12);
    const dividend = divisor * quotient;
    return {
      question: `${dividend} ÷ ${divisor} =`,
      answer: quotient,
    };
  }
    default:
      throw new Error(`Unsupported operation ${op}`);
  }
}

/**
 * Defines which operations are available at each level.
 *
 * Levels 1‑3: addition
 * Levels 4‑6: addition + subtraction
 * Levels 7‑9: addition + subtraction + multiplication
 * Levels 10‑15: all four operations (division added from level 10)
 */
const CURRICULUM_LEVELS = {
  1: ['+'],
  2: ['+'],
  3: ['+'],
  4: ['+', '-'],
  5: ['+', '-'],
  6: ['+', '-'],
  7: ['+', '-', '*'],
  8: ['+', '-', '*'],
  9: ['+', '-', '*'],
 10: ['+', '-', '*', '/'],
 11: ['+', '-', '*', '/'],
 12: ['+', '-', '*', '/'],
 13: ['+', '-', '*', '/'],
 14: ['+', '-', '*', '/'],
 15: ['+', '-', '*', '/'],
};

/**
 * Generates a worksheet for the given level.
 * @param {number} level - Level number (1‑15)
 * @returns {{ problems: Array<{id:string, question:string, answer:number}>, targetTimeSeconds:number }}
 */
export function generateWorksheet(level) {
  if (!Number.isInteger(level) || level < 1 || level > 15) {
    throw new Error('Level must be an integer between 1 and 15 inclusive');
  }

  const ops = CURRICULUM_LEVELS[level];
  const problems = [];
  const used = new Set();

  while (problems.length < 6) {
    const op = ops[getRandomInt(0, ops.length - 1)];
    const { question, answer } = generateProblem(op);
    if (used.has(question)) {
      continue; // skip duplicates
    }
    used.add(question);
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    problems.push({ id, question, answer });
  }

  // Simple target time: base 30 s plus 5 s per level
  const targetTimeSeconds = 30 + (level - 1) * 5;

  return { problems, targetTimeSeconds };
}