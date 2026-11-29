const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const messageEl = document.getElementById("message");
const keyEl = document.getElementById("key");
const resultEl = document.getElementById("result");
const resultTitle = document.getElementById("result-title");
const resultMeta = document.getElementById("result-meta");
const traceBody = document.getElementById("trace-body");
const traceDetail = document.getElementById("trace-detail");
const bruteSection = document.getElementById("brute-section");
const keyRow = document.getElementById("key-row");
const runBtn = document.getElementById("run-btn");
const copyBtn = document.getElementById("copy-btn");
let mode = "encrypt";
let latestResult = "";

function normalizedKey() {
  const n = Number.parseInt(keyEl.value, 10);
  if (!Number.isFinite(n)) return 3;
  return ((n % 26) + 26) % 26;
}

// Bitwise AND creates a mask of either 0 or -1.
// Since p and key are each 0..25, only one wrap correction is needed.
function encryptValue(value, key) {
  const sum = value + key;                 // 0..50
  const correctionMask = -Number(sum >= 26); // 0 or -1
  return sum - (26 & correctionMask);
}

function decryptValue(value, key) {
  const difference = value - key;          // -25..25
  const correctionMask = -Number(difference < 0); // 0 or -1
  return difference + (26 & correctionMask);
}

function cleanInput(text) {
  return text.replace(/\s/g, "").toUpperCase();
}

function transform(text, key, direction) {
  const cleaned = cleanInput(text);
  const rows = [];
  let output = "";
  for (const char of cleaned) {
    const value = char.charCodeAt(0) - 65;
    if (value < 0 || value > 25) {
      output += char; // Preserve punctuation and digits; only A-Z are mapped.
      rows.push({ input: char, value: "—", binary: "—", output: char, newValue: "—", detail: "This character is not an English alphabet letter, so it is preserved unchanged." });
      continue;
    }
    const next = direction === "encrypt" ? encryptValue(value, key) : decryptValue(value, key);
    const binary = value.toString(2).padStart(5, "0");
    const nextBinary = next.toString(2).padStart(5, "0");
    output += alphabet[next];
    rows.push({
      input: char, value, binary, output: alphabet[next], newValue: next,
      detail: direction === "encrypt"
        ? `${char} → ${value} (${binary}₂). Add key ${key}: ${value} + ${key} = ${value + key}. Bitwise correction: ${value + key} − (26 & ${-Number(value + key >= 26)}) = ${next}. ${alphabet[next]} is ${nextBinary}₂.`
        : `${char} → ${value} (${binary}₂). Subtract key ${key}: ${value} − ${key} = ${value - key}. Bitwise correction: ${value - key} + (26 & ${-Number(value - key < 0)}) = ${next}. ${alphabet[next]} is ${nextBinary}₂.`
    });
  }
  return { output, rows, cleaned };
}

function renderTrace(rows) {
  traceBody.innerHTML = "";
  rows.slice(0, 40).forEach((row, index) => {
    const tr = document.createElement("tr");
    [row.input, row.value, row.binary, row.output, row.newValue].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });
    tr.addEventListener("click", () => {
      traceDetail.textContent = `Character ${index + 1}: ${row.detail}`;
    });
    traceBody.appendChild(tr);
  });
  if (!rows.length) traceBody.innerHTML = '<tr><td colspan="5">Enter a message and run the cipher to see the trace.</td></tr>';
  traceDetail.textContent = rows.length ? "Select a character row to inspect its numeric and binary calculation." : "No characters to display.";
}

function renderBruteForce(text) {
  const cleaned = cleanInput(text);
  const tbody = document.getElementById("brute-body");
  tbody.innerHTML = "";
  for (let key = 0; key < 26; key++) {
    const candidate = transform(cleaned, key, "decrypt").output;
    const tr = document.createElement("tr");
    const keyCell = document.createElement("td");
    const textCell = document.createElement("td");
    keyCell.textContent = key;
    textCell.textContent = candidate || "(empty input)";
    tr.append(keyCell, textCell);
    tbody.appendChild(tr);
  }
}

function run() {
  const key = normalizedKey();
  keyEl.value = key;
  const raw = messageEl.value;
  const { output, rows, cleaned } = transform(raw, key, mode === "brute" ? "decrypt" : mode);
  latestResult = output;
  resultEl.textContent = output || "Your result will appear here";
  resultTitle.textContent = mode === "encrypt" ? "Encrypted message" : mode === "decrypt" ? "Decrypted message" : "Brute-force preview (key shown below)";
  resultMeta.textContent = `${mode === "encrypt" ? "Shift +" : "Shift −"}${key} · ${rows.filter(r => r.value !== "—").length} letters processed · whitespace removed`;
  copyBtn.disabled = !output;
  document.getElementById("char-count").textContent = `${cleaned.length} characters after whitespace removal`;
  renderTrace(rows);
  if (mode === "brute") {
    bruteSection.hidden = false;
    renderBruteForce(raw);
    resultMeta.textContent = `Showing the selected key ${key} above; all 26 candidates are listed below.`;
  } else {
    bruteSection.hidden = true;
  }
}

function setMode(nextMode) {
  mode = nextMode;
  document.querySelectorAll(".mode").forEach(button => {
    const active = button.id === `${nextMode}-tab`;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  keyRow.hidden = false;
  runBtn.innerHTML = nextMode === "encrypt" ? 'Run encryption <span>→</span>' : nextMode === "decrypt" ? 'Run decryption <span>→</span>' : 'Try all 26 shifts <span>→</span>';
  run();
}

document.getElementById("encrypt-tab").addEventListener("click", () => setMode("encrypt"));
document.getElementById("decrypt-tab").addEventListener("click", () => setMode("decrypt"));
document.getElementById("brute-tab").addEventListener("click", () => setMode("brute"));
runBtn.addEventListener("click", run);
messageEl.addEventListener("input", () => {
  const count = cleanInput(messageEl.value).length;
  document.getElementById("char-count").textContent = `${count} characters after whitespace removal`;
});
keyEl.addEventListener("keydown", event => { if (event.key === "Enter") run(); });
messageEl.addEventListener("keydown", event => { if ((event.ctrlKey || event.metaKey) && event.key === "Enter") run(); });
document.getElementById("clear-btn").addEventListener("click", () => {
  messageEl.value = "";
  run();
  messageEl.focus();
});
copyBtn.addEventListener("click", async () => {
  if (!latestResult) return;
  try {
    await navigator.clipboard.writeText(latestResult);
    copyBtn.textContent = "Copied!";
    setTimeout(() => { copyBtn.textContent = "Copy result"; }, 1300);
  } catch {
    copyBtn.textContent = "Select result to copy";
  }
});

const alphabetGrid = document.getElementById("alphabet-grid");
alphabet.split("").forEach((letter, index) => {
  const cell = document.createElement("div");
  cell.className = "letter-cell";
  cell.innerHTML = `<b>${letter}</b><span>${index} · ${index.toString(2).padStart(5, "0")}</span>`;
  alphabetGrid.appendChild(cell);
});

// Initial demonstration uses the lecture example.
run();
