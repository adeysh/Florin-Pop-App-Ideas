// DOM Elements
const jsonInput = document.getElementById("jsonInput");
const csvOutput = document.getElementById("csvOutput");
const alertBanner = document.getElementById("alertBanner");

const btnConvertJsonToCsv = document.getElementById("btnConvertJsonToCsv");
const btnConvertCsvToJson = document.getElementById("btnConvertCsvToJson");
const btnClear = document.getElementById("btnClear");
const btnSaveCsv = document.getElementById("btnSaveCsv");
const jsonFileInput = document.getElementById("jsonFileInput");

/**
 * Helper: Show warning message in alert banner
 */
function showAlert(message) {
  alertBanner.textContent = `⚠️ ${message}`;
  alertBanner.classList.remove("hidden");
}

/**
 * Helper: Hide alert banner
 */
function clearAlert() {
  alertBanner.textContent = "";
  alertBanner.classList.add("hidden");
}

/**
 * Format CSV fields (escapes quotes and handles internal commas)
 */
function formatCsvCell(val) {
  if (val === null || val === undefined) return '""';
  const str = String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * User Story: Convert JSON to CSV using Object.keys() & Object.values()
 * Constraint: No nested structures allowed.
 */
function convertJsonToCsv() {
  clearAlert();
  const rawText = jsonInput.value.trim();

  if (!rawText) {
    showAlert("JSON input box is empty. Please enter or paste JSON syntax.");
    return;
  }

  let parsedData;
  try {
    parsedData = JSON.parse(rawText);
  } catch (err) {
    showAlert(`Invalid JSON format: ${err.message}`);
    return;
  }

  // Convert single object to array of objects if needed
  const items = Array.isArray(parsedData) ? parsedData : [parsedData];

  if (items.length === 0) {
    showAlert("JSON array is empty.");
    return;
  }

  // Validate flat structure constraint
  for (let i = 0; i < items.length; i++) {
    if (typeof items[i] !== "object" || items[i] === null) {
      showAlert("JSON entries must be valid key-value objects.");
      return;
    }

    const values = Object.values(items[i]);
    const hasNested = values.some(
      (val) => typeof val === "object" && val !== null,
    );
    if (hasNested) {
      showAlert("Nested JSON structures are not supported per constraints.");
      return;
    }
  }

  // Extract headers using Object.keys() constraint
  const headers = Object.keys(items[0]);
  const csvRows = [];

  // Header Row
  csvRows.push(headers.map((h) => formatCsvCell(h)).join(","));

  // Data Rows using Object.values()
  items.forEach((rowObj) => {
    // Ensure key alignment across all objects
    const rowValues = headers.map((header) => {
      const val = rowObj[header];
      return formatCsvCell(val);
    });
    csvRows.push(rowValues.join(","));
  });

  csvOutput.value = csvRows.join("\n");
}

/**
 * Bonus Feature: Convert CSV to JSON
 */
function convertCsvToJson() {
  clearAlert();
  const rawCsv = csvOutput.value.trim();

  if (!rawCsv) {
    showAlert("CSV text box is empty. Please enter or paste CSV data.");
    return;
  }

  const lines = rawCsv
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) {
    showAlert("CSV must contain at least a header row and one data row.");
    return;
  }

  // Naive CSV Line Parser (handles quotes and commas)
  function parseCsvLine(line) {
    const result = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        result.push(current);
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current);
    return result;
  }

  const headers = parseCsvLine(lines[0]);
  const resultObjects = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    const obj = {};
    headers.forEach((header, idx) => {
      let val = values[idx] !== undefined ? values[idx] : "";
      // Convert numbers if purely numeric
      if (val !== "" && !isNaN(val)) {
        val = Number(val);
      }
      obj[header] = val;
    });
    resultObjects.push(obj);
  }

  jsonInput.value = JSON.stringify(resultObjects, null, 2);
}

/**
 * Bonus Feature: Open JSON file from local disk
 */
jsonFileInput.addEventListener("change", (e) => {
  clearAlert();
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    jsonInput.value = event.target.result;
    convertJsonToCsv();
  };
  reader.onerror = () => {
    showAlert("Failed to read selected local JSON file.");
  };
  reader.readAsText(file);
});

/**
 * Bonus Feature: Save CSV output to local disk
 */
btnSaveCsv.addEventListener("click", () => {
  clearAlert();
  const csvContent = csvOutput.value.trim();

  if (!csvContent) {
    showAlert("CSV content is empty. Convert JSON first before saving.");
    return;
  }

  try {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "converted_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err) {
    showAlert("Failed to save CSV file to local disk.");
  }
});

/**
 * Clear both text boxes
 */
btnClear.addEventListener("click", () => {
  jsonInput.value = "";
  csvOutput.value = "";
  jsonFileInput.value = "";
  clearAlert();
});

// Action Button Listeners
btnConvertJsonToCsv.addEventListener("click", convertJsonToCsv);
btnConvertCsvToJson.addEventListener("click", convertCsvToJson);
