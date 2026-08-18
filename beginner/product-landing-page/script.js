// 1. Image Gallery Switcher
const mainImg = document.getElementById("mainProductImg");
const thumbs = document.querySelectorAll(".thumb");

thumbs.forEach((thumb) => {
  thumb.addEventListener("click", () => {
    thumbs.forEach((t) => t.classList.remove("active"));
    thumb.classList.add("active");
    mainImg.src = thumb.getAttribute("data-large");
  });
});

// 2. FAQ Accordion Toggle
const accordionHeaders = document.querySelectorAll(".accordion-header");

accordionHeaders.forEach((header) => {
  header.addEventListener("click", () => {
    const item = header.parentElement;
    const isOpen = item.classList.contains("active");

    // Close all items
    document
      .querySelectorAll(".accordion-item")
      .forEach((i) => i.classList.remove("active"));

    // Toggle current item if it wasn't open
    if (!isOpen) {
      item.classList.add("active");
    }
  });
});

// 3. Notification Form Handler (Bonus)
const notifyForm = document.getElementById("notifyForm");
const notifyEmail = document.getElementById("notifyEmail");
const notifyMessage = document.getElementById("notifyMessage");

notifyForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = notifyEmail.value.trim();
  if (email) {
    notifyMessage.style.color = "#22c55e";
    notifyMessage.textContent = `✓ Success! You're signed up for notifications at ${email}`;
    notifyEmail.value = "";
  }
});

// 4. Contact Form Handler (Bonus)
const contactForm = document.getElementById("contactForm");
const contactStatus = document.getElementById("contactStatus");

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  contactStatus.style.color = "#22c55e";
  contactStatus.textContent =
    "✓ Thank you! Your message was sent to support staff.";
  contactForm.reset();
});

// 5. Purchase Modal & Order Handler (Bonus)
const purchaseModal = document.getElementById("purchaseModal");
const buyBtns = document.querySelectorAll(".buy-now-btn");
const closeModalBtn = document.getElementById("closeModalBtn");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutSuccess = document.getElementById("checkoutSuccess");

buyBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    purchaseModal.classList.remove("hidden");
    checkoutForm.classList.remove("hidden");
    checkoutSuccess.classList.add("hidden");
  });
});

closeModalBtn.addEventListener("click", () => {
  purchaseModal.classList.add("hidden");
});

purchaseModal.addEventListener("click", (e) => {
  if (e.target === purchaseModal) {
    purchaseModal.classList.add("hidden");
  }
});

checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();
  checkoutForm.classList.add("hidden");
  checkoutSuccess.classList.remove("hidden");
});
