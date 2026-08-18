// DOM Elements
const textInput = document.getElementById("textInput");
const charCounter = document.getElementById("charCounter");
const translateBtn = document.getElementById("translateBtn");
const statusBanner = document.getElementById("statusBanner");

const statsRow = document.getElementById("statsRow");
const statTotalWords = document.getElementById("statTotalWords");
const statUniqueWords = document.getElementById("statUniqueWords");
const statTopWord = document.getElementById("statTopWord");

const outputSection = document.getElementById("outputSection");
const tableViewBtn = document.getElementById("tableViewBtn");
const chartViewBtn = document.getElementById("chartViewBtn");
const tableView = document.getElementById("tableView");
const chartView = document.getElementById("chartView");

const freqTableBody = document.getElementById("freqTableBody");
const chartContainer = document.getElementById("chartContainer");

// Character counter update
textInput.addEventListener("input", () => {
  const currentLength = textInput.value.length;
  charCounter.textContent = `${currentLength} / 2048`;
  if (statusBanner.textContent) clearError();
});

// Banner utilities
function showError(msg) {
  statusBanner.textContent = msg;
  statusBanner.className = "status-banner error";
}

function clearError() {
  statusBanner.textContent = "";
  statusBanner.classList.add("hidden");
}

/**
 * Text processing & frequency algorithm
 * Normalizes text, extracts words, counts occurrences, and sorts descending.
 */
function analyzeText(rawText) {
  // Extract words (convert to lowercase, split on non-alphanumeric unicode characters)
  const words = rawText
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .match(/\b[a-z0-9]+(?:'[a-z0-9]+)?\b/g);

  if (!words || words.length === 0) {
    return null;
  }

  const freqMap = new Map();

  words.forEach((word) => {
    freqMap.set(word, (freqMap.get(word) || 0) + 1);
  });

  // Convert map to sorted array descending by frequency
  const sortedWords = Array.from(freqMap.entries())
    .map(([word, count]) => ({
      word,
      count,
      percentage: ((count / words.length) * 100).toFixed(1),
    }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));

  return {
    totalWords: words.length,
    uniqueWords: freqMap.size,
    wordList: sortedWords,
  };
}

// Render Results
function renderAnalysis() {
  clearError();
  const text = textInput.value.trim();

  // User Story requirement: empty input check
  if (!text) {
    showError(
      "⚠️ Error: Please enter or paste some text before clicking Translate.",
    );
    outputSection.classList.add("hidden");
    statsRow.classList.add("hidden");
    return;
  }

  const result = analyzeText(text);

  if (!result) {
    showError("⚠️ Error: No valid words found in the provided text.");
    outputSection.classList.add("hidden");
    statsRow.classList.add("hidden");
    return;
  }

  // Update Summary Stats
  statTotalWords.textContent = result.totalWords;
  statUniqueWords.textContent = result.uniqueWords;
  statTopWord.textContent = result.wordList[0].word;
  statsRow.classList.remove("hidden");

  // Render Frequency Table
  freqTableBody.innerHTML = result.wordList
    .map(
      (item, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(item.word)}</strong></td>
        <td class="text-right">${item.count}</td>
        <td class="text-right">${item.percentage}%</td>
      </tr>
    `,
    )
    .join("");

  // Render Visual Bar Chart (Bonus Feature)
  const maxCount = result.wordList[0].count;
  chartContainer.innerHTML = result.wordList
    .slice(0, 15) // Top 15 for visual clarity
    .map((item) => {
      const barWidth = Math.max((item.count / maxCount) * 100, 4);
      return `
        <div class="chart-item">
          <div class="chart-header-row">
            <span>${escapeHtml(item.word)}</span>
            <span>${item.count} (${item.percentage}%)</span>
          </div>
          <div class="chart-bar-bg">
            <div class="chart-bar-fill" style="width: ${barWidth}%"></div>
          </div>
        </div>
      `;
    })
    .join("");

  outputSection.classList.remove("hidden");
}

// HTML Escaper helper
function escapeHtml(str) {
  return str.replace(
    /[&<>"']/g,
    (m) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[m],
  );
}

// Tab Switching
tableViewBtn.addEventListener("click", () => {
  tableViewBtn.classList.add("active");
  chartViewBtn.classList.remove("active");
  tableView.classList.remove("hidden");
  chartView.classList.add("hidden");
});

chartViewBtn.addEventListener("click", () => {
  chartViewBtn.classList.add("active");
  tableViewBtn.classList.remove("active");
  chartView.classList.remove("hidden");
  tableView.classList.add("hidden");
});

// Action Listener
translateBtn.addEventListener("click", renderAnalysis);
