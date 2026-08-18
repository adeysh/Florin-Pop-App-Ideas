const API_ENDPOINT = "https://www.githubstatus.com/api/v2/summary.json";

const btnGetStatus = document.getElementById("btnGetStatus");
const btnIcon = btnGetStatus.querySelector(".btn-icon");
const lastUpdatedEl = document.getElementById("lastUpdated");
const overallBanner = document.getElementById("systemOverallBanner");
const overallStatusText = document.getElementById("overallStatusText");
const componentsGrid = document.getElementById("componentsGrid");
const incidentsContainer = document.getElementById("incidentsContainer");
const incidentsList = document.getElementById("incidentsList");

/**
 * Main function to fetch and process GitHub Status data
 */
async function fetchGitHubStatus() {
  setLoadingState(true);

  try {
    const response = await fetch(API_ENDPOINT);
    if (!response.ok) {
      throw new Error(`API responded with HTTP status ${response.status}`);
    }

    const data = await response.json();
    renderOverallStatus(data.status);
    renderComponents(data.components);
    renderIncidents(data.incidents);

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    lastUpdatedEl.textContent = `Last checked: ${timestamp}`;
  } catch (error) {
    console.error("Failed to fetch GitHub status:", error);
    renderErrorState(error.message);
  } finally {
    setLoadingState(false);
  }
}

/**
 * Renders the top overall system health indicator
 */
function renderOverallStatus(status) {
  overallBanner.className = "overall-banner"; // Reset classes
  overallStatusText.textContent = status.description || "Status Unknown";

  switch (status.indicator) {
    case "none":
      overallBanner.classList.add("banner-operational");
      break;
    case "minor":
      overallBanner.classList.add("banner-degraded");
      break;
    case "major":
    case "critical":
      overallBanner.classList.add("banner-major");
      break;
    default:
      overallBanner.classList.add("banner-loading");
  }
}

/**
 * Renders all GitHub components (Git, API, Issues, PRs, Pages, Actions, etc.)
 */
function renderComponents(components) {
  componentsGrid.innerHTML = "";

  // Filter out top-level parent containers if we only want individual services, or render main showcase items
  const relevantComponents = components.filter((c) => !c.group && c.showcase);

  if (relevantComponents.length === 0) {
    componentsGrid.innerHTML = "<p>No service components returned by API.</p>";
    return;
  }

  relevantComponents.forEach((comp) => {
    const card = document.createElement("div");
    card.className = "component-card";

    const statusInfo = formatStatus(comp.status);
    card.classList.add(statusInfo.cardClass);

    card.innerHTML = `
        <div class="card-header">
          <span class="component-name">${escapeHTML(comp.name)}</span>
          <span class="status-badge">${statusInfo.label}</span>
        </div>
        <div class="card-footer">
          <small class="text-muted">Updated: ${new Date(comp.updated_at).toLocaleTimeString()}</small>
        </div>
      `;

    componentsGrid.appendChild(card);
  });
}

/**
 * Renders active incident reports (Bonus Feature)
 */
function renderIncidents(incidents) {
  if (!incidents || incidents.length === 0) {
    incidentsContainer.classList.add("hidden");
    return;
  }

  incidentsList.innerHTML = "";
  incidentsContainer.classList.remove("hidden");

  incidents.forEach((inc) => {
    const item = document.createElement("div");
    item.className = "incident-item";
    item.innerHTML = `
        <strong>${escapeHTML(inc.name)}</strong> - <span class="text-muted">${escapeHTML(inc.status)}</span>
        <p>${escapeHTML(inc.incident_updates[0]?.body || "No details provided.")}</p>
      `;
    incidentsList.appendChild(item);
  });
}

/**
 * Maps raw API status strings to visual classes and labels
 */
function formatStatus(status) {
  switch (status) {
    case "operational":
      return { label: "Operational", cardClass: "is-operational" };
    case "degraded_performance":
      return { label: "Degraded", cardClass: "is-degraded" };
    case "partial_outage":
      return { label: "Partial Outage", cardClass: "is-outage" };
    case "major_outage":
      return { label: "Major Outage", cardClass: "is-outage" };
    default:
      return { label: status.replace("_", " "), cardClass: "is-degraded" };
  }
}

/**
 * Manages button disabled state and spinner animations
 */
function setLoadingState(isLoading) {
  btnGetStatus.disabled = isLoading;
  if (isLoading) {
    btnIcon.classList.add("spinning");
  } else {
    btnIcon.classList.remove("spinning");
  }
}

/**
 * Renders error feedback if network/API fails
 */
function renderErrorState(message) {
  overallBanner.className = "overall-banner banner-major";
  overallStatusText.textContent = `Error loading status: ${message}`;
  componentsGrid.innerHTML = `
      <div class="error-box" style="grid-column: 1 / -1; color: #ff7b72; padding: 1rem; text-align: center;">
        ⚠️ Unable to retrieve GitHub system status. Check your internet connection or try again.
      </div>
    `;
}

function escapeHTML(str) {
  return str.replace(
    /[&<>'"]/g,
    (tag) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;",
      })[tag] || tag,
  );
}

// --- Event Listeners ---
btnGetStatus.addEventListener("click", fetchGitHubStatus);

// Initial status fetch on page load
fetchGitHubStatus();
