// Valid JavaScript Comparison Operators
const VALID_OPERATORS = ["===", "==", "!==", "!=", ">", ">=", "<", "<="];

// DOM Elements
const form = document.getElementById("evaluatorForm");
const val1Input = document.getElementById("val1");
const type1Select = document.getElementById("type1");
const operatorSelect = document.getElementById("operator");
const val2Input = document.getElementById("val2");
const type2Select = document.getElementById("type2");

const warningBox = document.getElementById("warningBox");
const resultBadge = document.getElementById("resultBadge");
const expressionPreview = document.getElementById("expressionPreview");
const typeSummary = document.getElementById("typeSummary");
const presetBtns = document.querySelectorAll(".preset-btn");

// Parse raw input string into typed JS value without using eval()
function parseValue(rawValue, targetType) {
  const trimmed = rawValue.trim();

  switch (targetType) {
    case "string":
      return { value: rawValue, typeLabel: `string ("${rawValue}")` };

    case "number": {
      if (trimmed === "") return { value: 0, typeLabel: "number (0)" };
      const num = Number(trimmed);
      if (Number.isNaN(num) && trimmed.toLowerCase() !== "nan") {
        throw new Error(`"${rawValue}" is not a valid number.`);
      }
      return {
        value: num,
        typeLabel: Number.isNaN(num) ? "number (NaN)" : `number (${num})`,
      };
    }

    case "boolean": {
      const lower = trimmed.toLowerCase();
      if (lower === "true" || lower === "1") {
        return { value: true, typeLabel: "boolean (true)" };
      }
      if (lower === "false" || lower === "0" || lower === "") {
        return { value: false, typeLabel: "boolean (false)" };
      }
      throw new Error(
        `"${rawValue}" cannot be converted to boolean (expected "true" or "false").`,
      );
    }

    case "null":
      return { value: null, typeLabel: "null" };

    case "undefined":
      return { value: undefined, typeLabel: "undefined" };

    case "json": {
      if (trimmed === "") return { value: {}, typeLabel: "object ({})" };
      try {
        const obj = JSON.parse(trimmed);
        const label = Array.isArray(obj) ? "Array" : "Object";
        return { value: obj, typeLabel: `${label} (${JSON.stringify(obj)})` };
      } catch (e) {
        throw new Error(
          `Invalid JSON format: "${rawValue}". Expected format like [] or {"a":1}.`,
        );
      }
    }

    case "auto":
    default:
      return autoInferValue(rawValue);
  }
}

// Automatically infer JavaScript type from raw string
function autoInferValue(rawValue) {
  const trimmed = rawValue.trim();

  if (trimmed === "") return { value: "", typeLabel: 'string ("")' };
  if (trimmed === "null") return { value: null, typeLabel: "null" };
  if (trimmed === "undefined")
    return { value: undefined, typeLabel: "undefined" };
  if (trimmed === "true") return { value: true, typeLabel: "boolean (true)" };
  if (trimmed === "false")
    return { value: false, typeLabel: "boolean (false)" };
  if (trimmed === "NaN") return { value: NaN, typeLabel: "number (NaN)" };

  // Check JSON array or object
  if (
    (trimmed.startsWith("[") && trimmed.endsWith("]")) ||
    (trimmed.startsWith("{") && trimmed.endsWith("}"))
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      const label = Array.isArray(parsed) ? "Array" : "Object";
      return {
        value: parsed,
        typeLabel: `${label} (${JSON.stringify(parsed)})`,
      };
    } catch (e) {
      // Fall through to string
    }
  }

  // Check number
  if (!Number.isNaN(Number(trimmed)) && trimmed !== "") {
    return { value: Number(trimmed), typeLabel: `number (${Number(trimmed)})` };
  }

  // Fallback to string
  return { value: rawValue, typeLabel: `string ("${rawValue}")` };
}

// Compare two values safely without eval()
function compareValues(v1, operator, v2) {
  switch (operator) {
    case "===":
      return v1 === v2;
    case "==":
      return v1 == v2;
    case "!==":
      return v1 !== v2;
    case "!=":
      return v1 != v2;
    case ">":
      return v1 > v2;
    case ">=":
      return v1 >= v2;
    case "<":
      return v1 < v2;
    case "<=":
      return v1 <= v2;
    default:
      throw new Error(`Invalid conditional operator: "${operator}".`);
  }
}

// Core evaluation function
function evaluate() {
  clearWarning();

  const raw1 = val1Input.value;
  const type1 = type1Select.value;
  const operator = operatorSelect.value;
  const raw2 = val2Input.value;
  const type2 = type2Select.value;

  // Validate operator
  if (!VALID_OPERATORS.includes(operator)) {
    showWarning(`Invalid operator specified: "${operator}".`);
    return;
  }

  let parsed1, parsed2;

  // Parse Operand 1
  try {
    parsed1 = parseValue(raw1, type1);
  } catch (err) {
    showWarning(`Value 1 Error: ${err.message}`);
    return;
  }

  // Parse Operand 2
  try {
    parsed2 = parseValue(raw2, type2);
  } catch (err) {
    showWarning(`Value 2 Error: ${err.message}`);
    return;
  }

  // Execute Comparison
  try {
    const isTrue = compareValues(parsed1.value, operator, parsed2.value);

    // Update Result UI
    resultBadge.textContent = isTrue ? "TRUE" : "FALSE";
    resultBadge.className = `result-badge ${isTrue ? "true" : "false"}`;

    // Update Breakdown
    expressionPreview.innerHTML = `<code>${escapeHtml(parsed1.typeLabel)} ${escapeHtml(operator)} ${escapeHtml(parsed2.typeLabel)}</code>`;
    typeSummary.innerHTML = `Val 1: <code>${escapeHtml(parsed1.typeLabel)}</code> | Val 2: <code>${escapeHtml(parsed2.typeLabel)}</code>`;
  } catch (err) {
    showWarning(`Comparison Error: ${err.message}`);
  }
}

// Warnings Management
function showWarning(message) {
  warningBox.textContent = `⚠️ Warning: ${message}`;
  warningBox.classList.remove("hidden");
  resultBadge.textContent = "---";
  resultBadge.className = "result-badge";
}

function clearWarning() {
  warningBox.textContent = "";
  warningBox.classList.add("hidden");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Event Listener 1: Form Submit (Evaluate Button & Enter Key)
form.addEventListener("submit", (e) => {
  e.preventDefault();
  evaluate();
});

// Event Listener 2: Real-time triggers on any input change/keyup/paste
[val1Input, val2Input].forEach((inputEl) => {
  ["input", "keyup", "change", "paste"].forEach((evt) => {
    inputEl.addEventListener(evt, evaluate);
  });
});

// Event Listener 3: Select dropdown changes
[type1Select, operatorSelect, type2Select].forEach((selectEl) => {
  ["change", "input"].forEach((evt) => {
    selectEl.addEventListener(evt, evaluate);
  });
});

// Event Listener 4: Preset buttons
presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    val1Input.value = btn.dataset.v1;
    type1Select.value = btn.dataset.t1;
    operatorSelect.value = btn.dataset.op;
    val2Input.value = btn.dataset.v2;
    type2Select.value = btn.dataset.t2;
    evaluate();
  });
});

// Initial Evaluation on load
evaluate();
