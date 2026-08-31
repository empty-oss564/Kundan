/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * State Management Layer
 */

const STORAGE_KEY = "KRISHIPROCURER_SIH26032_STATE";

const DEFAULT_STATE = {
  activeView: "home",

  // Farmer Registration
  farmer: {
    farmerId: "FID-2026-8941",
    farmerName: "Ramesh Kumar",
    mobile: "+91 98765 12345",
    village: "Village Rampur",
    district: "North District",
    cropId: "wheat",
    cropName: "Wheat (गेहूं)",
    quantity: 25,
    location: "Village Rampur (North District)",
    preferredDate: "2026-09-02",
    preferredTime: "10:00 AM",
    selectedCentreId: "centre-1",
    expectedTravelHours: 5,
    expectedTravelMinutes: 0,
    thresholdGapMin: 75,
    isRegistered: true,
  },

  // Centre Selection
  selectedCentre: {
    id: "centre-1",
    name: "Green Valley Procurement Centre",
    subName: "Regional APMC Hub #04",
    distanceKm: 30,
    routeInfo: "Via State Highway 12 (Smooth 2-lane road)",
    currentQueue: 12,
    availableSlots: 18,
    capacityPercentage: 70,
    estimatedWaitMin: 35,
    status: "Available",
  },

  // Scheduling & Token
  scheduling: {
    selectedSlot: "10:00 AM",
    tokenNumber: "KPR-1042",
    tokenGeneratedAt: "Today, 08:30 AM",
    initialEta: "10:00 AM",
    status: "Confirmed",
    qrMockId: "QR-KPR-1042-AUTH",
  },

  // Journey & Delay Tracking
  tracking: {
    journeyStage: "TRAVELLING",
    progressPercent: 45,
    appliedDelayMin: 0,
    lastDelaySimulationType: "NONE",
    currentEta: "10:00 AM",
    journeyStatusText: "On the way via SH-12",
  },

  // Threshold Evaluation Result
  rescheduling: {
    originalSlot: "10:00 AM",
    expectedTravelHours: 5,
    expectedTravelMinutes: 0,
    thresholdGapMin: 75,
    currentDelayMin: 0,
    statusType: "ON_TIME",
    statusLabel: "On Schedule",
    originalEta: "10:00 AM",
    newEta: "10:00 AM",
    suggestedSlot: "10:00 AM",
    isRescheduled: false,
    confirmedNewSlot: null,
    actionMessage: "Existing slot maintained • No rescheduling needed.",
  },

  // In-app Notifications
  notifications: [
    {
      id: "notif-1",
      type: "success",
      badge: "TOKEN GENERATED",
      title: "Token KPR-1042 Confirmed",
      message: "Procurement slot scheduled at Green Valley Procurement Centre for 10:00 AM. Expected Travel: 5 Hours (Threshold: 1 Hr 15 Min).",
      timestamp: "08:30 AM",
      read: false,
    },
  ],

  // Live Queue Records
  queueRecords: MOCK_QUEUE_RECORDS,

  // Judge Demo Guide
  judgeDemo: {
    currentStep: 1,
    totalSteps: 14,
    isPlaying: false,
  },
};

class StateManager {
  constructor() {
    this.listeners = [];
    this.state = this.loadState();
  }

  loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn("Unable to load localStorage state:", e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn("Unable to save state to localStorage:", e);
    }
  }

  get() {
    return this.state;
  }

  set(updates) {
    this.state = { ...this.state, ...updates };
    this.saveState();
    this.notify();
  }

  updateNested(key, updates) {
    this.state[key] = { ...this.state[key], ...updates };
    this.saveState();
    this.notify();
  }

  reset() {
    this.state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    this.saveState();
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach((fn) => {
      try {
        fn(this.state);
      } catch (err) {
        console.error("Error in state subscriber:", err);
      }
    });
  }
}

const AppState = new StateManager();
