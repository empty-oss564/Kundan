/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * Slot Scheduling & Digital Token Generation Layer
 */

const SchedulingModule = {
  getSlots() {
    return MOCK_TIME_SLOTS;
  },

  selectSlot(slotTime) {
    AppState.updateNested("scheduling", { selectedSlot: slotTime, initialEta: slotTime });
    AppState.updateNested("rescheduling", { originalSlot: slotTime, originalEta: slotTime });
    this.renderSlotGrid();
  },

  generateToken() {
    const state = AppState.get();
    const farmer = state.farmer;
    const centre = state.selectedCentre;
    const scheduling = state.scheduling;
    const selectedSlot = scheduling.selectedSlot || "10:00 AM";

    const tokenNumber = "KPR-1042";
    const issuedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const thresholdData = ThresholdEngine.calculateThreshold(
      farmer.expectedTravelHours || 5,
      farmer.expectedTravelMinutes || 0
    );

    const tokenData = {
      selectedSlot,
      tokenNumber,
      tokenGeneratedAt: issuedAt,
      initialEta: selectedSlot,
      status: "Confirmed",
      qrMockId: `QR-${tokenNumber}-${Date.now().toString().slice(-4)}`,
    };

    AppState.set({
      scheduling: tokenData,
      rescheduling: {
        originalSlot: selectedSlot,
        expectedTravelHours: farmer.expectedTravelHours || 5,
        expectedTravelMinutes: farmer.expectedTravelMinutes || 0,
        thresholdGapMin: thresholdData.thresholdGapMin,
        currentDelayMin: 0,
        statusType: "ON_TIME",
        statusLabel: "On Schedule",
        originalEta: selectedSlot,
        newEta: selectedSlot,
        suggestedSlot: selectedSlot,
        isRescheduled: false,
        confirmedNewSlot: null,
        actionMessage: "Existing slot maintained • No rescheduling needed.",
      },
    });

    NotificationModule.addNotification({
      title: `Token ${tokenNumber} Generated`,
      message: `Confirmed slot at ${centre.name} for ${selectedSlot}. Expected Travel Time: ${thresholdData.travelFormatted}, Threshold Gap: ${thresholdData.thresholdGapFormatted}.`,
      type: "success",
      badge: "SLOT CONFIRMED",
    });

    this.renderTokenCard();

    const tokenCard = document.getElementById("generated-token-card");
    if (tokenCard) {
      tokenCard.scrollIntoView({ behavior: "smooth" });
    }
  },

  renderSlotGrid(containerId = "slots-grid-container") {
    const container = document.getElementById(containerId);
    if (!container) return;

    const state = AppState.get();
    const currentSelected = state.scheduling.selectedSlot || "10:00 AM";

    container.innerHTML = MOCK_TIME_SLOTS.map((slot) => {
      const isSelected = slot.time === currentSelected;
      const isDisabled = !!slot.disabled;

      return `
        <button type="button" 
                class="slot-button ${slot.badgeClass} ${isSelected ? "slot-selected" : ""} ${isDisabled ? "slot-disabled" : ""}"
                ${isDisabled ? "disabled" : ""}
                onclick="SchedulingModule.selectSlot('${slot.time}')">
          <span class="slot-time-text">${slot.time}</span>
          <span class="slot-status-text">${slot.status}</span>
        </button>
      `;
    }).join("");
  },

  renderTokenCard(containerId = "generated-token-card") {
    const container = document.getElementById(containerId);
    if (!container) return;

    const state = AppState.get();
    const farmer = state.farmer;
    const centre = state.selectedCentre;
    const sched = state.scheduling;
    const thresholdData = ThresholdEngine.calculateThreshold(
      farmer.expectedTravelHours || 5,
      farmer.expectedTravelMinutes || 0
    );

    container.innerHTML = `
      <div class="digital-token-ticket">
        <div class="token-top-strip">
          <div class="token-header-info">
            <span class="gov-badge">KRISHIPROCURE-R • DIGITAL PROCUREMENT PASS</span>
            <h2 class="token-id-hero">${sched.tokenNumber}</h2>
            <span class="token-gen-time">Issued: ${sched.tokenGeneratedAt}</span>
          </div>
          <div class="token-qr-block">
            <div class="simulated-qr"></div>
            <span class="qr-auth-text">VERIFIED TOKEN</span>
          </div>
        </div>

        <div class="token-body-grid">
          <div class="token-field">
            <span class="f-label">Farmer Name:</span>
            <span class="f-val"><strong>${farmer.farmerName}</strong> (${farmer.farmerId})</span>
          </div>
          <div class="token-field">
            <span class="f-label">Crop & Quantity:</span>
            <span class="f-val">${farmer.cropName} • <strong>${farmer.quantity} Quintals</strong></span>
          </div>
          <div class="token-field">
            <span class="f-label">Selected Centre:</span>
            <span class="f-val"><strong>${centre.name}</strong></span>
          </div>
          <div class="token-field">
            <span class="f-label">Route Info:</span>
            <span class="f-val">${centre.routeInfo} (${centre.distanceKm} km)</span>
          </div>
        </div>

        <div class="token-threshold-highlight">
          <div class="t-highlight-item">
            <span class="th-label">ASSIGNED SLOT</span>
            <span class="th-value text-primary">${sched.selectedSlot}</span>
          </div>
          <div class="t-highlight-item">
            <span class="th-label">EXPECTED TRAVEL TIME</span>
            <span class="th-value">${thresholdData.travelFormatted}</span>
          </div>
          <div class="t-highlight-item">
            <span class="th-label">THRESHOLD GAP (25%)</span>
            <span class="th-value text-amber">${thresholdData.thresholdGapFormatted}</span>
          </div>
        </div>

        <div class="token-footer-bar">
          <div class="token-guideline">
            🛡️ <strong>Threshold Protection Active:</strong> Minor delays up to <strong>${thresholdData.thresholdGapFormatted}</strong> will NOT alter your slot.
          </div>
          <div class="token-btn-row">
            <button class="btn btn-primary btn-sm" onclick="AppRouter.navigate('live-queue')">
              View Live Queue Dashboard →
            </button>
            <button class="btn btn-gold btn-sm" onclick="AppRouter.navigate('tracking')">
              Track Journey & Delays →
            </button>
          </div>
        </div>
      </div>
    `;
  },
};
