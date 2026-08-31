/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * Main App Coordinator & View Router
 */

const AppRouter = {
  views: [
    "home",
    "registration",
    "recommendation",
    "scheduling",
    "live-queue",
    "tracking",
    "rescheduling",
    "notifications",
    "judge-demo",
  ],

  init() {
    console.log("Initializing KrishiProcureR (Code Cultivators - SIH26032)...");

    this.bindNavigation();
    this.bindGlobalActions();

    // Subscribe to State
    AppState.subscribe((state) => {
      this.renderAll(state);
    });

    // Initialize Submodules
    if (window.RegistrationModule) RegistrationModule.init();
    if (window.ReschedulingModule) ReschedulingModule.init();

    // Initial Render
    const initial = AppState.get();
    this.renderAll(initial);

    // Read Hash or default to Home
    const hash = window.location.hash.replace("#", "") || "home";
    this.navigate(hash);
  },

  bindNavigation() {
    window.addEventListener("hashchange", () => {
      const hash = window.location.hash.replace("#", "") || "home";
      this.navigate(hash);
    });

    document.querySelectorAll("[data-nav-view]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const view = el.getAttribute("data-nav-view");
        this.navigate(view);
      });
    });

    const mobileBtn = document.getElementById("mobile-menu-btn");
    const navLinks = document.getElementById("nav-links");
    if (mobileBtn && navLinks) {
      mobileBtn.addEventListener("click", () => {
        navLinks.classList.toggle("nav-open");
      });
    }
  },

  navigate(viewId) {
    const target = this.views.includes(viewId) ? viewId : "home";

    // Switch section classes
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.remove("active-view");
      if (sec.id === `view-${target}`) {
        sec.classList.add("active-view");
      }
    });

    // Update active nav links
    document.querySelectorAll("[data-nav-view]").forEach((item) => {
      if (item.getAttribute("data-nav-view") === target) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Close mobile menu
    const navLinks = document.getElementById("nav-links");
    if (navLinks) navLinks.classList.remove("nav-open");

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Update URL hash
    if (window.location.hash !== `#${target}`) {
      history.pushState(null, null, `#${target}`);
    }

    AppState.updateNested("activeView", target);
  },

  bindGlobalActions() {
    // Quick Demo Buttons on Home
    const btnReg = document.getElementById("btn-home-register");
    if (btnReg) btnReg.addEventListener("click", () => this.navigate("registration"));

    const btnCentres = document.getElementById("btn-home-centres");
    if (btnCentres) btnCentres.addEventListener("click", () => this.navigate("recommendation"));

    const btnJudge = document.getElementById("btn-home-judge");
    if (btnJudge) {
      btnJudge.addEventListener("click", () => {
        this.navigate("judge-demo");
        JudgeDemoGuide.goToStep(1);
      });
    }

    // Tracking Delay Simulator Buttons
    const btnDelay30 = document.getElementById("btn-delay-30");
    if (btnDelay30) {
      btnDelay30.addEventListener("click", () => TrackingModule.simulateDelay(30, "30_MIN"));
    }

    const btnDelay60 = document.getElementById("btn-delay-60");
    if (btnDelay60) {
      btnDelay60.addEventListener("click", () => TrackingModule.simulateDelay(60, "1_HOUR"));
    }

    const btnDelay90 = document.getElementById("btn-delay-90");
    if (btnDelay90) {
      btnDelay90.addEventListener("click", () => TrackingModule.simulateDelay(90, "1_HOUR_30_MIN"));
    }

    const btnStartTrack = document.getElementById("btn-start-journey");
    if (btnStartTrack) {
      btnStartTrack.addEventListener("click", () => TrackingModule.startJourney());
    }

    const btnResetTrack = document.getElementById("btn-reset-journey");
    if (btnResetTrack) {
      btnResetTrack.addEventListener("click", () => TrackingModule.resetJourney());
    }

    // Queue Simulation buttons
    const btnAdvQueue = document.getElementById("btn-advance-queue");
    if (btnAdvQueue) {
      btnAdvQueue.addEventListener("click", () => QueueModule.advanceQueue());
    }

    // Judge Demo Floating Bar & Page Buttons
    document.querySelectorAll(".btn-judge-next").forEach((b) => {
      b.addEventListener("click", () => JudgeDemoGuide.nextStep());
    });
    document.querySelectorAll(".btn-judge-prev").forEach((b) => {
      b.addEventListener("click", () => JudgeDemoGuide.prevStep());
    });
    document.querySelectorAll(".btn-judge-play").forEach((b) => {
      b.addEventListener("click", () => JudgeDemoGuide.toggleAutoPlay());
    });
    document.querySelectorAll(".btn-judge-reset").forEach((b) => {
      b.addEventListener("click", () => JudgeDemoGuide.resetDemo());
    });
  },

  renderAll(state) {
    if (window.RecommendationModule) {
      RecommendationModule.renderCentres();
      RecommendationModule.renderRouteVisual();
    }
    if (window.SchedulingModule) {
      SchedulingModule.renderSlotGrid();
      SchedulingModule.renderTokenCard();
    }
    if (window.TrackingModule) {
      TrackingModule.renderTrackingView();
    }
    if (window.ReschedulingModule) {
      ReschedulingModule.renderReschedulingDashboard();
      ReschedulingModule.renderCalculator();
    }
    if (window.QueueModule) {
      QueueModule.renderQueueDashboard();
    }
    if (window.NotificationModule) {
      NotificationModule.renderNotificationsList();
      NotificationModule.updateBadge();
    }
    if (window.JudgeDemoGuide) {
      JudgeDemoGuide.renderGuideUI();
    }
  },
};

// Start application when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  AppRouter.init();
});

// Expose modules globally
window.AppRouter = AppRouter;
window.ThresholdEngine = ThresholdEngine;
window.RegistrationModule = RegistrationModule;
window.RecommendationModule = RecommendationModule;
window.SchedulingModule = SchedulingModule;
window.TrackingModule = TrackingModule;
window.ReschedulingModule = ReschedulingModule;
window.NotificationModule = NotificationModule;
window.QueueModule = QueueModule;
window.JudgeDemoGuide = JudgeDemoGuide;
