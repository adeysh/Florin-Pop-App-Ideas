/**
 * Core Customer Database Access Class Handler (IndexedDB Engine Wrapper)
 */
class Customer {
  constructor(dbName) {
    this.dbName = dbName;
    if (!window.indexedDB) {
      window.alert(
        "Your browser doesn't support a stable version of IndexedDB. System database features will not be available.",
      );
    }
  }

  /**
   * Remove all rows cleanly from the database Object Store container while preserving structures
   */
  removeAllRows = (onStart, onComplete) => {
    if (onStart) onStart();
    const request = indexedDB.open(this.dbName, 1);

    request.onerror = (event) => {
      systemLog(
        `removeAllRows - Database error: ${event.target.error.message}`,
        "warn",
      );
    };

    request.onsuccess = (event) => {
      systemLog(
        "Opening operational readwrite transaction window for truncation...",
        "info",
      );
      const db = event.target.result;

      // Safety patch: Check objectStore bounds to prevent downstream routing issues
      if (!db.objectStoreNames.contains("customers")) {
        systemLog(
          "Truncation sequence halted: The customers object store does not exist.",
          "warn",
        );
        if (onComplete) onComplete();
        db.close();
        return;
      }

      const txn = db.transaction("customers", "readwrite");

      txn.onerror = (event) => {
        systemLog(
          `removeAllRows - Txn operational failure: ${event.target.error.message}`,
          "warn",
        );
      };

      txn.oncomplete = () => {
        systemLog(
          "All records purged from the local object store storage context!",
          "success",
        );
        if (onComplete) onComplete();
        db.close();
      };

      const objectStore = txn.objectStore("customers");
      const clearRequest = objectStore.clear(); // Efficiently wipes store cleaner than manual key iteration loop loops

      clearRequest.onsuccess = () => {
        systemLog("Target object store container cleared cleanly.", "info");
      };
    };
  };

  /**
   * Populates the Customer database structure safely handles transaction constraints
   */
  initialLoad = (customerData, onStart, onComplete) => {
    if (onStart) onStart();
    const request = indexedDB.open(this.dbName, 1);

    request.onerror = (event) => {
      systemLog(
        `initialLoad - Database runtime error: ${event.target.error.message}`,
        "warn",
      );
    };

    // Fired structural schema management step if version target needs construction
    request.onupgradeneeded = (event) => {
      systemLog(
        "Database structural profile initialization triggered...",
        "info",
      );
      const db = event.target.result;
      const objectStore = db.createObjectStore("customers", {
        keyPath: "userid",
      });

      objectStore.onerror = (event) => {
        systemLog(
          `initialLoad - objectStore compilation failure: ${event.target.error.message}`,
          "warn",
        );
      };

      // Create tracking search engine indices
      objectStore.createIndex("name", "name", { unique: false });
      objectStore.createIndex("email", "email", { unique: true });
      systemLog(
        "Customers structural metadata indices successfully initialized.",
        "info",
      );
    };

    // Inject data rows inside success lifecycle container window safely
    request.onsuccess = (event) => {
      systemLog(
        "Structural integrity verified. Opening insert write stream transaction pipeline...",
        "info",
      );
      const db = event.target.result;
      const txn = db.transaction("customers", "readwrite");

      txn.oncomplete = () => {
        systemLog(
          "Transaction batch storage operational run finished successfully.",
          "success",
        );
        if (onComplete) onComplete();
        db.close();
      };

      txn.onerror = (event) => {
        systemLog(
          `initialLoad - Batch injection failed: ${event.target.error.message}`,
          "warn",
        );
      };

      const objectStore = txn.objectStore("customers");

      customerData.forEach((customer) => {
        systemLog(
          `Streaming data packet key target -> [UID: ${customer.userid}] into storage context`,
          "info",
        );
        objectStore.put(customer);
      });
    };
  };

  /**
   * Retrieves all rows via readonly cursor transaction streaming engine
   */
  queryAllRows = (onStart, onSuccess, onComplete) => {
    if (onStart) onStart();
    const request = indexedDB.open(this.dbName, 1);

    request.onerror = (event) => {
      systemLog(
        `queryAllRows - Runtime connection failure: ${event.target.error.message}`,
        "warn",
      );
    };

    request.onsuccess = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains("customers")) {
        systemLog(
          "Query channel failure: Target ObjectStore context missing.",
          "warn",
        );
        if (onSuccess) onSuccess([]);
        if (onComplete) onComplete();
        db.close();
        return;
      }

      const txn = db.transaction("customers", "readonly");
      const objectStore = txn.objectStore("customers");
      const records = [];

      // Open a high-speed pointer data iterator loop cursor context
      const cursorRequest = objectStore.openCursor();

      cursorRequest.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          records.push(cursor.value);
          cursor.continue(); // Progress transaction iterator read step forward
        } else {
          // Cursor iteration complete
          systemLog(
            `Query sequence parsed [Count: ${records.length} records retrieved].`,
            "success",
          );
          if (onSuccess) onSuccess(records);
        }
      };

      txn.oncomplete = () => {
        if (onComplete) onComplete();
        db.close();
      };

      txn.onerror = (event) => {
        systemLog(
          `queryAllRows - Iteration pipeline broken: ${event.target.error.message}`,
          "warn",
        );
      };
    };
  };
}

// --- Web Page Architecture Event Orchestration System ---
const DBNAME = "customer_db";

// DOM Selectors Infrastructure
const btnLoad = document.getElementById("btnLoad");
const btnQuery = document.getElementById("btnQuery");
const btnClear = document.getElementById("btnClear");
const notificationBanner = document.getElementById("notificationBanner");
const executionLogger = document.getElementById("executionLogger");
const queryViewer = document.getElementById("queryViewer");

/**
 * State Management Machine System
 * Sets buttons status per matrix requirements specified in spec sheet.
 */
function setConsoleInterfaceState(state) {
  switch (state) {
    case "INITIAL":
      btnLoad.disabled = false;
      btnQuery.disabled = false;
      btnClear.disabled = true;
      break;
    case "LOAD_CLICKED":
    case "QUERY_CLICKED":
      btnLoad.disabled = true;
      btnQuery.disabled = false;
      btnClear.disabled = false;
      break;
    case "CLEAR_CLICKED":
      btnLoad.disabled = false;
      btnQuery.disabled = false;
      btnClear.disabled = true;
      break;
  }
}

/**
 * Renders status values to the notification pane
 */
function updateNotificationBanner(msg, type = "idle") {
  notificationBanner.textContent = msg;
  notificationBanner.className = `banner-content status-${type}`;
  // History synchronization step requirement rule
  systemLog(
    `[Notification Sync]: ${msg}`,
    type === "complete" ? "success" : type === "running" ? "info" : "info",
  );
}

/**
 * Streams precise, historical trace logging output records to the left UI console pane
 */
function systemLog(text, category = "info") {
  const timestamp = new Date().toLocaleTimeString();
  const logBlock = document.createElement("span");
  logBlock.className = "log-entry";

  let textClass = "log-txt-info";
  if (category === "success") textClass = "log-txt-success";
  if (category === "warn") textClass = "log-txt-warn";

  logBlock.innerHTML = `<span class="log-time">[${timestamp}]</span><span class="${textClass}">${text}</span>`;
  executionLogger.appendChild(logBlock);
  executionLogger.scrollTop = executionLogger.scrollHeight;
}

/**
 * Renders a structured dataset grid into the dynamic display results pane
 */
function renderResultsTable(records) {
  if (!records || records.length === 0) {
    queryViewer.innerHTML = `
      <div class="empty-state">
        ⚠️ Database contains no rows matching display parameters. Run a Load data loop.
      </div>
      `;
    return;
  }

  let tableHTML = `
    <table class="db-table">
      <thead>
        <tr>
          <th>User ID</th>
          <th>Client Name</th>
          <th>Email Address</th>
          <th>Last Order Date</th>
          <th>YTD Sales Amount</th>
        </tr>
      </thead>
      <tbody>
  `;

  records.forEach((row) => {
    tableHTML += `
      <tr>
        <td><strong>#${row.userid}</strong></td>
        <td>${row.name}</td>
        <td>${row.email}</td>
        <td>${row.lastOrderDate || "N/A"}</td>
        <td><span style="color: #34d399; font-weight:700;">$${parseFloat(row.totalSalesYear || 0).toFixed(2)}</span></td>
      </tr>
    `;
  });

  tableHTML += `</tbody></table>`;
  queryViewer.innerHTML = tableHTML;
}

// --- Action Request Click Routing Functions ---

/**
 * Execution route handling database population routines
 */
const loadDB = () => {
  // Bonus Feature Requirement: Extended custom schema properties (Date, Sales Metrics)
  const customerData = [
    {
      userid: "444",
      name: "Bill",
      email: "bill@company.com",
      lastOrderDate: "2026-03-14",
      totalSalesYear: 1250.75,
    },
    {
      userid: "555",
      name: "Donna",
      email: "donna@home.org",
      lastOrderDate: "2026-05-22",
      totalSalesYear: 4890.0,
    },
    {
      userid: "777",
      name: "Alex",
      email: "alex@dev.net",
      lastOrderDate: "2026-07-02",
      totalSalesYear: 845.2,
    },
  ];

  let customer = new Customer(DBNAME);
  customer.initialLoad(
    customerData,
    () => {
      updateNotificationBanner(
        "Executing Operational Data Load Loop Pipeline...",
        "running",
      );
      setConsoleInterfaceState("LOAD_CLICKED");
    },
    () => {
      updateNotificationBanner(
        "Database Population Routine Processing Finalized Successfully.",
        "complete",
      );
    },
  );
};

/**
 * Execution route driving local query lookup logic
 */
const queryDB = () => {
  let customer = new Customer(DBNAME);
  customer.queryAllRows(
    () => {
      updateNotificationBanner(
        "Streaming ObjectStore Record Lookup Read Cursor Loop...",
        "running",
      );
      setConsoleInterfaceState("QUERY_CLICKED");
    },
    (dataset) => {
      renderResultsTable(dataset);
    },
    () => {
      updateNotificationBanner(
        "Data Engine Query Array Return Pipeline Completed.",
        "complete",
      );
    },
  );
};

/**
 * Execution route executing complete truncation data purge commands
 */
const clearDB = () => {
  let customer = new Customer(DBNAME);
  customer.removeAllRows(
    () => {
      updateNotificationBanner(
        "Initiating Local Database Store Purge Sequences...",
        "running",
      );
      setConsoleInterfaceState("CLEAR_CLICKED");
    },
    () => {
      updateNotificationBanner(
        "ObjectStore Truncation Run Finished successfully.",
        "complete",
      );
      renderResultsTable([]); // Clear active structural views
    },
  );
};

// Event Bindings Hooks Implementation
btnLoad.addEventListener("click", loadDB);
btnQuery.addEventListener("click", queryDB);
btnClear.addEventListener("click", clearDB);

// Initialize application state setup values
setConsoleInterfaceState("INITIAL");
systemLog(
  "IndexedDB terminal subsystem successfully bound and online.",
  "success",
);
