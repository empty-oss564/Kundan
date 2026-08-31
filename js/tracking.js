/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * Farmer Tracking & Journey Delay Simulation Layer
 */

const TrackingModule = {
  startJourney() {
    AppState.updateNested("tracking", {
      journeyStage: "TRAVELLING",
      progressPercent: 30,
      journeyStatusText: "Departed from Village Rampur. Travelling via State Highway 12.",
    });

    NotificationModule.addNotification({
      title: "Journey Started",
      message: "Farmer is en-route to Green Valley Procurement Centre. Expected travel window active.",
      type: "info",
      badge: "EN-ROUTE",
    });

    this.renderTrackingView();
  },

  simulateDelay(delayMinutes, simulationLabel = "CUSTOM") {
    const state = AppState.get();
    const farmer = state.farmer;
    const originalSlot = state.scheduling.selectedSlot || "10:00 AM";

    const hours = farmer.expectedTravelHours || 5;
    const mins = farmer.expectedTravelMinutes || 0;

    const evalResult = ThresholdEngine.evaluateDelay(delayMinutes, hours, mins, originalSlot);

    let stage = state.tracking.journeyStage || "TRAVELLING";
    let progress = 55;
    if (delayMinutes >= 90) {
      stage = "APPROACHING CENTRE";
      progress = 75;
    }

    AppState.updateNested("tracking", {
      journeyStage: stage,
      progressPercent: progress,
      appliedDelayMin: delayMinutes,
      lastDelaySimulationType: simulationLabel,
      currentEta: evalResult.newEta,
      journeyStatusText: evalResult.description,
    });

    AppState.updateNested("rescheduling", {
      originalSlot,
      expectedTravelHours: hours,
      expectedTravelMinutes: mins,
      thresholdGapMin: evalResult.thresholdData.thresholdGapMin,
      currentDelayMin: delayMinutes,
      statusType: evalResult.statusType,
      statusLabel: evalResult.status,
      originalEta: originalSlot,
      newEta: evalResult.newEta,
      suggestedSlot: evalResult.suggestedSlot,
      actionMessage: evalResult.action,
      isRescheduled: evalResult.isCrossed,
    });

    if (evalResult.notificationText) {
      NotificationModule.addNotification({
        title: evalResult.isCrossed ? "⚠️ Threshold Crossed: Slot Rescheduled" : "🛡️ Minor Delay Detected",
        message: evalResult.notificationText,
        type: evalResult.isCrossed ? "warning" : "info",
        badge: evalResult.isCrossed ? "SLOT RESCHEDULED" : "SLOT MAINTAINED",
      });
    }

    this.renderTrackingView();

    if (window.ReschedulingModule) {
      window.ReschedulingModule.renderReschedulingDashboard();
    }
  },

  resetJourney() {
    const state = AppState.get();
    const originalSlot = state.scheduling.selectedSlot || "10:00 AM";

    AppState.updateNested("tracking", {
      journeyStage: "FARMER HOME",
      progressPercent: 10,
      appliedDelayMin: 0,
      lastDelaySimulationType: "RESET",
      currentEta: originalSlot,
      journeyStatusText: "Ready to depart from Village Rampur.",
    });

    this.simulateDelay(0, "RESET");

    NotificationModule.addNotification({
      title: "Journey Reset",
      message: "Farmer journey and delays reset to default state (0 min delay, 10:00 AM ETA).",
      type: "info",
      badge: "RESET",
    });
  },

  renderTrackingView() {
    const state = AppState.get();
    const farmer = state.farmer;
    const centre = state.selectedCentre;
    const tracking = state.tracking;
    const resched = state.rescheduling;

    const thresholdData = ThresholdEngine.calculateThreshold(
      farmer.expectedTravelHours || 5,
      farmer.expectedTravelMinutes || 0
    );

    const progressFill = document.getElementById("tracking-progress-fill");
    if (progressFill) {
      progressFill.style.width = `${tracking.progressPercent}%`;
    }

    const stages = ["FARMER HOME", "TRAVELLING", "APPROACHING CENTRE", "PROCUREMENT CENTRE"];
    stages.forEach((st, idx) => {
      const nodeEl = document.getElementById(`track-node-${idx + 1}`);
      if (nodeEl) {
        nodeEl.classList.remove("node-active", "node-completed");
        const currentIdx = stages.indexOf(tracking.journeyStage);
        if (idx < currentIdx) nodeEl.classList.add("node-completed");
        if (idx === currentIdx) nodeEl.classList.add("node-active");
      }
    });

    const elTravelTime = document.getElementById("track-expected-travel");
    const elThreshold = document.getElementById("track-threshold-gap");
    const elDelay = document.getElementById("track-current-delay");
    const elEta = document.getElementById("track-current-eta");
    const elStatusBadge = document.getElementById("track-status-badge");
    const elStatusMsg = document.getElementById("track-status-message");

    if (elTravelTime) elTravelTime.textContent = thresholdData.travelFormatted;
    if (elThreshold) elThreshold.textContent = thresholdData.thresholdGapFormatted;
    if (elDelay) elDelay.textContent = ThresholdEngine.formatDuration(tracking.appliedDelayMin);
    if (elEta) elEta.textContent = tracking.currentEta;

    if (elStatusBadge) {
      elStatusBadge.className = `status-pill status-${resched.statusType.toLowerCase().replace(/_/g, "-")}`;
      elStatusBadge.textContent = resched.statusLabel;
    }

    if (elStatusMsg) {
      elStatusMsg.innerHTML = tracking.journeyStatusText;
    }
  },
};
