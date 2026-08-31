/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * Dynamic Rescheduling Dashboard & Interactive Threshold Calculator
 */

const ReschedulingModule = {
  init() {
    this.bindCalculatorEvents();
    this.renderReschedulingDashboard();
    this.renderCalculator();
  },

  bindCalculatorEvents() {
    const calcHours = document.getElementById("calc-travel-hours");
    const calcMins = document.getElementById("calc-travel-mins");
    const calcRange = document.getElementById("calc-travel-slider");

    if (calcHours && calcRange) {
      calcHours.addEventListener("input", (e) => {
        const h = Number(e.target.value) || 1;
        calcRange.value = h;
        this.renderCalculator();
      });
    }

    if (calcMins) {
      calcMins.addEventListener("input", () => this.renderCalculator());
    }

    if (calcRange && calcHours) {
      calcRange.addEventListener("input", (e) => {
        calcHours.value = e.target.value;
        this.renderCalculator();
      });
    }

    const btnConfirm = document.getElementById("btn-confirm-rescheduling");
    if (btnConfirm) {
      btnConfirm.addEventListener("click", () => this.confirmRescheduling());
    }
  },

  confirmRescheduling() {
    const state = AppState.get();
    const resched = state.rescheduling;

    if (!resched.isRescheduled) {
      alert("No rescheduling required. Your slot is on schedule.");
      return;
    }

    const newSlot = resched.suggestedSlot || "12:00 PM";
    AppState.updateNested("scheduling", { selectedSlot: newSlot, initialEta: newSlot });
    AppState.updateNested("rescheduling", {
      confirmedNewSlot: newSlot,
      actionMessage: `✓ Rescheduling confirmed! Your new official slot is ${newSlot}.`,
    });

    NotificationModule.addNotification({
      title: "Rescheduling Confirmed",
      message: `You have successfully accepted the new procurement slot: ${newSlot} at ${state.selectedCentre.name}.`,
      type: "success",
      badge: "SLOT CONFIRMED",
    });

    this.renderReschedulingDashboard();
  },

  renderReschedulingDashboard() {
    const state = AppState.get();
    const resched = state.rescheduling;
    const farmer = state.farmer;
    const thresholdData = ThresholdEngine.calculateThreshold(
      resched.expectedTravelHours || 5,
      resched.expectedTravelMinutes || 0
    );

    const elOrigSlot = document.getElementById("resched-orig-slot");
    const elTravelTime = document.getElementById("resched-travel-time");
    const elThresholdGap = document.getElementById("resched-threshold-gap");
    const elDelay = document.getElementById("resched-current-delay");
    const elStatus = document.getElementById("resched-status-badge");
    const elOrigEta = document.getElementById("resched-orig-eta");
    const elNewEta = document.getElementById("resched-new-eta");
    const elNewSlot = document.getElementById("resched-new-slot");
    const elActionMsg = document.getElementById("resched-action-message");
    const bannerBox = document.getElementById("resched-decision-banner");

    if (elOrigSlot) elOrigSlot.textContent = resched.originalSlot;
    if (elTravelTime) elTravelTime.textContent = thresholdData.travelFormatted;
    if (elThresholdGap) elThresholdGap.textContent = thresholdData.thresholdGapFormatted;
    if (elDelay) elDelay.textContent = ThresholdEngine.formatDuration(resched.currentDelayMin);
    
    if (elStatus) {
      elStatus.className = `status-pill status-${resched.statusType.toLowerCase().replace(/_/g, "-")}`;
      elStatus.textContent = resched.statusLabel;
    }

    if (elOrigEta) elOrigEta.textContent = resched.originalEta;
    if (elNewEta) elNewEta.textContent = resched.newEta;
    if (elNewSlot) elNewSlot.textContent = resched.suggestedSlot;

    if (elActionMsg) elActionMsg.textContent = resched.actionMessage;

    if (bannerBox) {
      if (resched.statusType === "ON_TIME") {
        bannerBox.className = "decision-banner banner-ontime";
        bannerBox.innerHTML = `
          <div class="d-icon">✅</div>
          <div>
            <strong>Operations On Schedule:</strong> Current delay is 0 mins. Slot ${resched.originalSlot} is locked.
          </div>
        `;
      } else if (resched.statusType === "MINOR_DELAY") {
        bannerBox.className = "decision-banner banner-minor";
        bannerBox.innerHTML = `
          <div class="d-icon">🛡️</div>
          <div>
            <strong>Minor Delay (${ThresholdEngine.formatDuration(resched.currentDelayMin)}):</strong> Delay is within the ${thresholdData.thresholdGapFormatted} threshold gap. <strong>No rescheduling required</strong>. Slot ${resched.originalSlot} is maintained without disturbance.
          </div>
        `;
      } else {
        bannerBox.className = "decision-banner banner-crossed";
        bannerBox.innerHTML = `
          <div class="d-icon">⚠️</div>
          <div>
            <strong>Threshold Crossed (${ThresholdEngine.formatDuration(resched.currentDelayMin)} > ${thresholdData.thresholdGapFormatted}):</strong> Delay exceeds threshold! ETA recalculated to <strong>${resched.newEta}</strong>. Suggested new slot: <strong>${resched.suggestedSlot}</strong>.
          </div>
        `;
      }
    }
  },

  renderCalculator() {
    const hoursInput = document.getElementById("calc-travel-hours");
    const minsInput = document.getElementById("calc-travel-mins");

    const hours = hoursInput ? Number(hoursInput.value) || 0 : 5;
    const mins = minsInput ? Number(minsInput.value) || 0 : 0;

    const calc = ThresholdEngine.calculateThreshold(hours, mins);

    const outTravel = document.getElementById("calc-out-travel");
    const outBuffer = document.getElementById("calc-out-buffer");
    const outThreshold = document.getElementById("calc-out-threshold");
    const outMath = document.getElementById("calc-out-math");

    if (outTravel) outTravel.textContent = calc.travelFormatted;
    if (outBuffer) outBuffer.textContent = `${calc.bufferPercent}% (Locked)`;
    if (outThreshold) outThreshold.textContent = calc.thresholdGapFormatted;
    if (outMath) {
      outMath.textContent = `${calc.travelFormatted} × 25% = ${calc.thresholdGapFormatted} (${calc.thresholdFractionalHours})`;
    }
  },

  setCalculatorPreset(hours, mins = 0) {
    const hInput = document.getElementById("calc-travel-hours");
    const mInput = document.getElementById("calc-travel-mins");
    const slider = document.getElementById("calc-travel-slider");

    if (hInput) hInput.value = hours;
    if (mInput) mInput.value = mins;
    if (slider) slider.value = hours;

    this.renderCalculator();
  },
};
