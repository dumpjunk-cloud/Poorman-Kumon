import os
path = "/Users/jchoi/Documents/GitHub/Poorman-Kumon/src/logic.js"
with open(path, "r") as f:
    content = f.read()

# Replace 4 backslashes with 2 (fix double-escaped regexes)
fixed = content.replace("\\\\", "\\")

with open(path, "w") as f:
    f.write(fixed)

print("Fixed. Lines:", fixed.count("\n"))
# Verify
with open(path, "rb") as f:
    raw = f.read()
print("Bytes:", len(raw))