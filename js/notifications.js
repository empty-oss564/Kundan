/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * Notification Centre Layer
 */

const NotificationModule = {
  playChime() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880, now + 0.12); // A5

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {
      // Safe fallback
    }
  },

  addNotification(notif) {
    const state = AppState.get();
    const list = state.notifications || [];

    const item = {
      id: `notif-${Date.now()}`,
      type: notif.type || "info",
      badge: notif.badge || "UPDATE",
      title: notif.title || "Notification",
      message: notif.message || "",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      read: false,
    };

    const updated = [item, ...list.slice(0, 19)];
    AppState.set({ notifications: updated });

    this.playChime();
    this.showToast(item);
    this.renderNotificationsList();
    this.updateBadge();

    return item;
  },

  showToast(item) {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast-card toast-${item.type} animate-slide-in`;

    let icon = "🔔";
    if (item.type === "warning") icon = "⚠️";
    if (item.type === "success") icon = "✅";
    if (item.type === "danger") icon = "🚨";

    toast.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-content">
        <div class="toast-header">
          <span class="toast-title">${item.title}</span>
          <span class="toast-time">${item.timestamp}</span>
        </div>
        <div class="toast-body">${item.message}</div>
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()" title="Close">&times;</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentElement) {
        toast.classList.add("animate-fade-out");
        setTimeout(() => toast.remove(), 400);
      }
    }, 5000);
  },

  updateBadge() {
    const state = AppState.get();
    const notifs = state.notifications || [];
    const badge = document.getElementById("nav-notif-count");
    if (badge) {
      badge.textContent = notifs.length;
      badge.style.display = notifs.length > 0 ? "inline-block" : "none";
    }
  },

  renderNotificationsList(containerId = "notifications-list-container") {
    const container = document.getElementById(containerId);
    if (!container) return;

    const state = AppState.get();
    const notifs = state.notifications || [];

    if (notifs.length === 0) {
      container.innerHTML = `<div class="empty-notifs-state">No notifications recorded yet.</div>`;
      return;
    }

    container.innerHTML = notifs.map((n) => `
      <div class="notification-card notif-type-${n.type}">
        <div class="notif-top-row">
          <span class="notif-badge-tag">${n.badge}</span>
          <span class="notif-time-tag">${n.timestamp}</span>
        </div>
        <h4 class="notif-title">${n.title}</h4>
        <p class="notif-msg">${n.message}</p>
      </div>
    `).join("");
  },

  clearAll() {
    AppState.set({ notifications: [] });
    this.renderNotificationsList();
    this.updateBadge();
  },
};
