// Configuration
const AUTOPLAY_INTERVAL = 4000; // x = 4 seconds

// DOM Elements
const slides = document.querySelectorAll(".slide");
const carouselTrack = document.getElementById("carouselTrack");
const carouselViewport = document.getElementById("carouselViewport");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const dotsContainer = document.getElementById("dotsContainer");
const effectSelect = document.getElementById("effectSelect");
const playPauseBtn = document.getElementById("playPauseBtn");

// State
let currentIndex = 0;
let autoplayTimer = null;
let isPlaying = true;

// Initialize Dots & Slide Positions
function initCarousel() {
  // Create Dot elements
  slides.forEach((_, idx) => {
    const dot = document.createElement("div");
    dot.classList.add("dot");
    if (idx === 0) dot.classList.add("active");
    dot.addEventListener("click", () => goToSlide(idx));
    dotsContainer.appendChild(dot);
  });

  updateSlideClasses();
  startAutoplay();
}

// Update Active/Prev/Next CSS classes for animations
function updateSlideClasses() {
  const dots = document.querySelectorAll(".dot");

  slides.forEach((slide, idx) => {
    slide.classList.remove("active", "prev-slide", "next-slide");

    if (idx === currentIndex) {
      slide.classList.add("active");
    } else if (idx < currentIndex) {
      slide.classList.add("prev-slide");
    } else {
      slide.classList.add("next-slide");
    }
  });

  dots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === currentIndex);
  });
}

// Navigation Functions
function goToSlide(index) {
  if (index === currentIndex) return;

  if (index < 0) {
    currentIndex = slides.length - 1;
  } else if (index >= slides.length) {
    currentIndex = 0;
  } else {
    currentIndex = index;
  }

  updateSlideClasses();
  resetAutoplay();
}

function nextSlide() {
  goToSlide(currentIndex + 1);
}

function prevSlide() {
  goToSlide(currentIndex - 1);
}

// Autoplay Controls
function startAutoplay() {
  if (isPlaying && !autoplayTimer) {
    autoplayTimer = setInterval(nextSlide, AUTOPLAY_INTERVAL);
  }
}

function stopAutoplay() {
  if (autoplayTimer) {
    clearInterval(autoplayTimer);
    autoplayTimer = null;
  }
}

function resetAutoplay() {
  stopAutoplay();
  startAutoplay();
}

function togglePlayPause() {
  isPlaying = !isPlaying;
  if (isPlaying) {
    playPauseBtn.textContent = "⏸️ Pause";
    startAutoplay();
  } else {
    playPauseBtn.textContent = "▶️ Play";
    stopAutoplay();
  }
}

// Event Listeners
nextBtn.addEventListener("click", nextSlide);
prevBtn.addEventListener("click", prevSlide);
playPauseBtn.addEventListener("click", togglePlayPause);

// Pause autoplay on hover for accessibility
carouselViewport.addEventListener("mouseenter", stopAutoplay);
carouselViewport.addEventListener("mouseleave", () => {
  if (isPlaying) startAutoplay();
});

// Change Transition Style (Slide, Fade, 3D Cube)
effectSelect.addEventListener("change", (e) => {
  const selectedMode = e.target.value;
  carouselTrack.className = `carousel-track mode-${selectedMode}`;
});

// Keyboard Navigation Support
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") prevSlide();
  if (e.key === "ArrowRight") nextSlide();
});

// Kickoff
initCarousel();
