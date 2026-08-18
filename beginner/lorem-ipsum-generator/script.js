// Vocabulary dictionary for generating varied text
const dictionary = [
  "lorem",
  "ipsum",
  "dolor",
  "sit",
  "amet",
  "consectetur",
  "adipiscing",
  "elit",
  "sed",
  "do",
  "eiusmod",
  "tempor",
  "incididunt",
  "ut",
  "labore",
  "et",
  "dolore",
  "magna",
  "aliqua",
  "enim",
  "ad",
  "minim",
  "veniam",
  "quis",
  "nostrud",
  "exercitation",
  "ullamco",
  "laboris",
  "nisi",
  "aliquip",
  "ex",
  "ea",
  "commodo",
  "consequat",
  "duis",
  "aute",
  "irure",
  "in",
  "reprehenderit",
  "voluptate",
  "velit",
  "esse",
  "cillum",
  "eu",
  "fugiat",
  "nulla",
  "pariatur",
  "excepteur",
  "sint",
  "occaecat",
  "cupidatat",
  "non",
  "proident",
  "sunt",
  "culpa",
  "qui",
  "officia",
  "deserunt",
  "mollit",
  "anim",
  "id",
  "est",
  "laborum",
  "perspiciatis",
  "unde",
  "omnis",
  "iste",
  "natus",
  "error",
  "voluptatem",
  "accusantium",
  "doloremque",
  "laudantium",
  "totam",
  "rem",
  "aperiam",
  "eaque",
  "ipsa",
  "quae",
  "ab",
  "illo",
  "inventore",
  "veritatis",
  "architecto",
  "beatae",
  "vitae",
  "dicta",
  "explicabo",
  "nemo",
  "ipsam",
];

const standardOpening =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

// DOM Elements
const paragraphInput = document.getElementById("paragraphCount");
const startWithLoremCheck = document.getElementById("startWithLorem");
const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const outputArea = document.getElementById("outputArea");
const toast = document.getElementById("toast");

// Stat Elements
const statParagraphs = document.getElementById("statParagraphs");
const statWords = document.getElementById("statWords");
const statChars = document.getElementById("statChars");

/**
 * Generates a random integer within range inclusive
 */
function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Capitalizes the first letter of a string
 */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Generates a random sentence from dictionary words
 */
function generateSentence() {
  const wordCount = getRandomInt(6, 14);
  const words = [];

  for (let i = 0; i < wordCount; i++) {
    const randomIndex = Math.floor(Math.random() * dictionary.length);
    words.push(dictionary[randomIndex]);
  }

  let sentence = capitalize(words.join(" "));

  // Randomly insert a comma for realism if long enough
  if (words.length > 8 && Math.random() > 0.5) {
    const commaPos = getRandomInt(3, words.length - 3);
    const parts = sentence.split(" ");
    parts[commaPos] += ",";
    sentence = parts.join(" ");
  }

  return sentence + ".";
}

/**
 * Generates a full paragraph containing multiple sentences
 */
function generateParagraph() {
  const sentenceCount = getRandomInt(4, 7);
  const sentences = [];

  for (let i = 0; i < sentenceCount; i++) {
    sentences.push(generateSentence());
  }

  return sentences.join(" ");
}

/**
 * Updates stats (Paragraphs, Words, Characters)
 */
function updateStats(paragraphsText) {
  const paragraphCount = paragraphsText.length;
  const fullText = paragraphsText.join(" ");

  const wordCount = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;
  const charCount = fullText.length;

  statParagraphs.textContent = paragraphCount;
  statWords.textContent = wordCount.toLocaleString();
  statChars.textContent = charCount.toLocaleString();
}

/**
 * Main generation trigger
 */
function generateLoremIpsum() {
  let count = parseInt(paragraphInput.value, 10);

  // Sanitize input
  if (isNaN(count) || count < 1) count = 1;
  if (count > 50) count = 50;
  paragraphInput.value = count;

  const paragraphs = [];

  for (let i = 0; i < count; i++) {
    let pText = generateParagraph();

    // Apply "Start with Lorem Ipsum" constraint to the first paragraph if selected
    if (i === 0 && startWithLoremCheck.checked) {
      pText = standardOpening + " " + generateParagraph();
    }

    paragraphs.push(pText);
  }

  // Render paragraphs to DOM
  outputArea.innerHTML = paragraphs.map((p) => `<p>${p}</p>`).join("");

  // Update statistics
  updateStats(paragraphs);
}

/**
 * Copies text content to clipboard with feedback
 */
async function copyToClipboard() {
  const paragraphs = Array.from(outputArea.querySelectorAll("p"))
    .map((p) => p.textContent)
    .join("\n\n");

  if (!paragraphs) return;

  try {
    await navigator.clipboard.writeText(paragraphs);

    // Visual button feedback
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = "✅ Copied!";
    copyBtn.classList.add("copied");

    // Show toast
    toast.classList.remove("hidden");

    setTimeout(() => {
      copyBtn.innerHTML = originalText;
      copyBtn.classList.remove("copied");
      toast.classList.add("hidden");
    }, 2000);
  } catch (err) {
    console.error("Failed to copy text: ", err);
  }
}

// Event Listeners
generateBtn.addEventListener("click", generateLoremIpsum);
copyBtn.addEventListener("click", copyToClipboard);

// Trigger generator on pressing Enter inside number input
paragraphInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    generateLoremIpsum();
  }
});

// Initial generation on load
generateLoremIpsum();
