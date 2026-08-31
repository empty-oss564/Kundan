/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * Farmer Registration Layer & Dynamic Travel Time / Threshold Calculator
 */

const RegistrationModule = {
  init() {
    this.bindEvents();
    this.updateThresholdPreview();
  },

  bindEvents() {
    const hoursInput = document.getElementById("reg-travel-hours");
    const minutesInput = document.getElementById("reg-travel-minutes");
    const form = document.getElementById("farmer-registration-form");

    if (hoursInput) {
      hoursInput.addEventListener("input", () => this.updateThresholdPreview());
    }
    if (minutesInput) {
      minutesInput.addEventListener("input", () => this.updateThresholdPreview());
    }

    if (form) {
      form.addEventListener("submit", (e) => this.handleRegistration(e));
    }
  },

  updateThresholdPreview() {
    const hoursInput = document.getElementById("reg-travel-hours");
    const minutesInput = document.getElementById("reg-travel-minutes");

    const hours = hoursInput ? Number(hoursInput.value) || 0 : 5;
    const minutes = minutesInput ? Number(minutesInput.value) || 0 : 0;

    const calc = ThresholdEngine.calculateThreshold(hours, minutes);

    const dispTravel = document.getElementById("preview-expected-travel");
    const dispBuffer = document.getElementById("preview-buffer-factor");
    const dispThreshold = document.getElementById("preview-threshold-gap");
    const dispFormula = document.getElementById("preview-formula-math");

    if (dispTravel) dispTravel.textContent = calc.travelFormatted;
    if (dispBuffer) dispBuffer.textContent = `${calc.bufferPercent}% (Locked)`;
    if (dispThreshold) dispThreshold.textContent = calc.thresholdGapFormatted;
    if (dispFormula) {
      dispFormula.textContent = `${calc.travelFormatted} × 25% = ${calc.thresholdGapFormatted} (${calc.thresholdFractionalHours})`;
    }
  },

  handleRegistration(e) {
    e.preventDefault();

    const name = document.getElementById("reg-farmer-name")?.value.trim() || "Ramesh Kumar";
    const mobile = document.getElementById("reg-farmer-phone")?.value.trim() || "+91 98765 12345";
    const village = document.getElementById("reg-farmer-village")?.value.trim() || "Village Rampur";
    const district = document.getElementById("reg-farmer-district")?.value.trim() || "North District";
    const cropId = document.getElementById("reg-farmer-crop")?.value || "wheat";
    const quantity = Number(document.getElementById("reg-farmer-qty")?.value) || 25;
    const location = document.getElementById("reg-farmer-location")?.value.trim() || `${village} (${district})`;
    const preferredDate = document.getElementById("reg-preferred-date")?.value || "2026-09-02";
    const preferredTime = document.getElementById("reg-preferred-time")?.value || "10:00 AM";
    const centreId = document.getElementById("reg-procurement-centre")?.value || "centre-1";

    const hours = Number(document.getElementById("reg-travel-hours")?.value) || 5;
    const minutes = Number(document.getElementById("reg-travel-minutes")?.value) || 0;

    const cropObj = MOCK_CROPS.find((c) => c.id === cropId) || MOCK_CROPS[0];
    const centreObj = MOCK_CENTRES.find((c) => c.id === centreId) || MOCK_CENTRES[0];
    const thresholdData = ThresholdEngine.calculateThreshold(hours, minutes);

    const farmerId = `FID-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    AppState.set({
      farmer: {
        farmerId,
        farmerName: name,
        mobile,
        village,
        district,
        cropId,
        cropName: cropObj.name,
        quantity,
        location,
        preferredDate,
        preferredTime,
        selectedCentreId: centreId,
        expectedTravelHours: hours,
        expectedTravelMinutes: minutes,
        thresholdGapMin: thresholdData.thresholdGapMin,
        isRegistered: true,
      },
      selectedCentre: centreObj,
    });

    NotificationModule.addNotification({
      title: "Farmer Registration Successful",
      message: `Farmer ${name} registered (${cropObj.name}, ${quantity} Qtl). Expected Travel Time: ${thresholdData.travelFormatted}, Threshold Gap: ${thresholdData.thresholdGapFormatted}.`,
      type: "success",
      badge: "REGISTERED",
    });

    const successCard = document.getElementById("registration-success-card");
    const idDisplay = document.getElementById("succ-farmer-id");
    if (idDisplay) idDisplay.textContent = farmerId;
    if (successCard) {
      successCard.classList.remove("hidden");
      successCard.scrollIntoView({ behavior: "smooth" });
    }
  },
};
