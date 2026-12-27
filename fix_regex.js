const fs = require("fs");
const content = fs.readFileSync("/Users/jchoi/Documents/GitHub/Poorman-Kumon/src/logic.js", "utf8");

// Replace double-escaped backslashes with single
const fixed = content.replace(/\\\\\\\\/g, "\\\\");

fs.writeFileSync("/Users/jchoi/Documents/GitHub/Poorman-Kumon/src/logic.js", fixed);
console.log("Fixed. Lines:", fixed.split("\n").length);

// Verify no double-escaped regexes remain
const bad = fixed.match(/\\\\\\\\/g);
if (bad) {
  console.log("Still has double-escapes:", bad.length);
} else {
  console.log("All regexes clean.");
}