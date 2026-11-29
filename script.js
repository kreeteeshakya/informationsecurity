const inputText = document.getElementById("inputText");
const shiftInput = document.getElementById("shiftKey");
const resultBox = document.getElementById("result");
const resultNote = document.getElementById("resultNote");
const traceBody = document.getElementById("traceBody");
const traceCount = document.getElementById("traceCount");
const bruteSection = document.getElementById("bruteSection");
const bruteGrid = document.getElementById("bruteGrid");
let operation = "encrypt";
let latestResult = "";

function normalizeKey(value) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(25, number));
}

function cleanInput(value) {
  return value.replace(/\s+/g, "").toUpperCase();
}

// Bitwise conditional correction. The mask is either 0 or -1.
// Since the sum/difference can cross the alphabet boundary only once,
// applying (26 & mask) performs the required wrap-around.
function transformCharacter(character, key, mode) {
  const code = character.charCodeAt(0);
  if (code < 65 || code > 90) {
    return { output: character, value: null, outputValue: null, binary: "—", operation: "unchanged" };
  }

  const value = code - 65;
  let outputValue;
  if (mode === "encrypt") {
    const sum = value + key;
    const correctionMask = -(sum >= 26);
    outputValue = sum - (26 & correctionMask);
  } else {
    const difference = value - key;
    const correctionMask = -(difference < 0);
    outputValue = difference + (26 & correctionMask);
  }
  return {
    output: String.fromCharCode(outputValue + 65),
    value,
    outputValue,
    binary: outputValue.toString(2).padStart(5, "0"),
    operation: mode === "encrypt" ? `${value} + ${key}` : `${value} - ${key}`
  };
}

function runCipher() {
  const key = normalizeKey(shiftInput.value);
  shiftInput.value = key;
  const source = cleanInput(inputText.value);
  const rows = [...source].map(char => transformCharacter(char, key, operation));
  latestResult = rows.map(row => row.output).join("");
  resultBox.textContent = latestResult || "—";
  resultNote.textContent = `${operation === "encrypt" ? "Encrypted" : "Decrypted"} using shift key ${key} · Whitespace removed`;
  renderTrace(rows);
  bruteSection.classList.add("hidden");
}

function renderTrace(rows) {
  const letterRows = rows.filter(row => row.value !== null);
  traceCount.textContent = `${letterRows.length} letters`;
  if (!rows.length) {
    traceBody.innerHTML = '<tr><td colspan="5" class="empty-row">Enter a message and run the cipher.</td></tr>';
    return;
  }
  traceBody.innerHTML = rows.map(row => {
    if (row.value === null) {
      return `<tr><td>${escapeHTML(row.output)}</td><td>—</td><td>Unchanged</td><td>${escapeHTML(row.output)}</td><td>—</td></tr>`;
    }
    return `<tr><td><strong>${row.value === null ? "" : String.fromCharCode(row.value + 65)}</strong></td><td>${row.value}</td><td>${row.operation}</td><td><strong>${row.output}</strong></td><td><code>${row.binary}</code></td></tr>`;
  }).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}

function bruteForce() {
  const source = cleanInput(inputText.value);
  bruteGrid.innerHTML = "";
  for (let key = 0; key < 26; key++) {
    const decoded = [...source].map(char => transformCharacter(char, key, "decrypt").output).join("");
    const item = document.createElement("div");
    item.className = "brute-item";
    item.innerHTML = `<span class="brute-key">KEY ${key}</span><span class="brute-value">${escapeHTML(decoded || "—")}</span>`;
    bruteGrid.appendChild(item);
  }
  bruteSection.classList.remove("hidden");
  resultNote.textContent = "Brute force completed · All 26 possible keys tested";
}

document.getElementById("runButton").addEventListener("click", runCipher);
document.getElementById("bruteButton").addEventListener("click", bruteForce);
document.getElementById("clearButton").addEventListener("click", () => {
  inputText.value = "";
  latestResult = "";
  resultBox.textContent = "—";
  resultNote.textContent = "Enter a message to begin.";
  traceBody.innerHTML = '<tr><td colspan="5" class="empty-row">Run the cipher to view the character trace.</td></tr>';
  traceCount.textContent = "0 letters";
  bruteSection.classList.add("hidden");
});
document.getElementById("copyButton").addEventListener("click", async () => {
  if (!latestResult) return;
  const button = document.getElementById("copyButton");
  try {
    await navigator.clipboard.writeText(latestResult);
    button.textContent = "Copied!";
    setTimeout(() => button.textContent = "Copy result", 1200);
  } catch {
    button.textContent = "Copy unavailable";
  }
});
document.getElementById("decreaseKey").addEventListener("click", () => {
  shiftInput.value = Math.max(0, normalizeKey(shiftInput.value) - 1);
});
document.getElementById("increaseKey").addEventListener("click", () => {
  shiftInput.value = Math.min(25, normalizeKey(shiftInput.value) + 1);
});
document.querySelectorAll(".operation").forEach(button => {
  button.addEventListener("click", () => {
    operation = button.dataset.operation;
    document.querySelectorAll(".operation").forEach(item => item.classList.toggle("active", item === button));
    document.getElementById("runButton").innerHTML = `${operation === "encrypt" ? "Run encryption" : "Run decryption"} <span>↗</span>`;
    runCipher();
  });
});
runCipher();
