/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * Live Queue Telemetry & Status Management Layer
 */

const QueueModule = {
  advanceQueue() {
    const state = AppState.get();
    const records = [...state.queueRecords];

    // Shift statuses to simulate progress
    for (let i = 0; i < records.length; i++) {
      if (records[i].status === "Processing") {
        records[i].status = "Completed";
      } else if (records[i].status === "At Centre") {
        records[i].status = "Processing";
      } else if (records[i].status === "Approaching") {
        records[i].status = "At Centre";
      } else if (records[i].status === "Waiting" && i > 0 && records[i - 1].status === "At Centre") {
        records[i].status = "Approaching";
      }
    }

    AppState.set({ queueRecords: records });

    NotificationModule.addNotification({
      title: "Live Queue Advanced",
      message: "Weighbridge processing updated. Token statuses shifted forward.",
      type: "info",
      badge: "QUEUE UPDATED",
    });

    this.renderQueueDashboard();
  },

  renderQueueDashboard() {
    const state = AppState.get();
    const records = state.queueRecords || MOCK_QUEUE_RECORDS;
    const centre = state.selectedCentre;

    const tbody = document.getElementById("live-queue-tbody");
    if (tbody) {
      tbody.innerHTML = records.map((r) => {
        let statusBadge = "status-registered";
        if (r.status === "Completed") statusBadge = "status-completed";
        if (r.status === "Processing") statusBadge = "status-processing";
        if (r.status === "At Centre") statusBadge = "status-at-centre";
        if (r.status === "Approaching") statusBadge = "status-approaching";
        if (r.status === "Waiting") statusBadge = "status-waiting";

        return `
          <tr class="${r.isUser ? "user-row-highlight" : ""}">
            <td><strong>${r.token}</strong> ${r.isUser ? `<span class="user-tag">YOU</span>` : ""}</td>
            <td>${r.farmer}</td>
            <td>${r.quantity}</td>
            <td><span class="status-pill ${statusBadge}">● ${r.status}</span></td>
            <td><strong>${r.eta}</strong></td>
          </tr>
        `;
      }).join("");
    }

    // Update Telemetry Header metrics
    const elReg = document.getElementById("q-total-registered");
    const elQueue = document.getElementById("q-current-queue");
    const elAhead = document.getElementById("q-farmers-ahead");
    const elToken = document.getElementById("q-current-token");
    const elRate = document.getElementById("q-processing-rate");
    const elSlots = document.getElementById("q-available-slots");
    const elWait = document.getElementById("q-avg-wait");

    if (elReg) elReg.textContent = centre.registeredFarmers || 48;
    if (elQueue) elQueue.textContent = centre.currentQueue || 12;
    if (elAhead) elAhead.textContent = "4 Farmers";
    if (elToken) elToken.textContent = "KPR-1040";
    if (elRate) elRate.textContent = `${centre.processingRateQph || 20} Qtl/hr`;
    if (elSlots) elSlots.textContent = `${centre.availableSlots || 18} Slots`;
    if (elWait) elWait.textContent = `~${centre.estimatedWaitMin || 35} mins`;
  },
};
