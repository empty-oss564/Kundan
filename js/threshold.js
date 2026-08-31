/**
 * KrishiProcureR - Smart Procurement Scheduling for Farmers
 * Team: Code Cultivators | Problem Statement ID: SIH26032
 * Threshold Engine: 25% Buffer Factor & Decision Logic
 */

const ThresholdEngine = {
  BUFFER_PERCENT: 25, // Fixed locked buffer factor

  toMinutes(hours, minutes = 0) {
    return (Number(hours) || 0) * 60 + (Number(minutes) || 0);
  },

  formatDuration(totalMinutes) {
    const mins = Math.max(0, Math.round(totalMinutes));
    const h = Math.floor(mins / 60);
    const m = mins % 60;

    if (h === 0) return `${m} Minutes`;
    if (m === 0) return `${h} ${h === 1 ? "Hour" : "Hours"}`;
    return `${h} ${h === 1 ? "Hour" : "Hours"} ${m} Minutes`;
  },

  formatFractionalHours(totalMinutes) {
    const hours = (totalMinutes / 60).toFixed(2);
    return `${parseFloat(hours)} Hours`;
  },

  calculateThreshold(travelHours, travelMinutes = 0) {
    const totalTravelMin = this.toMinutes(travelHours, travelMinutes);
    const thresholdGapMin = Math.round(totalTravelMin * (this.BUFFER_PERCENT / 100));

    return {
      travelHours: Number(travelHours) || 0,
      travelMinutes: Number(travelMinutes) || 0,
      totalTravelMin,
      travelFormatted: this.formatDuration(totalTravelMin),
      bufferPercent: this.BUFFER_PERCENT,
      thresholdGapMin,
      thresholdGapFormatted: this.formatDuration(thresholdGapMin),
      thresholdFractionalHours: this.formatFractionalHours(thresholdGapMin),
    };
  },

  evaluateDelay(actualDelayMin, expectedTravelHours, expectedTravelMinutes = 0, originalSlot = "10:00 AM") {
    const thresholdData = this.calculateThreshold(expectedTravelHours, expectedTravelMinutes);
    const delay = Math.max(0, Number(actualDelayMin) || 0);
    const thresholdGap = thresholdData.thresholdGapMin;

    const isCrossed = delay > thresholdGap;
    const delayFormatted = this.formatDuration(delay);

    let status = "On Schedule";
    let statusType = "ON_TIME";
    let action = "No Action Needed";
    let description = "Travel is progressing on schedule without delay.";
    let notificationText = "";

    const originalTimeMin = this.parseTimeToMinutes(originalSlot);
    let newEtaMin = originalTimeMin + delay;
    let newEta = this.formatMinutesToTime(newEtaMin);
    let suggestedSlot = originalSlot;

    if (delay === 0) {
      status = "On Schedule";
      statusType = "ON_TIME";
      action = "Existing slot maintained";
      description = `Your arrival at ${originalSlot} is on time.`;
    } else if (!isCrossed) {
      status = "Minor Delay";
      statusType = "MINOR_DELAY";
      action = "Existing slot maintained • No Rescheduling";
      description = `Delay of ${delayFormatted} is within the calculated threshold of ${thresholdData.thresholdGapFormatted}. Existing procurement slot ${originalSlot} is kept active.`;
      notificationText = `Minor travel delay detected (${delayFormatted}). Your existing procurement slot (${originalSlot}) is being maintained.`;
    } else {
      status = "Threshold Crossed";
      statusType = "THRESHOLD_CROSSED";
      action = "Dynamic Rescheduling Triggered • ETA Recalculated";
      suggestedSlot = this.findNextAvailableSlot(newEtaMin);
      description = `Delay of ${delayFormatted} exceeded the ${thresholdData.thresholdGapFormatted} threshold. ETA recalculated to ${newEta}. New procurement slot suggested: ${suggestedSlot}.`;
      notificationText = `Your travel delay (${delayFormatted}) has exceeded the calculated threshold (${thresholdData.thresholdGapFormatted}). Your ETA has been recalculated to ${newEta} and your procurement slot has been rescheduled to ${suggestedSlot}.`;
    }

    return {
      actualDelayMin: delay,
      actualDelayFormatted: delayFormatted,
      thresholdData,
      isCrossed,
      status,
      statusType,
      action,
      description,
      notificationText,
      originalSlot,
      originalEta: originalSlot,
      newEta,
      suggestedSlot,
    };
  },

  parseTimeToMinutes(timeStr = "10:00 AM") {
    try {
      const parts = timeStr.trim().split(" ");
      const [hh, mm] = parts[0].split(":").map(Number);
      const isPM = parts[1] && parts[1].toUpperCase() === "PM";
      let total = (hh % 12) * 60 + mm;
      if (isPM) total += 12 * 60;
      return total;
    } catch (e) {
      return 10 * 60;
    }
  },

  formatMinutesToTime(totalMinutes) {
    let normalized = totalMinutes % (24 * 60);
    if (normalized < 0) normalized += 24 * 60;
    let hours = Math.floor(normalized / 60);
    const minutes = normalized % 60;
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    if (hours === 0) hours = 12;
    const padded = minutes < 10 ? `0${minutes}` : `${minutes}`;
    return `${hours}:${padded} ${ampm}`;
  },

  findNextAvailableSlot(timeMin) {
    const slots = [
      { time: "10:00 AM", min: 10 * 60 },
      { time: "11:00 AM", min: 11 * 60 },
      { time: "12:00 PM", min: 12 * 60 },
      { time: "01:00 PM", min: 13 * 60 },
      { time: "02:00 PM", min: 14 * 60 },
      { time: "03:00 PM", min: 15 * 60 },
      { time: "04:00 PM", min: 16 * 60 },
    ];

    for (const slot of slots) {
      if (slot.min >= timeMin) {
        return slot.time;
      }
    }
    return "02:00 PM";
  },
};
