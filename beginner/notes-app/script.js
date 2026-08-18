const STORAGE_KEY = "markdown_notes_app_data";

// State Variables
let notes = [];
let currentNoteId = null;

// DOM Elements
const notesGrid = document.getElementById("notesGrid");
const emptyState = document.getElementById("emptyState");
const newNoteBtn = document.getElementById("newNoteBtn");
const searchInput = document.getElementById("searchInput");

// Modal Elements
const editorModal = document.getElementById("editorModal");
const noteTitleInput = document.getElementById("noteTitleInput");
const noteContentInput = document.getElementById("noteContentInput");
const markdownPreview = document.getElementById("markdownPreview");
const noteTimestamp = document.getElementById("noteTimestamp");

const tabWrite = document.getElementById("tabWrite");
const tabPreview = document.getElementById("tabPreview");
const saveNoteBtn = document.getElementById("saveNoteBtn");
const cancelNoteBtn = document.getElementById("cancelNoteBtn");

/**
 * Loads notes from localStorage on start
 */
function loadNotes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      notes = JSON.parse(saved);
    } catch (e) {
      notes = [];
    }
  }
  renderNotes();
}

/**
 * Saves notes array to localStorage
 */
function persistNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

/**
 * Formats ISO timestamp into readable date time string
 */
function formatDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Strips Markdown formatting for text snippet preview on note cards
 */
function stripMarkdown(md) {
  return md
    .replace(/[#*`_~>-]/g, "")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .trim();
}

/**
 * Renders the note cards grid based on optional filter query
 */
function renderNotes(query = "") {
  notesGrid.innerHTML = "";

  const filteredNotes = notes.filter((note) => {
    const q = query.toLowerCase();
    return (
      note.title.toLowerCase().includes(q) ||
      note.content.toLowerCase().includes(q)
    );
  });

  if (filteredNotes.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  } else {
    emptyState.classList.add("hidden");
  }

  // Sort notes by updated date descending
  filteredNotes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  filteredNotes.forEach((note) => {
    const card = document.createElement("div");
    card.className = "note-card";

    const snippet = stripMarkdown(note.content) || "Empty note...";

    card.innerHTML = `
        <div>
          <div class="note-card-header">
            <h3 class="note-card-title">${escapeHtml(note.title || "Untitled Note")}</h3>
            <button class="delete-btn" title="Delete Note">&times;</button>
          </div>
          <p class="note-card-body">${escapeHtml(snippet)}</p>
        </div>
        <div class="note-card-footer">
          Created: ${formatDate(note.createdAt)}
        </div>
      `;

    // Open editor on card click
    card.addEventListener("click", (e) => {
      // Prevent trigger if delete button was clicked
      if (e.target.classList.contains("delete-btn")) return;
      openEditor(note.id);
    });

    // Delete action
    const deleteBtn = card.querySelector(".delete-btn");
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteNote(note.id);
    });

    notesGrid.appendChild(card);
  });
}

/**
 * Escapes HTML string to prevent XSS in text views
 */
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (match) => {
    const escapeMap = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return escapeMap[match];
  });
}

/**
 * Opens the Editor Modal for creating or updating a note
 */
function openEditor(id = null) {
  currentNoteId = id;
  switchTab("write");

  if (id) {
    const existing = notes.find((n) => n.id === id);
    if (existing) {
      noteTitleInput.value = existing.title;
      noteContentInput.value = existing.content;
      noteTimestamp.textContent = `Last modified: ${formatDate(existing.updatedAt)}`;
    }
  } else {
    noteTitleInput.value = "";
    noteContentInput.value = "";
    noteTimestamp.textContent = "New Note";
  }

  editorModal.classList.remove("hidden");
  noteTitleInput.focus();
}

/**
 * Closes the Editor Modal
 */
function closeEditor() {
  editorModal.classList.add("hidden");
  currentNoteId = null;
}

/**
 * Handles Save Note (Create or Update)
 */
function saveNote() {
  const title = noteTitleInput.value.trim() || "Untitled Note";
  const content = noteContentInput.value;
  const now = new Date().toISOString();

  if (currentNoteId) {
    // Edit existing note
    const index = notes.findIndex((n) => n.id === currentNoteId);
    if (index !== -1) {
      notes[index].title = title;
      notes[index].content = content;
      notes[index].updatedAt = now;
    }
  } else {
    // Create new note
    const newNote = {
      id: Date.now().toString(),
      title,
      content,
      createdAt: now,
      updatedAt: now,
    };
    notes.push(newNote);
  }

  persistNotes();
  renderNotes(searchInput.value);
  closeEditor();
}

/**
 * Deletes a note by ID
 */
function deleteNote(id) {
  if (confirm("Are you sure you want to delete this note?")) {
    notes = notes.filter((n) => n.id !== id);
    persistNotes();
    renderNotes(searchInput.value);
  }
}

/**
 * Switches between Write and Preview tabs
 */
function switchTab(tab) {
  if (tab === "write") {
    tabWrite.classList.add("active");
    tabPreview.classList.remove("active");
    noteContentInput.classList.remove("hidden");
    markdownPreview.classList.add("hidden");
  } else if (tab === "preview") {
    tabPreview.classList.add("active");
    tabWrite.classList.remove("active");

    // Render markdown using marked.js
    const rawMarkdown = noteContentInput.value;
    markdownPreview.innerHTML = window.marked
      ? window.marked.parse(rawMarkdown)
      : rawMarkdown;

    noteContentInput.classList.add("hidden");
    markdownPreview.classList.remove("hidden");
  }
}

// Event Listeners
newNoteBtn.addEventListener("click", () => openEditor());
cancelNoteBtn.addEventListener("click", closeEditor);
saveNoteBtn.addEventListener("click", saveNote);

tabWrite.addEventListener("click", () => switchTab("write"));
tabPreview.addEventListener("click", () => switchTab("preview"));

searchInput.addEventListener("input", (e) => {
  renderNotes(e.target.value);
});

// Close modal when pressing Escape key
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !editorModal.classList.contains("hidden")) {
    closeEditor();
  }
});

// Initialize
loadNotes();
