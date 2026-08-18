// Reliable Data-URI SVG Image for books without a cover image
const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='260' viewBox='0 0 180 260'><rect width='100%' height='100%' fill='%23e2e8f0'/><text x='50%' y='48%' dominant-baseline='middle' text-anchor='middle' fill='%2364748b' font-family='sans-serif' font-size='14' font-weight='bold'>No Cover</text><text x='50%' y='56%' dominant-baseline='middle' text-anchor='middle' fill='%2394a3b8' font-family='sans-serif' font-size='12'>Available</text></svg>";

// State Variables for Pagination & Data Source
let currentQuery = "";
let currentApi = null; // 'google' or 'openlibrary'
let googleStartIndex = 0; // Pagination offset for Google Books (0, 20, 40...)
let openLibPage = 1; // Pagination page for Open Library (1, 2, 3...)
const PAGE_SIZE = 20;

// DOM Elements
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const booksGrid = document.getElementById("books-grid");
const loadingSpinner = document.getElementById("loading-spinner");
const statusMessage = document.getElementById("status-message");
const sourceBadge = document.getElementById("source-badge");
const sourceName = document.getElementById("source-name");
const loadMoreBtn = document.getElementById("load-more-btn");

// Initial Form Submission (New Search)
searchForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const query = searchInput.value.trim();

  if (!query) return;

  // Reset Search State
  currentQuery = query;
  googleStartIndex = 0;
  openLibPage = 1;
  booksGrid.innerHTML = "";
  sourceBadge.classList.add("hidden");
  loadMoreBtn.classList.add("hidden");

  await executeSearch(false);
});

// Load More Button Event Listener
loadMoreBtn.addEventListener("click", async () => {
  await executeSearch(true);
});

// Master Search Routing Logic
async function executeSearch(isLoadMore = false) {
  showLoading(true);
  if (!isLoadMore) setStatus("");

  try {
    // If API hasn't failed yet or is already 'google', try Google Books
    if (currentApi === null || currentApi === "google") {
      const googleSuccess = await fetchGoogleBooks(isLoadMore);
      if (googleSuccess) return;
    }

    // Fallback or explicit switch to Open Library API
    await fetchOpenLibrary(isLoadMore);
  } catch (error) {
    console.error("Error fetching books:", error);
    setStatus(
      "Failed to fetch more books. Please check your network connection and try again.",
    );
  } finally {
    showLoading(false);
  }
}

// 1. Fetch from Google Books API
async function fetchGoogleBooks(isLoadMore = false) {
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(currentQuery)}&startIndex=${googleStartIndex}&maxResults=${PAGE_SIZE}`;

  try {
    const response = await fetch(url);

    if (response.status === 429) {
      console.warn(
        "Google Books API rate limited (429). Switching to Open Library API...",
      );
      currentApi = "openlibrary";
      return false; // Triggers fallback to Open Library
    }

    if (!response.ok) {
      throw new Error(`Google Books API HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      if (!isLoadMore) {
        setStatus(`No books found for "${currentQuery}".`);
      } else {
        setStatus("No more books available.");
        loadMoreBtn.classList.add("hidden");
      }
      return true;
    }

    currentApi = "google";
    updateSourceBadge("Google Books API");
    renderGoogleBooks(data.items);

    googleStartIndex += PAGE_SIZE;
    loadMoreBtn.classList.remove("hidden");
    return true;
  } catch (err) {
    console.warn("Google Books fetch failed:", err);
    currentApi = "openlibrary";
    return false; // Fallback
  }
}

// 2. Fetch from Open Library API (Fallback / Pagination)
async function fetchOpenLibrary(isLoadMore = false) {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(currentQuery)}&page=${openLibPage}&limit=${PAGE_SIZE}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Open Library HTTP Error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.docs || data.docs.length === 0) {
    if (!isLoadMore) {
      setStatus(`No books found for "${currentQuery}".`);
    } else {
      setStatus("No more books available.");
      loadMoreBtn.classList.add("hidden");
    }
    return;
  }

  currentApi = "openlibrary";
  updateSourceBadge("Open Library API");
  renderOpenLibraryBooks(data.docs);

  openLibPage += 1;
  loadMoreBtn.classList.remove("hidden");
}

// Render Results from Google Books API
function renderGoogleBooks(books) {
  const html = books
    .map((book) => {
      const info = book.volumeInfo || {};
      const title = info.title || "Untitled Book";
      const authors = info.authors ? info.authors.join(", ") : "Unknown Author";
      const publishedDate = info.publishedDate
        ? `Published: ${info.publishedDate}`
        : "Publication Date N/A";

      let imageSrc =
        info.imageLinks?.thumbnail ||
        info.imageLinks?.smallThumbnail ||
        PLACEHOLDER_IMAGE;
      if (imageSrc.startsWith("http://")) {
        imageSrc = imageSrc.replace("http://", "https://");
      }

      const infoLink = info.infoLink || info.canonicalVolumeLink || "#";

      return createBookCardTemplate(
        title,
        authors,
        publishedDate,
        imageSrc,
        infoLink,
      );
    })
    .join("");

  booksGrid.insertAdjacentHTML("beforeend", html);
}

// Render Results from Open Library API
function renderOpenLibraryBooks(docs) {
  const html = docs
    .map((doc) => {
      const title = doc.title || "Untitled Book";
      const authors = doc.author_name
        ? doc.author_name.join(", ")
        : "Unknown Author";
      const publishedDate = doc.first_publish_year
        ? `Published: ${doc.first_publish_year}`
        : "Publication Date N/A";

      // Open Library Cover URL formulation
      const imageSrc = doc.cover_i
        ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
        : PLACEHOLDER_IMAGE;

      const infoLink = doc.key ? `https://openlibrary.org${doc.key}` : "#";

      return createBookCardTemplate(
        title,
        authors,
        publishedDate,
        imageSrc,
        infoLink,
      );
    })
    .join("");

  booksGrid.insertAdjacentHTML("beforeend", html);
}

// Unified Book Card HTML Template
function createBookCardTemplate(
  title,
  authors,
  publishedDate,
  imageSrc,
  infoLink,
) {
  return `
    <article class="book-card">
      <div class="book-cover-wrapper">
        <img 
          src="${imageSrc}" 
          alt="${escapeHtml(title)} cover" 
          class="book-cover" 
          loading="lazy"
          onerror="this.onerror=null; this.src='${PLACEHOLDER_IMAGE}';"
        />
      </div>
      <div class="book-info">
        <h2 class="book-title" title="${escapeHtml(title)}">${escapeHtml(title)}</h2>
        <p class="book-author">${escapeHtml(authors)}</p>
        <p class="book-date">${escapeHtml(publishedDate)}</p>
        <a 
          href="${infoLink}" 
          target="_blank" 
          rel="noopener noreferrer" 
          class="book-link"
        >
          More Details ↗
        </a>
      </div>
    </article>
  `;
}

// UI State Management Helpers
function updateSourceBadge(name) {
  sourceName.textContent = name;
  sourceBadge.classList.remove("hidden");
}

function showLoading(isLoading) {
  if (isLoading) {
    loadingSpinner.classList.remove("hidden");
    searchBtn.disabled = true;
    loadMoreBtn.disabled = true;
  } else {
    loadingSpinner.classList.add("hidden");
    searchBtn.disabled = false;
    loadMoreBtn.disabled = false;
  }
}

function setStatus(message) {
  statusMessage.textContent = message;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
