# KrishiProcureR - Smart Procurement Scheduling for Farmers 🌾
### Smart India Hackathon (SIH 2026) Prototype
**Team Name:** Code Cultivators  
**Problem Statement ID:** SIH26032  

> **Tagline:** Reducing waiting time through intelligent procurement-centre selection, queue visibility and threshold-based dynamic rescheduling.

---

## 📌 Problem Statement

During peak harvest seasons, farmers arrive at agricultural procurement centres without visibility into queues, daily mandi capacities, or processing speeds. This results in:
1. **Severe Yard Overcrowding & Long Waiting Times (6–10 hours)**
2. **Zero Queue Transparency** (uncertainty about when crops will be inspected and weighed)
3. **Suboptimal Centre Selection** (congested local mandis while nearby regional yards have spare capacity)
4. **Panic-Inducing Schedule Spam** (legacy systems rescheduling on every 5-min delay, confusing farmers)

---

## ⚡ The Core Innovation: 25% Threshold-Based Dynamic Rescheduling

Farmers enter their own realistic **Expected Travel Time** based on road conditions, vehicle type, and travel experience (not forced to a fixed 30 km/h speed). The system applies a locked **25% Buffer Factor**:

$$\text{Threshold Gap} = \text{Expected Travel Time} \times 25\%$$

### Decision Logic:
- **IF $\text{Actual Delay} \le \text{Threshold Gap}$:**  
  $\rightarrow$ **Minor Delay**  
  $\rightarrow$ **Existing Slot Maintained** (Zero notification spam, no schedule changes)
- **IF $\text{Actual Delay} > \text{Threshold Gap}$:**  
  $\rightarrow$ **Threshold Crossed**  
  $\rightarrow$ **ETA Recalculated + Next Available Slot Assigned + Farmer Notified**

### Verified Benchmark Examples:
- **Expected Travel Time = 1 Hour** $\rightarrow$ $\text{Threshold Gap} = 1 \times 25\% = \mathbf{15\text{ Minutes}}$
- **Expected Travel Time = 2 Hours** $\rightarrow$ $\text{Threshold Gap} = 2 \times 25\% = \mathbf{30\text{ Minutes}}$
- **Expected Travel Time = 5 Hours** $\rightarrow$ $\text{Threshold Gap} = 5 \times 25\% = 1.25\text{ Hours} = \mathbf{1\text{ Hour } 15\text{ Minutes}}$
- **Expected Travel Time = 6 Hours** $\rightarrow$ $\text{Threshold Gap} = 6 \times 25\% = 1.5\text{ Hours} = \mathbf{1\text{ Hour } 30\text{ Minutes}}$

---

## 🚀 14-Step Complete System Workflow

1. **Farmer Registration** (Name, Phone, Village, Crop, Quantity)
2. **Centre Recommendation** (Evaluates Distance, Route, Live Queue, Capacity & Slots)
3. **Queue / Capacity Check** (Live telemetry check on mandi load)
4. **Slot Selection** (10:00 AM, 11:00 AM, 12:00 PM, 02:00 PM)
5. **Token Generation** (Digital pass `KPR-1042` with QR verification)
6. **Farmer Enters Expected Travel Time** (`5 Hours`)
7. **25% Threshold Calculation** (`5 Hours × 25% = 1 Hour 15 Minutes`)
8. **Journey Started** (Farmer en-route via State Highway 12)
9. **Minor Delay (45 Min)** $\le 1\text{ Hr } 15\text{ Min} \rightarrow$ **Existing Slot Maintained**
10. **Threshold Crossed (1 Hr 30 Min)** $> 1\text{ Hr } 15\text{ Min} \rightarrow$ **Threshold Crossed!**
11. **ETA Recalculation** (Updated from `10:00 AM` to `11:30 AM`)
12. **Dynamic Rescheduling** (Assigned to next available slot `12:00 PM`)
13. **Farmer Notification** (In-app alert & SMS delivered)
14. **Procurement Completion** (Weighbridge inspection & electronic receipt generated)

---

## 🛠️ Architecture & Representation

- **Frontend Client:** Semantic HTML5, Modern CSS3 (Grid, Variables), Vanilla JavaScript (ES6+).
- **Backend Representation:** Java Spring Boot REST APIs for registration, scheduling, and threshold evaluation.
- **Database Representation:** MySQL Relational Database for farmer, centre, quota, and telemetry data.
- **Real-Time Telemetry:** Spring WebSocket simulation for live queue and status updates.
- **Zero API Dependencies:** 100% self-contained prototype runnable offline in any browser.

---

## 💻 How to Run Locally

### Option 1: Direct Browser Launch
Open `index.html` directly in any modern browser (Google Chrome, Microsoft Edge, Firefox, Brave, Safari).

### Option 2: Local HTTP Server
```bash
# Python 3
python -m http.server 8080

# Or Node.js
npx serve .
```
Then visit `http://localhost:8080`.

---

## ⭐ How to Demonstrate to SIH Judges (Under 2 Minutes)

1. Click on **"⭐ Judge Demo"** in the top navigation or floating bottom bar.
2. Click **"▶ Auto Play"** to watch the automated 14-step tour, or click **"Next Step ▶"** to step through manually.
3. Observe:
   - **Step 6–7:** The prominent calculation: $\text{5 Hours} \times 25\% = \mathbf{1\text{ Hour } 15\text{ Minutes}}$.
   - **Step 9:** Simulating a **45 Min Delay** proves that minor delays keep the slot with **0 notification spam**.
   - **Step 10–12:** Simulating a **1 Hr 30 Min Delay** triggers **Threshold Crossed**, recalculates ETA to `11:30 AM`, and dynamically assigns slot `12:00 PM`.
   - **Step 13–14:** Farmer alert is delivered and procurement is completed.
4. Click **"🔄 Reset Demo"** anytime to reset back to Step 1.

---
*Developed by Team Code Cultivators for Smart India Hackathon (SIH 2026).*
