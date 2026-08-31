/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * 14-Step Judge Demo Tour & Automated Guided Controller Layer
 */

const JudgeDemoGuide = {
  steps: [
    {
      step: 1,
      title: "STEP 1: Farmer Registration",
      targetView: "registration",
      summary: "Farmer Ramesh Kumar registers with 25 Quintals of Wheat from Village Rampur.",
      detail: "Farmer enters personal and crop details, ready to choose an optimal procurement centre.",
      action: () => {
        AppState.set({
          farmer: { ...DEMO_FARMER_DEFAULTS, isRegistered: true },
        });
      },
    },
    {
      step: 2,
      title: "STEP 2: Centre Recommendation",
      targetView: "recommendation",
      summary: "System evaluates nearby APMC mandis and highlights Green Valley Procurement Centre.",
      detail: "Recommendation considers Distance (30 km), Queue (12 farmers), Available Slots (18), and Yard Capacity (70%).",
      action: () => {
        RecommendationModule.selectCentre("centre-1");
      },
    },
    {
      step: 3,
      title: "STEP 3: Queue / Capacity Check",
      targetView: "recommendation",
      summary: "Live yard telemetry verified: 70% capacity utilized, 35 min average turnaround.",
      detail: "Avoids severe yard congestion at closer block mandis (which have 88% congestion).",
      action: () => {},
    },
    {
      step: 4,
      title: "STEP 4: Slot Selection",
      targetView: "scheduling",
      summary: "Farmer selects an available morning procurement slot (10:00 AM).",
      detail: "Slots prevent simultaneous uncoordinated arrivals, distributing farmer load across operational hours.",
      action: () => {
        SchedulingModule.selectSlot("10:00 AM");
      },
    },
    {
      step: 5,
      title: "STEP 5: Token Generation",
      targetView: "scheduling",
      summary: "Digital Token KPR-1042 generated with official digital pass & QR verification.",
      detail: "Contains farmer ID, crop quota, assigned slot time (10:00 AM), and mandi location.",
      action: () => {
        SchedulingModule.generateToken();
      },
    },
    {
      step: 6,
      title: "STEP 6: Farmer Enters Expected Travel Time",
      targetView: "registration",
      summary: "Farmer enters Expected Travel Time = 5 Hours (based on local road, tractor speed & weather).",
      detail: "System does NOT force a fixed 30 km/h formula. The farmer's own realistic estimate is respected.",
      action: () => {
        AppState.updateNested("farmer", { expectedTravelHours: 5, expectedTravelMinutes: 0 });
        RegistrationModule.updateThresholdPreview();
      },
    },
    {
      step: 7,
      title: "STEP 7: 25% Threshold Calculation",
      targetView: "rescheduling",
      summary: "Formula: 5 Hours × 25% = 1.25 Hours = 1 Hour 15 Minutes Threshold Gap.",
      detail: "Buffer factor is locked at 25%. Threshold Gap (75 min) is calculated dynamically for this journey.",
      action: () => {
        ReschedulingModule.setCalculatorPreset(5, 0);
      },
    },
    {
      step: 8,
      title: "STEP 8: Journey Started",
      targetView: "tracking",
      summary: "Farmer begins journey via State Highway 12 towards Green Valley Centre.",
      detail: "Real-time tracking and delay monitoring are activated with 10:00 AM baseline ETA.",
      action: () => {
        TrackingModule.startJourney();
      },
    },
    {
      step: 9,
      title: "STEP 9: Minor Delay (45 Min Delay)",
      targetView: "tracking",
      summary: "45 Min Delay ≤ 1 Hr 15 Min Threshold → Minor Delay → NO Rescheduling!",
      detail: "Small delay is absorbed within the 25% buffer. Slot 10:00 AM is maintained without confusing the farmer.",
      action: () => {
        TrackingModule.simulateDelay(45, "30_MIN");
      },
    },
    {
      step: 10,
      title: "STEP 10: Threshold Crossed (1 Hr 30 Min Delay)",
      targetView: "tracking",
      summary: "1 Hr 30 Min Delay > 1 Hr 15 Min Threshold → THRESHOLD CROSSED!",
      detail: "Significant delay exceeds buffer. System triggers dynamic rescheduling engine to prevent yard bottleneck.",
      action: () => {
        TrackingModule.simulateDelay(90, "1_HOUR_30_MIN");
      },
    },
    {
      step: 11,
      title: "STEP 11: ETA Recalculation",
      targetView: "rescheduling",
      summary: "Arrival ETA recalculated from 10:00 AM to 11:30 AM.",
      detail: "Real-time recalculation avoids farmer idling in long yard queues upon late arrival.",
      action: () => {
        ReschedulingModule.renderReschedulingDashboard();
      },
    },
    {
      step: 12,
      title: "STEP 12: Dynamic Rescheduling",
      targetView: "rescheduling",
      summary: "Next suitable available slot (12:00 PM) suggested and confirmed.",
      detail: "Mandi capacity is preserved and farmer is allocated a fresh guaranteed weighbridge slot.",
      action: () => {
        ReschedulingModule.confirmRescheduling();
      },
    },
    {
      step: 13,
      title: "STEP 13: Farmer Notification",
      targetView: "notifications",
      summary: "Push & SMS notification delivered: 'Delay exceeded threshold. Rescheduled to 12:00 PM.'",
      detail: "Zero notification spam on small delays, but prompt, actionable alerts on significant changes.",
      action: () => {
        NotificationModule.renderNotificationsList();
      },
    },
    {
      step: 14,
      title: "STEP 14: Procurement Completion",
      targetView: "live-queue",
      summary: "Farmer reaches mandi at 12:00 PM. Electronic weighment & quality check completed!",
      detail: "End-to-end transparent, predictable, and stress-free procurement lifecycle achieved.",
      action: () => {
        QueueModule.advanceQueue();
      },
    },
  ],

  autoPlayTimer: null,

  goToStep(stepNumber) {
    const total = this.steps.length;
    const bounded = Math.max(1, Math.min(total, stepNumber));
    const stepObj = this.steps[bounded - 1];

    AppState.updateNested("judgeDemo", { currentStep: bounded });

    if (typeof stepObj.action === "function") {
      stepObj.action();
    }

    if (window.AppRouter && typeof window.AppRouter.navigate === "function") {
      window.AppRouter.navigate(stepObj.targetView);
    }

    this.renderGuideUI();
  },

  nextStep() {
    const current = AppState.get().judgeDemo.currentStep || 1;
    if (current < this.steps.length) {
      this.goToStep(current + 1);
    } else {
      this.stopAutoPlay();
    }
  },

  prevStep() {
    const current = AppState.get().judgeDemo.currentStep || 1;
    if (current > 1) {
      this.goToStep(current - 1);
    }
  },

  toggleAutoPlay() {
    const state = AppState.get();
    if (state.judgeDemo.isPlaying) {
      this.stopAutoPlay();
    } else {
      this.startAutoPlay();
    }
  },

  startAutoPlay() {
    AppState.updateNested("judgeDemo", { isPlaying: true });
    this.renderGuideUI();

    if (this.autoPlayTimer) clearInterval(this.autoPlayTimer);

    this.autoPlayTimer = setInterval(() => {
      const current = AppState.get().judgeDemo.currentStep || 1;
      if (current < this.steps.length) {
        this.nextStep();
      } else {
        this.stopAutoPlay();
      }
    }, 4500);
  },

  stopAutoPlay() {
    if (this.autoPlayTimer) {
      clearInterval(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
    AppState.updateNested("judgeDemo", { isPlaying: false });
    this.renderGuideUI();
  },

  resetDemo() {
    this.stopAutoPlay();
    AppState.reset();
    this.goToStep(1);
    NotificationModule.addNotification({
      title: "Judge Demo Reset",
      message: "Ready for judge evaluation. Starting at Step 1.",
      type: "info",
      badge: "RESET",
    });
  },

  renderGuideUI() {
    const state = AppState.get();
    const currentStepNum = state.judgeDemo.currentStep || 1;
    const stepObj = this.steps[currentStepNum - 1];
    const isPlaying = state.judgeDemo.isPlaying;

    // Floating Bar elements
    const barStep = document.getElementById("demo-bar-step-count");
    const barTitle = document.getElementById("demo-bar-title");
    const barSummary = document.getElementById("demo-bar-summary");
    const barProgress = document.getElementById("demo-bar-progress");
    const barPlayBtn = document.getElementById("demo-play-btn");

    if (barStep && stepObj) {
      barStep.textContent = `Step ${currentStepNum} of ${this.steps.length}`;
      if (barTitle) barTitle.textContent = stepObj.title;
      if (barSummary) barSummary.textContent = stepObj.summary;
      if (barProgress) barProgress.style.width = `${(currentStepNum / this.steps.length) * 100}%`;
    }

    if (barPlayBtn) {
      barPlayBtn.innerHTML = isPlaying ? "⏸ Pause Tour" : "▶ Auto Play";
      barPlayBtn.className = isPlaying ? "btn btn-gold btn-sm" : "btn btn-primary btn-sm";
    }

    // Dedicated Judge Demo Page elements
    const pageBadge = document.getElementById("judge-page-step-badge");
    const pageTitle = document.getElementById("judge-page-step-title");
    const pageSummary = document.getElementById("judge-page-step-summary");
    const pageDetail = document.getElementById("judge-page-step-detail");
    const pageProgress = document.getElementById("judge-page-progress-fill");

    if (pageBadge && stepObj) {
      pageBadge.textContent = `STEP ${currentStepNum} OF 14`;
      if (pageTitle) pageTitle.textContent = stepObj.title;
      if (pageSummary) pageSummary.textContent = stepObj.summary;
      if (pageDetail) pageDetail.textContent = stepObj.detail;
      if (pageProgress) pageProgress.style.width = `${(currentStepNum / this.steps.length) * 100}%`;
    }

    // Active pill highlight
    document.querySelectorAll(".judge-step-pill").forEach((pill, idx) => {
      if (idx + 1 === currentStepNum) {
        pill.classList.add("pill-active");
      } else {
        pill.classList.remove("pill-active");
      }
    });
  },
};
