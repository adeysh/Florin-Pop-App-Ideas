// Hardcoded Javascript Object Definition for Mock Test Data
const people = [
  {
    name: "Alexander Wright",
    street: "742 Evergreen Terrace",
    city: "Springfield",
    state: "IL",
    country: "United States",
    telephone: "+1 (555) 0199",
    birthday: "September 14, 1988",
  },
  {
    name: "Elena Rostova",
    street: "Nevsky Prospect 45, Apt 12",
    city: "St. Petersburg",
    state: "Northwest",
    country: "Russia",
    telephone: "+7 (911) 234-5678",
    birthday: "May 22, 1993",
  },
  {
    name: "Chidi Anagonye",
    street: "12 Kuku Hill Bypass",
    city: "Accra",
    state: "Greater Accra",
    country: "Ghana",
    telephone: "+233 24 412 3456",
    birthday: "January 30, 1982",
  },
  {
    name: "Haruki Tanaka",
    street: "3-Chome-14 Minami-Aoyama",
    city: "Minato-ku, Tokyo",
    state: "Tokyo",
    country: "Japan",
    telephone: "+81 3 5555 0143",
    birthday: "November 08, 1995",
  },
  {
    name: "Siobhan O'Connor",
    street: "42 Merrion Square",
    city: "Dublin",
    state: "Leinster",
    country: "Ireland",
    telephone: "+353 1 496 0123",
    birthday: "July 04, 1990",
  },
];

const peopleList = document.getElementById("peopleList");
const detailsTarget = document.getElementById("detailsTarget");

// --- Render the Summary List View ---
function renderSummaryList() {
  peopleList.innerHTML = "";

  people.forEach((person, index) => {
    const listItem = document.createElement("li");
    listItem.className = "person-item";
    listItem.textContent = person.name;
    listItem.setAttribute("data-index", index);

    // Setup list item click interaction
    listItem.addEventListener("click", () => {
      handleProfileSelection(index, listItem);
    });

    peopleList.appendChild(listItem);
  });
}

// --- Handle Node Toggles and Cleanups ---
function handleProfileSelection(selectedIndex, clickedElement) {
  // Bonus Feature: Clear the selection effect from the previously chosen item
  const previouslySelected = peopleList.querySelector(".person-item.selected");
  if (previouslySelected) {
    previouslySelected.classList.remove("selected");
  }

  // Bonus Feature: Apply unique selection styling to the newly clicked node
  clickedElement.classList.add("selected");

  // Display the corresponding records inside the adjacent pane
  displayDetailedInformation(people[selectedIndex]);
}

// --- Update the Details View Pane ---
function displayDetailedInformation(person) {
  // Remove empty placeholder styling overrides if present
  detailsTarget.classList.remove("empty-state");
  detailsTarget.style.justifyContent = "flex-start";

  // Populate structural data cards
  detailsTarget.innerHTML = `
    <div class="info-header">
      <h3>${person.name}</h3>
    </div>
    <div class="info-grid">
      <div class="info-block">
        <span class="info-label">Telephone</span>
        <span class="info-value">${person.telephone}</span>
      </div>
      <div class="info-block">
        <span class="info-label">Birthday</span>
        <span class="info-value">${person.birthday}</span>
      </div>
      <div
        class="info-block"
        style="grid-column: 1 / -1;"
      >
        <span class="info-label">Full Address</span>
        <span class="info-value">
          ${person.street}<br />
          ${person.city}, ${person.state}<br />
          <strong>${person.country}</strong>
        </span>
      </div>
    </div>
  `;
}

// Application Entry Point Configuration Initialization
renderSummaryList();
