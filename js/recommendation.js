/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * Centre Recommendation & GPS Route Demonstration Layer
 */

const RecommendationModule = {
  getCentres() {
    return MOCK_CENTRES;
  },

  selectCentre(centreId) {
    const centre = MOCK_CENTRES.find((c) => c.id === centreId) || MOCK_CENTRES[0];
    AppState.set({ selectedCentre: centre });
    AppState.updateNested("farmer", { selectedCentreId: centre.id });

    NotificationModule.addNotification({
      title: "Centre Selected",
      message: `Selected ${centre.name} (${centre.distanceKm} km, Queue: ${centre.currentQueue} farmers). Proceeding to slot scheduling.`,
      type: "info",
      badge: "CENTRE CHOSEN",
    });

    if (window.AppRouter) {
      window.AppRouter.navigate("scheduling");
    }
  },

  renderCentres(containerId = "centres-list-container") {
    const container = document.getElementById(containerId);
    if (!container) return;

    const state = AppState.get();
    const selectedId = state.selectedCentre?.id || "centre-1";

    container.innerHTML = MOCK_CENTRES.map((centre) => {
      const isSelected = centre.id === selectedId;
      const isRec = centre.isRecommended;

      return `
        <div class="centre-card ${isRec ? "card-recommended" : ""} ${isSelected ? "card-active-selection" : ""}">
          ${isRec ? `<div class="recommended-badge">⭐ Recommended Centre</div>` : ""}
          <div class="centre-card-header">
            <div>
              <h3 class="centre-title">${centre.name}</h3>
              <p class="centre-sub">${centre.subName} • ${centre.routeInfo}</p>
            </div>
            <div class="status-pill status-${centre.status.toLowerCase().replace(/\s+/g, "-")}">
              ${centre.status}
            </div>
          </div>

          <div class="centre-metrics-grid">
            <div class="c-metric">
              <span class="m-label">Distance</span>
              <span class="m-val">${centre.distanceKm} km</span>
            </div>
            <div class="c-metric">
              <span class="m-label">Current Queue</span>
              <span class="m-val text-amber">${centre.currentQueue} Farmers</span>
            </div>
            <div class="c-metric">
              <span class="m-label">Available Slots</span>
              <span class="m-val text-success">${centre.availableSlots} Slots</span>
            </div>
            <div class="c-metric">
              <span class="m-label">Yard Capacity</span>
              <span class="m-val ${centre.capacityPercentage > 80 ? "text-danger" : "text-primary"}">${centre.capacityPercentage}%</span>
            </div>
            <div class="c-metric">
              <span class="m-label">Avg Wait</span>
              <span class="m-val">~${centre.estimatedWaitMin} min</span>
            </div>
          </div>

          <p class="centre-reason">💡 <em>${centre.recommendationReason}</em></p>

          <div class="centre-card-footer">
            <span class="manager-contact">📞 Manager: ${centre.manager} (${centre.phone})</span>
            <button class="btn ${isRec ? "btn-primary" : "btn-outline"} btn-sm" onclick="RecommendationModule.selectCentre('${centre.id}')">
              ${isSelected ? "✓ Selected Centre" : "Select This Centre →"}
            </button>
          </div>
        </div>
      `;
    }).join("");
  },

  renderRouteVisual(routeContainerId = "route-demo-container") {
    const container = document.getElementById(routeContainerId);
    if (!container) return;

    const state = AppState.get();
    const centre = state.selectedCentre || MOCK_CENTRES[0];
    const farmer = state.farmer;
    const travelHours = farmer.expectedTravelHours || 5;
    const travelMin = farmer.expectedTravelMinutes || 0;
    const travelFormatted = ThresholdEngine.formatDuration(travelHours * 60 + travelMin);

    container.innerHTML = `
      <div class="route-visual-card">
        <div class="route-header">
          <h4>🗺️ GPS & Highway Route Information</h4>
          <span class="route-badge">${centre.routeInfo}</span>
        </div>
        
        <div class="route-flow-line">
          <div class="route-node">
            <span class="r-icon">📍</span>
            <span class="r-title">Farmer Location</span>
            <span class="r-detail">${farmer.location || "Village Rampur"}</span>
          </div>

          <div class="route-connection">
            <div class="dash-line"></div>
            <div class="route-stats-pill">
              <span>🛣️ ${centre.distanceKm} km</span>
              <span>⏱️ Farmer Expected Travel: <strong>${travelFormatted}</strong></span>
            </div>
          </div>

          <div class="route-node node-destination">
            <span class="r-icon">🏢</span>
            <span class="r-title">Procurement Centre</span>
            <span class="r-detail">${centre.name}</span>
          </div>
        </div>

        <div class="route-note">
          📌 <strong>Important Design Rule:</strong> The map calculates road distance (${centre.distanceKm} km), while the <strong>Expected Travel Time (${travelFormatted})</strong> is provided directly by the farmer based on their vehicle, route quality, and road conditions.
        </div>
      </div>
    `;
  },
};
