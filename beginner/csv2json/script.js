// Elements
const csvInput = document.getElementById("csvInput");
const jsonInput = document.getElementById("jsonInput");
const messageBox = document.getElementById("messageBox");

const convertToJsonBtn = document.getElementById("convertToJsonBtn");
const convertToCsvBtn = document.getElementById("convertToCsvBtn");
const clearBtn = document.getElementById("clearBtn");

const csvFileInput = document.getElementById("csvFileInput");
const jsonFileInput = document.getElementById("jsonFileInput");
const saveCsvBtn = document.getElementById("saveCsvBtn");
const saveJsonBtn = document.getElementById("saveJsonBtn");

// --- Utility Functions ---
function showMessage(text, type = "error") {
  messageBox.textContent = text;
  messageBox.className = `message ${type}`;
}

function hideMessage() {
  messageBox.className = "message hidden";
}

function downloadFile(content, filename, contentType) {
  if (!content.trim()) {
    showMessage(
      `Cannot save empty ${contentType.includes("csv") ? "CSV" : "JSON"} file.`,
    );
    return;
  }
  try {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showMessage(`File saved successfully!`, "success");
  } catch (err) {
    showMessage(`Failed to save file: ${err.message}`);
  }
}

// --- Conversion Logic ---

// JSON to CSV
function convertJsonToCsv() {
  hideMessage();
  const jsonText = jsonInput.value.trim();

  if (!jsonText) {
    showMessage("JSON text box is empty.");
    return;
  }

  try {
    const jsonData = JSON.parse(jsonText);
    if (!Array.isArray(jsonData) || jsonData.length === 0) {
      throw new Error("JSON must be a non-empty array of objects.");
    }

    // Extract headers from the first object
    const headers = Object.keys(jsonData[0]);

    // Map data to CSV rows
    const csvRows = jsonData.map((row) => {
      return headers
        .map((fieldName) => {
          let field =
            row[fieldName] === null || row[fieldName] === undefined
              ? ""
              : String(row[fieldName]);
          // Escape quotes and wrap in quotes if there's a comma
          if (
            field.includes(",") ||
            field.includes('"') ||
            field.includes("\n")
          ) {
            field = `"${field.replace(/"/g, '""')}"`;
          }
          return field;
        })
        .join(",");
    });

    // Combine headers and rows
    csvRows.unshift(headers.join(","));
    csvInput.value = csvRows.join("\n");
  } catch (err) {
    showMessage(`Invalid JSON: ${err.message}`);
  }
}

// CSV to JSON
function convertCsvToJson() {
  hideMessage();
  const csvText = csvInput.value.trim();

  if (!csvText) {
    showMessage("CSV text box is empty.");
    return;
  }

  try {
    // Basic splitting by lines, handling carriage returns
    const lines = csvText.split(/\r?\n/).filter((line) => line.trim() !== "");
    if (lines.length < 2) {
      throw new Error(
        "CSV must contain at least a header row and one data row.",
      );
    }

    // Check if the first line contains semicolons. If so, use ';', otherwise default to ','
    const delimiter = lines[0].includes(";") ? ";" : ",";
    // Dynamically build the regex to split by the detected delimiter, ignoring those inside quotes
    const splitRegex = new RegExp(`${delimiter}(?=(?:(?:[^"]*"){2})*[^"]*$)`);

    const headers = lines[0]
      .split(splitRegex)
      .map((h) => h.trim().replace(/^"|"$/g, ""));
    const result = [];

    for (let i = 1; i < lines.length; i++) {
      const currentLine = lines[i].split(splitRegex);
      if (currentLine.length !== headers.length) {
        throw new Error(`Row ${i} length does not match header length.`);
      }

      const obj = {};
      for (let j = 0; j < headers.length; j++) {
        // Remove surrounding quotes and replace escaped quotes
        let val = currentLine[j]
          .trim()
          .replace(/^"|"$/g, "")
          .replace(/""/g, '"');

        // Try to parse numbers or booleans if applicable
        if (!isNaN(val) && val !== "") {
          val = Number(val);
        } else if (val.toLowerCase() === "true") {
          val = true;
        } else if (val.toLowerCase() === "false") {
          val = false;
        }

        obj[headers[j]] = val;
      }
      result.push(obj);
    }

    jsonInput.value = JSON.stringify(result, null, 2);
  } catch (err) {
    showMessage(`Invalid CSV: ${err.message}`);
  }
}

// --- Event Listeners ---

// Buttons
convertToCsvBtn.addEventListener("click", convertJsonToCsv);
convertToJsonBtn.addEventListener("click", convertCsvToJson);

clearBtn.addEventListener("click", () => {
  csvInput.value = "";
  jsonInput.value = "";
  csvFileInput.value = "";
  jsonFileInput.value = "";
  hideMessage();
});

// File Loading (FileReader API)
csvFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    csvInput.value = event.target.result;
    hideMessage();
  };
  reader.onerror = () => showMessage("Failed to read the CSV file.");
  reader.readAsText(file);
});

jsonFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    jsonInput.value = event.target.result;
    hideMessage();
  };
  reader.onerror = () => showMessage("Failed to read the JSON file.");
  reader.readAsText(file);
});

// File Saving (Blob API)
saveCsvBtn.addEventListener("click", () => {
  downloadFile(csvInput.value, "data.csv", "text/csv;charset=utf-8;");
});

saveJsonBtn.addEventListener("click", () => {
  downloadFile(jsonInput.value, "data.json", "application/json;charset=utf-8;");
});
