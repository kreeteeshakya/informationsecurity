
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// DOM Elements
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

const charCount = document.getElementById("char-count");

let mode = "encrypt";
let latestResult = "";


// ======================================
// NORMALIZE SHIFT KEY
// ======================================

function normalizedKey() {

    const n = Number.parseInt(keyEl.value, 10);

    if (!Number.isFinite(n)) {
        return 3;
    }

    return ((n % 26) + 26) % 26;

}


// ======================================
// ENCRYPTION USING BITWISE AND
// ======================================

function encryptValue(value, key) {

    const sum = value + key;

    // Correction mask is either 0 or -1
    const correctionMask = -Number(sum >= 26);

    // Bitwise AND selects 0 or 26
    return sum - (26 & correctionMask);

}


// ======================================
// DECRYPTION USING BITWISE AND
// ======================================

function decryptValue(value, key) {

    const difference = value - key;

    // Correction mask is either 0 or -1
    const correctionMask = -Number(difference < 0);

    return difference + (26 & correctionMask);

}


// ======================================
// CLEAN INPUT
// ======================================

function cleanInput(text) {

    return text.replace(/\s/g, "").toUpperCase();

}


// ======================================
// ENCRYPT / DECRYPT TRANSFORMATION
// ======================================

function transform(text, key, direction) {

    const cleaned = cleanInput(text);

    const rows = [];

    let output = "";

    for (const char of cleaned) {

        const value = char.charCodeAt(0) - 65;


        // Preserve numbers and special characters
        if (value < 0 || value > 25) {

            output += char;

            rows.push({

                input: char,
                value: "—",
                binary: "—",
                output: char,
                newValue: "—",

                detail:
                    "This character is not an English alphabet letter, so it is preserved unchanged."

            });

            continue;

        }


        // Perform encryption or decryption
        const next =
            direction === "encrypt"
                ? encryptValue(value, key)
                : decryptValue(value, key);


        // Convert values to 5-bit binary
        const binary = value.toString(2).padStart(5, "0");

        const nextBinary = next.toString(2).padStart(5, "0");


        output += alphabet[next];


        // Save character mapping information
        rows.push({

            input: char,

            value: value,

            binary: binary,

            output: alphabet[next],

            newValue: next,

            detail:

                direction === "encrypt"

                    ? `${char} → ${value} (${binary}₂). Add key ${key}: ${value} + ${key} = ${value + key}. Bitwise correction: ${value + key} − (26 & ${-Number(value + key >= 26)}) = ${next}. ${alphabet[next]} is ${nextBinary}₂.`

                    : `${char} → ${value} (${binary}₂). Subtract key ${key}: ${value} − ${key} = ${value - key}. Bitwise correction: ${value - key} + (26 & ${-Number(value - key < 0)}) = ${next}. ${alphabet[next]} is ${nextBinary}₂.`

        });

    }


    return {

        output,
        rows,
        cleaned

    };

}


// ======================================
// DISPLAY CHARACTER TRACE
// ======================================

function renderTrace(rows) {

    traceBody.innerHTML = "";


    rows.slice(0, 40).forEach((row, index) => {

        const tr = document.createElement("tr");


        const values = [

            row.input,
            row.value,
            row.binary,
            row.output,
            row.newValue

        ];


        values.forEach(value => {

            const td = document.createElement("td");

            td.textContent = value;

            tr.appendChild(td);

        });


        // Click row to view calculation
        tr.addEventListener("click", () => {

            traceDetail.textContent =
                `Character ${index + 1}: ${row.detail}`;

        });


        traceBody.appendChild(tr);

    });


    if (!rows.length) {

        const tr = document.createElement("tr");

        const td = document.createElement("td");

        td.colSpan = 5;

        td.textContent =
            "Enter a message and run the cipher to see the trace.";

        tr.appendChild(td);

        traceBody.appendChild(tr);

    }


    traceDetail.textContent = rows.length

        ? "Select a character row to inspect its numeric and binary calculation."

        : "No characters to display.";

}


// ======================================
// BRUTE FORCE ATTACK
// ======================================

function renderBruteForce(text) {

    const cleaned = cleanInput(text);

    const tbody = document.getElementById("brute-body");

    tbody.innerHTML = "";


    // Try all 26 possible keys
    for (let key = 0; key < 26; key++) {

        const candidate = transform(
            cleaned,
            key,
            "decrypt"
        ).output;


        const tr = document.createElement("tr");

        const keyCell = document.createElement("td");

        const textCell = document.createElement("td");


        keyCell.textContent = key;

        textCell.textContent = candidate || "(empty input)";


        tr.append(keyCell, textCell);

        tbody.appendChild(tr);

    }

}


// ======================================
// RUN CIPHER
// ======================================

function run() {

    const key = normalizedKey();

    keyEl.value = key;

    const raw = messageEl.value;


    const { output, rows, cleaned } = transform(

        raw,

        key,

        mode === "brute" ? "decrypt" : mode

    );


    latestResult = output;


    // Display output
    resultEl.textContent =
        output || "Your result will appear here";


    // Update title
    resultTitle.textContent =

        mode === "encrypt"

            ? "Encrypted message"

            : mode === "decrypt"

                ? "Decrypted message"

                : "Brute-force preview (key shown below)";


    // Count alphabetic characters
    const letterCount = rows.filter(

        row => row.value !== "—"

    ).length;


    resultMeta.textContent =

        `${mode === "encrypt" ? "Shift +" : "Shift −"}${key} · ${letterCount} letters processed · whitespace removed`;


    // Enable or disable copy button
    copyBtn.disabled = !output;


    // Update character count
    charCount.textContent =
        `${cleaned.length} characters after whitespace removal`;


    // Render character trace
    renderTrace(rows);


    // Display brute force table when required
    if (mode === "brute") {

        bruteSection.hidden = false;

        renderBruteForce(raw);

        resultMeta.textContent =
            `Showing the selected key ${key} above; all 26 candidates are listed below.`;

    } else {

        bruteSection.hidden = true;

    }

}


// ======================================
// CHANGE CIPHER MODE
// ======================================

function setMode(nextMode) {

    mode = nextMode;


    // Update active tab
    document.querySelectorAll(".mode").forEach(button => {

        const active =
            button.id === `${nextMode}-tab`;

        button.classList.toggle("active", active);

        button.setAttribute(
            "aria-selected",
            String(active)
        );

    });


    keyRow.hidden = false;


    // Update button text
    runBtn.innerHTML =

        nextMode === "encrypt"

            ? 'Run encryption <span>→</span>'

            : nextMode === "decrypt"

                ? 'Run decryption <span>→</span>'

                : 'Try all 26 shifts <span>→</span>';


    run();

}


// ======================================
// TAB EVENT LISTENERS
// ======================================

document.getElementById("encrypt-tab").addEventListener(

    "click",

    () => setMode("encrypt")

);


document.getElementById("decrypt-tab").addEventListener(

    "click",

    () => setMode("decrypt")

);


document.getElementById("brute-tab").addEventListener(

    "click",

    () => setMode("brute")

);


// ======================================
// RUN BUTTON
// ======================================

runBtn.addEventListener("click", run);


// ======================================
// INPUT CHARACTER COUNT
// ======================================

messageEl.addEventListener("input", () => {

    const count = cleanInput(messageEl.value).length;

    charCount.textContent =
        `${count} characters after whitespace removal`;

});


// ======================================
// KEYBOARD SHORTCUTS
// ======================================

// Press Enter to run using the shift key field
keyEl.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        run();

    }

});


// Ctrl + Enter to run from message box
messageEl.addEventListener("keydown", event => {

    if (
        (event.ctrlKey || event.metaKey) &&
        event.key === "Enter"
    ) {

        run();

    }

});


// ======================================
// CLEAR BUTTON
// ======================================

document.getElementById("clear-btn").addEventListener(

    "click",

    () => {

        messageEl.value = "";

        run();

        messageEl.focus();

    }

);


// ======================================
// COPY RESULT
// ======================================

copyBtn.addEventListener("click", async () => {

    if (!latestResult) {

        return;

    }


    try {

        await navigator.clipboard.writeText(latestResult);

        copyBtn.textContent = "Copied!";


        setTimeout(() => {

            copyBtn.textContent = "Copy result";

        }, 1300);


    } catch {

        copyBtn.textContent = "Select result to copy";

    }

});


// ======================================
// ALPHABET TO NUMBER MAPPING
// ======================================

const alphabetGrid = document.getElementById("alphabet-grid");


alphabet.split("").forEach((letter, index) => {

    const cell = document.createElement("div");

    cell.className = "letter-cell";


    const binary = index.toString(2).padStart(5, "0");


    const letterElement = document.createElement("b");

    letterElement.textContent = letter;


    const valueElement = document.createElement("span");

    valueElement.textContent = `${index} · ${binary}`;


    cell.append(letterElement, valueElement);

    alphabetGrid.appendChild(cell);

});


// ======================================
// INITIAL DEMONSTRATION
// ======================================

run();

/* =====================================
   LAB NAVIGATION
===================================== */

const labButtons = document.querySelectorAll(".lab-select");

labButtons.forEach(button => {

    button.addEventListener("click", () => {

        const target = button.dataset.target;

        document.querySelectorAll(".workspace").forEach(lab => {
            lab.hidden = lab.id !== target;
        });

        labButtons.forEach(btn => {
            btn.classList.toggle("active", btn === button);
        });

    });

});


/* =====================================
   LAB 02: RAIL FENCE CIPHER
   FIXED RAILS = 2
===================================== */

const railMessage = document.getElementById("rail-message");

const railResult = document.getElementById("rail-result");

const railResultTitle = document.getElementById("rail-result-title");

const railResultMeta = document.getElementById("rail-result-meta");

const railCopyBtn = document.getElementById("rail-copy-btn");

const railRunBtn = document.getElementById("rail-run-btn");

const railTraceBody = document.getElementById("rail-trace-body");

const railRow1 = document.getElementById("rail-row-1");

const railRow2 = document.getElementById("rail-row-2");

const railCharCount = document.getElementById("rail-char-count");

let railMode = "encrypt";

let railLatestResult = "";


/* =====================================
   CLEAN INPUT
===================================== */

function cleanRailInput(text) {

    return text.replace(/\s/g, "").toUpperCase();

}


/* =====================================
   RAIL FENCE ENCRYPTION
===================================== */

function encryptRailFence(text) {

    let row1 = "";

    let row2 = "";

    const rows = [];

    for (let i = 0; i < text.length; i++) {

        if (i % 2 === 0) {

            row1 += text[i];

            rows.push({
                position: i + 1,
                character: text[i],
                row: 1
            });

        } else {

            row2 += text[i];

            rows.push({
                position: i + 1,
                character: text[i],
                row: 2
            });

        }

    }

    return {
        output: row1 + row2,
        row1,
        row2,
        rows
    };

}


/* =====================================
   RAIL FENCE DECRYPTION
===================================== */

function decryptRailFence(text) {

    const mid = Math.ceil(text.length / 2);

    const row1 = text.slice(0, mid);

    const row2 = text.slice(mid);

    let output = "";

    const rows = [];

    let index1 = 0;

    let index2 = 0;

    for (let i = 0; i < text.length; i++) {

        if (i % 2 === 0) {

            const char = row1[index1];

            output += char;

            rows.push({
                position: i + 1,
                character: char,
                row: 1
            });

            index1++;

        } else {

            const char = row2[index2];

            output += char;

            rows.push({
                position: i + 1,
                character: char,
                row: 2
            });

            index2++;

        }

    }

    return {
        output,
        row1,
        row2,
        rows
    };

}


/* =====================================
   DISPLAY RAIL TRACE
===================================== */

function renderRailTrace(rows) {

    railTraceBody.innerHTML = "";

    rows.forEach(item => {

        const tr = document.createElement("tr");

        const position = document.createElement("td");

        const character = document.createElement("td");

        const row = document.createElement("td");

        position.textContent = item.position;

        character.textContent = item.character;

        row.textContent = "Row " + item.row;

        tr.append(position, character, row);

        railTraceBody.appendChild(tr);

    });

    if (!rows.length) {

        const tr = document.createElement("tr");

        const td = document.createElement("td");

        td.colSpan = 3;

        td.textContent = "Enter a message to see the character arrangement.";

        tr.appendChild(td);

        railTraceBody.appendChild(tr);

    }

}


/* =====================================
   RUN RAIL FENCE CIPHER
===================================== */

function runRailFence() {

    const text = cleanRailInput(railMessage.value);

    let result;

    if (railMode === "encrypt") {

        result = encryptRailFence(text);

        railResultTitle.textContent = "Encrypted message";

        railRunBtn.innerHTML = "Run encryption →";

    } else {

        result = decryptRailFence(text);

        railResultTitle.textContent = "Decrypted message";

        railRunBtn.innerHTML = "Run decryption →";

    }

    railLatestResult = result.output;

    railResult.textContent = result.output || "Your result will appear here";

    railResultMeta.textContent =
        `2 Rails · ${text.length} characters processed`;

    railCopyBtn.disabled = !result.output;

    railCharCount.textContent =
        `${text.length} characters after whitespace removal`;

    railRow1.textContent =
        result.row1.split("").join(" ") || "—";

    railRow2.textContent =
        result.row2.split("").join(" ") || "—";

    renderRailTrace(result.rows);

}


/* =====================================
   RAIL FENCE MODE SWITCH
===================================== */

function setRailMode(mode) {

    railMode = mode;

    document.getElementById("rail-encrypt-tab")
        .classList.toggle("active", mode === "encrypt");

    document.getElementById("rail-decrypt-tab")
        .classList.toggle("active", mode === "decrypt");

    runRailFence();

}


document.getElementById("rail-encrypt-tab")
    .addEventListener("click", () => {

        setRailMode("encrypt");

    });


document.getElementById("rail-decrypt-tab")
    .addEventListener("click", () => {

        setRailMode("decrypt");

    });


/* =====================================
   RAIL FENCE BUTTON
===================================== */

railRunBtn.addEventListener("click", runRailFence);


/* =====================================
   RAIL FENCE CLEAR
===================================== */

document.getElementById("rail-clear-btn")
    .addEventListener("click", () => {

        railMessage.value = "";

        runRailFence();

        railMessage.focus();

    });


/* =====================================
   RAIL FENCE CHARACTER COUNT
===================================== */

railMessage.addEventListener("input", () => {

    const count = cleanRailInput(railMessage.value).length;

    railCharCount.textContent =
        `${count} characters after whitespace removal`;

});


/* =====================================
   RAIL FENCE COPY RESULT
===================================== */

railCopyBtn.addEventListener("click", async () => {

    if (!railLatestResult) return;

    try {

        await navigator.clipboard.writeText(railLatestResult);

        railCopyBtn.textContent = "Copied!";

        setTimeout(() => {

            railCopyBtn.textContent = "Copy result";

        }, 1300);

    } catch {

        railCopyBtn.textContent = "Select result to copy";

    }

});


/* =====================================
   INITIAL RAIL FENCE DEMONSTRATION
===================================== */

runRailFence();

