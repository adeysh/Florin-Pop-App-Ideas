// Quiz Questions Data Bank
const QUIZZES = {
  js: {
    title: "JavaScript",
    questions: [
      {
        question:
          "Which keyword is used to declare a block-scoped variable in JavaScript?",
        options: ["var", "let", "global", "def"],
        answer: 1,
      },
      {
        question: "What does 'NaN' stand for in JavaScript?",
        options: [
          "Null and Number",
          "Not a Number",
          "New Absolute Number",
          "Next Available Number",
        ],
        answer: 1,
      },
      {
        question:
          "Which method converts a JSON string into a JavaScript object?",
        options: [
          "JSON.stringify()",
          "JSON.parse()",
          "JSON.toObject()",
          "JSON.convert()",
        ],
        answer: 1,
      },
      {
        question: "What is the result of `typeof []` in JavaScript?",
        options: ["array", "object", "null", "undefined"],
        answer: 1,
      },
      {
        question: "Which operator is used for strict equality comparison?",
        options: ["==", "=", "===", "->"],
        answer: 2,
      },
    ],
  },
  html: {
    title: "HTML5",
    questions: [
      {
        question: "What does HTML stand for?",
        options: [
          "Hyper Text Markup Language",
          "High Tech Modern Language",
          "Hyperlink Text Management Logic",
          "Home Tool Markup Language",
        ],
        answer: 0,
      },
      {
        question:
          "Which HTML element is used to define the main content structure of a document?",
        options: ["<section>", "<main>", "<content>", "<body-main>"],
        answer: 1,
      },
      {
        question:
          "Which attribute specifies an alternate text for an image if it cannot be displayed?",
        options: ["title", "src", "alt", "description"],
        answer: 2,
      },
      {
        question: "What is the correct HTML element for playing video files?",
        options: ["<media>", "<movie>", "<video>", "<play>"],
        answer: 2,
      },
      {
        question:
          "Which HTML5 element represents self-contained content, like a blog post?",
        options: ["<article>", "<section>", "<aside>", "<div>"],
        answer: 0,
      },
    ],
  },
  css: {
    title: "CSS3",
    questions: [
      {
        question: "What does CSS stand for?",
        options: [
          "Computer Style Sheets",
          "Cascading Style Sheets",
          "Creative Style System",
          "Colorful Style Structure",
        ],
        answer: 1,
      },
      {
        question: "Which CSS property controls the text size?",
        options: ["font-style", "text-size", "font-size", "text-style"],
        answer: 2,
      },
      {
        question: "How do you select an element with id 'header' in CSS?",
        options: [".header", "#header", "*header", "header:"],
        answer: 1,
      },
      {
        question:
          "Which flexbox property defines the main alignment axis direction?",
        options: [
          "flex-direction",
          "justify-content",
          "align-items",
          "flex-wrap",
        ],
        answer: 0,
      },
      {
        question:
          "What CSS property is used to create space around elements, outside of any defined borders?",
        options: ["padding", "margin", "spacing", "border-spacing"],
        answer: 1,
      },
    ],
  },
  python: {
    title: "Python",
    questions: [
      {
        question:
          "Which function is used to output text to the console in Python?",
        options: ["console.log()", "echo()", "print()", "System.out.println()"],
        answer: 2,
      },
      {
        question: "How do you start a comment in Python?",
        options: ["//", "/*", "#", "--"],
        answer: 2,
      },
      {
        question: "Which data structure in Python is immutable?",
        options: ["List", "Dictionary", "Set", "Tuple"],
        answer: 3,
      },
      {
        question: "Which keyword is used to define a function in Python?",
        options: ["func", "def", "function", "create"],
        answer: 1,
      },
      {
        question: "What is the correct file extension for Python files?",
        options: [".python", ".pt", ".py", ".pyt"],
        answer: 2,
      },
    ],
  },
};

// Application State
let selectedQuizKey = null;
let currentQuestionIndex = 0;
let score = 0;
let timerSeconds = 0;
let timerInterval = null;
let currentUser = localStorage.getItem("quiz_username") || "Guest User";

// DOM Elements
const startScreen = document.getElementById("startScreen");
const quizScreen = document.getElementById("quizScreen");
const resultScreen = document.getElementById("resultScreen");

const topicCards = document.querySelectorAll(".topic-card");
const startQuizBtn = document.getElementById("startQuizBtn");

const quizCategoryBadge = document.getElementById("quizCategoryBadge");
const timerText = document.getElementById("timerText");
const questionProgress = document.getElementById("questionProgress");
const progressBar = document.getElementById("progressBar");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");

const resultStatusBadge = document.getElementById("resultStatusBadge");
const resultTitle = document.getElementById("resultTitle");
const resultMessage = document.getElementById("resultMessage");
const statScore = document.getElementById("statScore");
const statPercentage = document.getElementById("statPercentage");
const statTime = document.getElementById("statTime");

const shareTwitterBtn = document.getElementById("shareTwitterBtn");
const copyResultBtn = document.getElementById("copyResultBtn");
const retakeBtn = document.getElementById("retakeBtn");
const shareFeedback = document.getElementById("shareFeedback");

const welcomeText = document.getElementById("welcomeText");
const switchUserBtn = document.getElementById("switchUserBtn");
const accountModal = document.getElementById("accountModal");
const closeModalBtn = document.getElementById("closeAccountModalBtn");
const accountForm = document.getElementById("accountForm");
const usernameInput = document.getElementById("usernameInput");
const historyList = document.getElementById("historyList");

// Initialize
updateUserDisplay();
renderHistory();

// Topic Selection
topicCards.forEach((card) => {
  card.addEventListener("click", () => {
    topicCards.forEach((c) => c.classList.remove("selected"));
    card.classList.add("selected");
    selectedQuizKey = card.getAttribute("data-quiz");
    startQuizBtn.disabled = false;
  });
});

startQuizBtn.addEventListener("click", startQuiz);
retakeBtn.addEventListener("click", resetToHome);

// User Profile Modal
switchUserBtn.addEventListener("click", () => {
  usernameInput.value = currentUser === "Guest User" ? "" : currentUser;
  accountModal.classList.remove("hidden");
});

closeModalBtn.addEventListener("click", () =>
  accountModal.classList.add("hidden"),
);

accountForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = usernameInput.value.trim();
  if (name) {
    currentUser = name;
    localStorage.setItem("quiz_username", currentUser);
    updateUserDisplay();
    renderHistory();
    accountModal.classList.add("hidden");
  }
});

// Sharing
shareTwitterBtn.addEventListener("click", shareOnTwitter);
copyResultBtn.addEventListener("click", copyResultsToClipboard);

function updateUserDisplay() {
  welcomeText.textContent = `👤 ${currentUser}`;
}

// Start Quiz Flow
function startQuiz() {
  if (!selectedQuizKey || !QUIZZES[selectedQuizKey]) return;

  currentQuestionIndex = 0;
  score = 0;
  timerSeconds = 0;

  startScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");

  quizCategoryBadge.textContent = QUIZZES[selectedQuizKey].title;
  startTimer();
  loadQuestion();
}

// Timer Controls
function startTimer() {
  clearInterval(timerInterval);
  timerText.textContent = "00:00";
  timerInterval = setInterval(() => {
    timerSeconds++;
    const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
    const secs = String(timerSeconds % 60).padStart(2, "0");
    timerText.textContent = `${mins}:${secs}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

// Render Current Question
function loadQuestion() {
  const quiz = QUIZZES[selectedQuizKey];
  const qData = quiz.questions[currentQuestionIndex];

  // Update UI headers & progress bar
  questionProgress.textContent = `Question ${currentQuestionIndex + 1} of ${quiz.questions.length}`;
  const progressPercent =
    ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
  progressBar.style.width = `${progressPercent}%`;

  questionText.textContent = qData.question;
  optionsContainer.innerHTML = "";

  // Render 4 Answer Options
  qData.options.forEach((optText, index) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.innerHTML = `<strong>${String.fromCharCode(65 + index)}.</strong> ${optText}`;
    btn.addEventListener("click", () => handleAnswerSelect(index, btn));
    optionsContainer.appendChild(btn);
  });
}

// Answer Handler
function handleAnswerSelect(selectedIndex, selectedBtn) {
  const quiz = QUIZZES[selectedQuizKey];
  const correctIndex = quiz.questions[currentQuestionIndex].answer;
  const allOptionBtns = optionsContainer.querySelectorAll(".option-btn");

  // Disable all buttons to prevent double click
  allOptionBtns.forEach((btn) => (btn.style.pointerEvents = "none"));

  if (selectedIndex === correctIndex) {
    score++;
    selectedBtn.classList.add("correct");
  } else {
    selectedBtn.classList.add("incorrect");
    allOptionBtns[correctIndex].classList.add("correct");
  }

  // Auto transition to next question after 1 second delay
  setTimeout(() => {
    currentQuestionIndex++;
    if (currentQuestionIndex < quiz.questions.length) {
      loadQuestion();
    } else {
      finishQuiz();
    }
  }, 1000);
}

// Finish & Results
function finishQuiz() {
  stopTimer();
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  const quiz = QUIZZES[selectedQuizKey];
  const total = quiz.questions.length;
  const percentage = Math.round((score / total) * 100);
  const passed = percentage >= 70;

  // Format Time
  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const secs = String(timerSeconds % 60).padStart(2, "0");
  const formattedTime = `${mins}:${secs}`;

  // Update Result Display
  if (passed) {
    resultStatusBadge.textContent = "PASSED";
    resultStatusBadge.className = "status-badge pass";
    resultTitle.textContent = "🎉 Congratulations!";
    resultMessage.textContent = `You passed the ${quiz.title} quiz with high proficiency!`;
  } else {
    resultStatusBadge.textContent = "FAILED";
    resultStatusBadge.className = "status-badge fail";
    resultTitle.textContent = "Keep Practicing!";
    resultMessage.textContent = `You need 70% to pass. Don't worry, try again!`;
  }

  statScore.textContent = `${score} / ${total}`;
  statPercentage.textContent = `${percentage}%`;
  statTime.textContent = formattedTime;

  // Save result to Local Storage History (Bonus feature)
  saveHistoryRecord({
    user: currentUser,
    topic: quiz.title,
    score: `${score}/${total}`,
    percentage: `${percentage}%`,
    passed,
    time: formattedTime,
    date: new Date().toLocaleDateString(),
  });
}

// History Storage & Rendering
function saveHistoryRecord(record) {
  const history = JSON.parse(localStorage.getItem("quiz_history") || "[]");
  history.unshift(record);
  localStorage.setItem("quiz_history", JSON.stringify(history.slice(0, 10))); // keep last 10
  renderHistory();
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem("quiz_history") || "[]");
  const userHistory = history.filter((item) => item.user === currentUser);

  if (userHistory.length === 0) {
    historyList.innerHTML = `<p class="empty-msg">No quiz attempts recorded for ${currentUser}.</p>`;
    return;
  }

  historyList.innerHTML = userHistory
    .map(
      (item) => `
    <div class="history-item">
      <div>
        <strong>${item.topic}</strong> — ${item.score} (${item.percentage})
        <div style="font-size:0.75rem; color:#94a3b8;">${item.date} • ${item.time}</div>
      </div>
      <span class="badge" style="background:${item.passed ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"}; color:${item.passed ? "#22c55e" : "#ef4444"};">
        ${item.passed ? "PASSED" : "FAILED"}
      </span>
    </div>
  `,
    )
    .join("");
}

// Reset to Home Screen
function resetToHome() {
  resultScreen.classList.add("hidden");
  startScreen.classList.remove("hidden");
  shareFeedback.textContent = "";
}

// Social Sharing
function shareOnTwitter() {
  const quizTitle = QUIZZES[selectedQuizKey].title;
  const scoreText = statScore.textContent;
  const percentText = statPercentage.textContent;
  const text = `I scored ${scoreText} (${percentText}) on the ${quizTitle} Quiz at DevQuiz Academy! 🚀 Test your dev skills too!`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  window.open(twitterUrl, "_blank");
}

function copyResultsToClipboard() {
  const quizTitle = QUIZZES[selectedQuizKey].title;
  const scoreText = statScore.textContent;
  const percentText = statPercentage.textContent;
  const status = resultStatusBadge.textContent;

  const text = `DevQuiz Academy Result: ${currentUser} - ${quizTitle} Quiz: ${scoreText} (${percentText}) [${status}]`;

  navigator.clipboard.writeText(text).then(() => {
    shareFeedback.textContent = "✓ Results copied to clipboard!";
    setTimeout(() => (shareFeedback.textContent = ""), 3000);
  });
}
