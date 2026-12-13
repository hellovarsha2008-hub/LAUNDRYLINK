const STAGES = ["Queued", "Washing", "Rinsing", "Spinning", "Ready"];
const ETA_MAP = { Queued: 45, Washing: 28, Rinsing: 15, Spinning: 6, Ready: 0, Completed: 0 };
const HOSTELS = [
  "Hostel 1 (Girls)",
  "Hostel 2 (Girls)",
  "Hostel 3 (Girls)",
  "Hostel 4 (Boys)"
];

const DEFAULT_SEED = {
  machines: [
    { id: "G1-W1", name: "Washer G1-1", block: "Hostel 1 (Girls)", floor: "Ground Floor", machine_type: "Washer", capacity_kg: 8, status: "In Use", fault_note: "", total_cycles: 154 },
    { id: "G1-W2", name: "Washer G1-2", block: "Hostel 1 (Girls)", floor: "1st Floor", machine_type: "Washer", capacity_kg: 8, status: "Available", fault_note: "", total_cycles: 132 },
    { id: "G1-D1", name: "Dryer G1-1", block: "Hostel 1 (Girls)", floor: "Ground Floor", machine_type: "Dryer", capacity_kg: 10, status: "Available", fault_note: "", total_cycles: 98 },
    { id: "G2-W1", name: "Washer G2-1", block: "Hostel 2 (Girls)", floor: "Ground Floor", machine_type: "Washer", capacity_kg: 8, status: "Available", fault_note: "", total_cycles: 141 },
    { id: "G2-W2", name: "Washer G2-2", block: "Hostel 2 (Girls)", floor: "1st Floor", machine_type: "Washer", capacity_kg: 8, status: "In Use", fault_note: "", total_cycles: 119 },
    { id: "G2-D1", name: "Dryer G2-1", block: "Hostel 2 (Girls)", floor: "1st Floor", machine_type: "Dryer", capacity_kg: 10, status: "Fault", fault_note: "Lint sensor check", total_cycles: 84 },
    { id: "G3-W1", name: "Washer G3-1", block: "Hostel 3 (Girls)", floor: "Ground Floor", machine_type: "Washer", capacity_kg: 9, status: "Available", fault_note: "", total_cycles: 110 },
    { id: "G3-W2", name: "Washer G3-2", block: "Hostel 3 (Girls)", floor: "2nd Floor", machine_type: "Washer", capacity_kg: 9, status: "Available", fault_note: "", total_cycles: 105 },
    { id: "G3-D1", name: "Dryer G3-1", block: "Hostel 3 (Girls)", floor: "Ground Floor", machine_type: "Dryer", capacity_kg: 10, status: "In Use", fault_note: "", total_cycles: 77 },
    { id: "B4-W1", name: "Washer B4-1", block: "Hostel 4 (Boys)", floor: "Ground Floor", machine_type: "Washer", capacity_kg: 9, status: "In Use", fault_note: "", total_cycles: 168 },
    { id: "B4-W2", name: "Washer B4-2", block: "Hostel 4 (Boys)", floor: "1st Floor", machine_type: "Washer", capacity_kg: 9, status: "Available", fault_note: "", total_cycles: 146 },
    { id: "B4-D1", name: "Dryer B4-1", block: "Hostel 4 (Boys)", floor: "Ground Floor", machine_type: "Dryer", capacity_kg: 10, status: "Available", fault_note: "", total_cycles: 112 }
  ],
  bookings: [
    { id: 1, bag_token: "LL-20494-G1", otp_code: "4821", student_name: "Varsha S S", register_number: "2117250020494", block: "Hostel 1 (Girls)", machine_id: "G1-W1", slot_time: "08:00 - 08:45", wash_mode: "Cotton Eco", care_tag: "Allergy-Free Rinse", garment_count: 12, stage: "Washing", eta_minutes: 26 },
    { id: 2, bag_token: "LL-20526-G2", otp_code: "6102", student_name: "Yohitha R S", register_number: "2117250020526", block: "Hostel 2 (Girls)", machine_id: "G2-W2", slot_time: "08:00 - 08:45", wash_mode: "Delicates", care_tag: "Cold Water Only", garment_count: 9, stage: "Rinsing", eta_minutes: 14 },
    { id: 3, bag_token: "LL-20486-G3", otp_code: "3319", student_name: "Thulasi M", register_number: "2117250020486", block: "Hostel 3 (Girls)", machine_id: "G3-D1", slot_time: "08:45 - 09:30", wash_mode: "Spin & Dry", care_tag: "Low Heat", garment_count: 10, stage: "Ready", eta_minutes: 0 },
    { id: 4, bag_token: "LL-20476-B4", otp_code: "7390", student_name: "Tharanish V", register_number: "2117250020476", block: "Hostel 4 (Boys)", machine_id: "B4-W1", slot_time: "08:00 - 08:45", wash_mode: "Quick 30", care_tag: "Standard", garment_count: 8, stage: "Washing", eta_minutes: 22 }
  ],
  waitlist: [
    { id: 1, student_name: "Varshinipriya K", register_number: "2117250020496", block: "Hostel 1 (Girls)", machine_type: "Washer", preferred_slot: "08:45 - 09:30" },
    { id: 2, student_name: "Yogash Elumalai", register_number: "2117250020525", block: "Hostel 4 (Boys)", machine_type: "Washer", preferred_slot: "09:30 - 10:15" }
  ],
  appointments: [
    { id: 1, appointment_code: "APT-4091", student_name: "Vankiraju Bhavana", register_number: "2117250020491", block: "Hostel 2 (Girls)", service_type: "Scheduled Wash & Dry", appointment_date: "2026-12-14", appointment_time: "17:00", machine_pref: "Washer G2-1 (G2-W1)", notes: "Blanket + bedsheet load", status: "Scheduled" },
    { id: 2, appointment_code: "APT-4092", student_name: "Yogash Elumalai", register_number: "2117250020525", block: "Hostel 4 (Boys)", service_type: "Express Drop-Off & Fold", appointment_date: "2026-12-14", appointment_time: "18:30", machine_pref: "Washer B4-2 (B4-W2)", notes: "Sports jerseys, cold wash", status: "Confirmed" }
  ]
};

let state = { machines: [], bookings: [], waitlist: [], appointments: [] };
let activeBlockFilter = "ALL";
let useLocalFallback = false;

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add("hidden"), 3800);
}

function loadLocalState() {
  const saved = localStorage.getItem("laundrylink_state_v2");
  if (saved) return JSON.parse(saved);
  localStorage.setItem("laundrylink_state_v2", JSON.stringify(DEFAULT_SEED));
  return JSON.parse(JSON.stringify(DEFAULT_SEED));
}

function saveLocalState() {
  localStorage.setItem("laundrylink_state_v2", JSON.stringify(state));
}

async function fetchState() {
  const pillText = document.getElementById("serverStatusText");
  try {
    const res = await fetch("/api/state");
    if (!res.ok) throw new Error("API unavailable");
    state = await res.json();
    useLocalFallback = false;
    pillText.textContent = "Python SQLite API";
  } catch {
    state = loadLocalState();
    useLocalFallback = true;
    pillText.textContent = "Offline Demo Mode";
  }
  renderAll();
}

async function apiPost(endpoint, payload) {
  if (!useLocalFallback) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }
  return handleLocalMutation(endpoint, payload);
}

function handleLocalMutation(endpoint, payload) {
  if (endpoint === "/api/bookings") {
    const machine = state.machines.find((m) => m.id === payload.machine_id);
    if (!machine) throw new Error("Machine not found");
    if (machine.status === "Fault") throw new Error("Machine is under maintenance");
    const conflict = state.bookings.find(
      (b) => b.machine_id === payload.machine_id && b.slot_time === payload.slot_time && b.stage !== "Completed"
    );
    if (conflict) throw new Error("Slot already booked for this machine");

    const booking = {
      id: Date.now(),
      bag_token: `LL-${String(payload.register_number).slice(-5)}-${Math.floor(10 + Math.random() * 89)}`,
      otp_code: String(Math.floor(1000 + Math.random() * 9000)),
      student_name: payload.student_name.trim(),
      register_number: String(payload.register_number).trim(),
      block: machine.block,
      machine_id: machine.id,
      slot_time: payload.slot_time,
      wash_mode: payload.wash_mode,
      care_tag: payload.care_tag || "Standard",
      garment_count: Number(payload.garment_count),
      stage: "Queued",
      eta_minutes: 45
    };
    state.bookings.unshift(booking);
    machine.status = "In Use";
    machine.total_cycles += 1;
    saveLocalState();
    return { booking };
  }

  if (endpoint === "/api/bookings/advance") {
    const booking = state.bookings.find((b) => b.id === Number(payload.booking_id));
    if (!booking) throw new Error("Booking not found");
    const idx = STAGES.indexOf(booking.stage);
    booking.stage = idx >= 0 && idx < STAGES.length - 1 ? STAGES[idx + 1] : "Completed";
    booking.eta_minutes = ETA_MAP[booking.stage] ?? 0;
    if (booking.stage === "Completed") {
      const m = state.machines.find((x) => x.id === booking.machine_id);
      if (m && m.status !== "Fault") m.status = "Available";
    }
    saveLocalState();
    return { booking };
  }

  if (endpoint === "/api/bookings/verify-otp") {
    const booking = state.bookings.find((b) => b.id === Number(payload.booking_id));
    if (!booking) throw new Error("Booking not found");
    if (booking.otp_code !== String(payload.otp).trim()) {
      throw new Error("Invalid 4-digit OTP. Handover blocked.");
    }
    booking.stage = "Completed";
    booking.eta_minutes = 0;
    const m = state.machines.find((x) => x.id === booking.machine_id);
    if (m && m.status !== "Fault") m.status = "Available";
    let promoted = null;
    if (m) {
      const wIdx = state.waitlist.findIndex((w) => w.block === booking.block && w.machine_type === m.machine_type);
      if (wIdx >= 0) promoted = state.waitlist.splice(wIdx, 1)[0];
    }
    saveLocalState();
    return { booking, promoted_waitlist: promoted };
  }

  if (endpoint === "/api/waitlist") {
    const entry = { id: Date.now(), ...payload };
    state.waitlist.push(entry);
    saveLocalState();
    return { waitlist_entry: entry };
  }

  if (endpoint === "/api/machines/fault") {
    const m = state.machines.find((x) => x.id === payload.machine_id);
    if (!m) throw new Error("Machine not found");
    if (m.status === "Fault") {
      m.status = "Available";
      m.fault_note = "";
    } else {
      m.status = "Fault";
      m.fault_note = payload.fault_note || "Flagged by operator";
    }
    saveLocalState();
    return { machine: m };
  }

  if (endpoint === "/api/appointments") {
    const appt = {
      id: Date.now(),
      appointment_code: `APT-${Math.floor(1000 + Math.random() * 9000)}`,
      ...payload,
      status: "Scheduled"
    };
    state.appointments.push(appt);
    saveLocalState();
    return { appointment: appt };
  }

  if (endpoint === "/api/appointments/status") {
    const appt = state.appointments.find((a) => a.id === Number(payload.appointment_id));
    if (!appt) throw new Error("Appointment not found");
    appt.status = payload.status;
    saveLocalState();
    return { appointment: appt };
  }
}

function renderAll() {
  renderMetrics();
  renderHostelAdvisor();
  renderLiveChart();
  renderMachines();
  renderActiveBookings();
  renderWaitlist();
  renderHistory();
  renderAppointments();
  renderOperatorConsole();
  populateMachineSelect();
  populateAppointmentMachinePref();
}

function renderLiveChart() {
  const container = document.getElementById("liveWebsiteChart");
  if (!container) return;
  const maxCycles = Math.max(1, ...HOSTELS.map((h) =>
    state.machines.filter((m) => m.block === h).reduce((sum, m) => sum + (m.total_cycles || 0), 0)
  ));

  container.innerHTML = HOSTELS.map((hostel) => {
    const list = state.machines.filter((m) => m.block === hostel);
    const totalCycles = list.reduce((sum, m) => sum + (m.total_cycles || 0), 0);
    const inUse = list.filter((m) => m.status === "In Use").length;
    const loadPct = list.length ? Math.round((inUse / list.length) * 100) : 0;
    const cyclesPct = Math.max(18, Math.round((totalCycles / maxCycles) * 100));
    const shortName = hostel.replace(" (Girls)", "").replace(" (Boys)", "");
    return `
      <div class="chart-col">
        <div class="chart-legend">
          <strong>${shortName}</strong>
          <span>${totalCycles} cycles</span>
        </div>
        <div class="chart-bar-wrap" title="${hostel}: ${totalCycles} total cycles, ${loadPct}% active load">
          <div class="chart-bar cycles" style="height:${cyclesPct}%"></div>
          <div class="chart-bar active-load" style="height:${Math.max(10, loadPct)}%"></div>
        </div>
        <div class="chart-legend">
          <span>Cycles: ${totalCycles}</span>
          <span>Active: ${loadPct}%</span>
        </div>
      </div>
    `;
  }).join("");
}

function renderMetrics() {
  const avail = state.machines.filter((m) => m.status === "Available").length;
  const active = state.bookings.filter((b) => b.stage !== "Completed").length;
  const appts = (state.appointments || []).filter((a) => a.status !== "Cancelled").length;
  const ecoCycles = state.bookings.filter((b) => b.wash_mode === "Cotton Eco" || b.care_tag === "Cold Water Only").length;
  document.getElementById("metricAvailable").textContent = avail;
  document.getElementById("metricActive").textContent = active;
  document.getElementById("metricAppointments").textContent = appts;
  document.getElementById("metricEcoSaved").textContent = `${ecoCycles * 18} L`;
}

function renderHostelAdvisor() {
  const strip = document.getElementById("hostelAdvisorStrip");
  strip.innerHTML = HOSTELS.map((hostel) => {
    const list = state.machines.filter((m) => m.block === hostel);
    const inUse = list.filter((m) => m.status === "In Use").length;
    const avail = list.filter((m) => m.status === "Available").length;
    const pct = list.length ? Math.round((inUse / list.length) * 100) : 0;
    const isGirls = hostel.includes("Girls");
    const tip = avail > 0 ? `${avail} free now · Best Eco Window` : "Busy · Try 09:30 slot";
    return `
      <div class="advisor-card">
        <div class="advisor-head">
          <strong>${hostel.replace(" (Girls)", "").replace(" (Boys)", "")}</strong>
          <span class="wing-pill ${isGirls ? "wing-girls" : "wing-boys"}">${isGirls ? "Girls Wing" : "Boys Wing"}</span>
        </div>
        <div class="load-bar"><div class="load-fill" style="width:${pct}%"></div></div>
        <div class="muted-sm">${tip}</div>
      </div>
    `;
  }).join("");
}

function renderMachines() {
  const grid = document.getElementById("machinesGrid");
  const filtered = activeBlockFilter === "ALL"
    ? state.machines
    : state.machines.filter((m) => m.block === activeBlockFilter);

  grid.innerHTML = filtered.map((m) => {
    const badgeClass = m.status === "Available" ? "badge-green" : m.status === "Fault" ? "badge-danger" : "badge-mint";
    return `
      <div class="machine-card">
        <div class="machine-top">
          <div>
            <div class="machine-title">${m.name} (${m.id})</div>
            <div class="machine-meta">${m.block} · ${m.floor}</div>
          </div>
          <span class="badge ${badgeClass}">${m.status}</span>
        </div>
        <div class="machine-meta">${m.machine_type} · ${m.capacity_kg} kg · ${m.total_cycles} cycles</div>
        ${m.fault_note ? `<div class="muted-sm" style="color:#b91c1c;">Note: ${m.fault_note}</div>` : ""}
        <button class="btn btn-secondary btn-sm" data-book-machine="${m.id}" ${m.status === "Fault" ? "disabled" : ""}>
          ${m.status === "Fault" ? "Maintenance" : "Book Slot"}
        </button>
      </div>
    `;
  }).join("");
}

function renderStageBar(currentStage) {
  const idx = STAGES.indexOf(currentStage);
  return `
    <div class="stage-bar">
      ${STAGES.map((st, i) => {
        const cls = i < idx ? "done" : i === idx ? "current" : "";
        return `<div class="stage-step ${cls}">${st}</div>`;
      }).join("")}
    </div>
  `;
}

function renderActiveBookings() {
  const container = document.getElementById("activeBookingsList");
  const active = state.bookings.filter((b) => b.stage !== "Completed");
  if (!active.length) {
    container.innerHTML = `<p class="muted-sm">No active wash cycles right now.</p>`;
    return;
  }
  container.innerHTML = active.map((b) => `
    <div class="item-card">
      <div class="item-row">
        <div>
          <strong>${b.student_name}</strong> <span class="muted-sm">(${b.register_number})</span>
          <div class="muted-sm">${b.block} · ${b.machine_id} · ${b.slot_time}</div>
          <div class="muted-sm">${b.wash_mode} · Care: <strong>${b.care_tag || "Standard"}</strong> (${b.garment_count} pcs)</div>
        </div>
        <div class="otp-box" title="Show this 4-digit OTP at pickup">
          <span>QR: ${b.bag_token}</span>
          <span>OTP: ${b.otp_code}</span>
        </div>
      </div>
      ${renderStageBar(b.stage)}
      <div class="muted-sm" style="margin-top:8px;">
        Status: <strong>${b.stage}</strong> · ETA: <strong>${b.eta_minutes} min</strong>
      </div>
    </div>
  `).join("");
}

function renderWaitlist() {
  const container = document.getElementById("waitlistContainer");
  if (!state.waitlist.length) {
    container.innerHTML = `<p class="muted-sm">Waitlist is empty.</p>`;
    return;
  }
  container.innerHTML = state.waitlist.map((w, idx) => `
    <div class="item-card">
      <div class="item-row">
        <div>
          <strong>#${idx + 1} ${w.student_name}</strong> <span class="muted-sm">(${w.register_number})</span>
          <div class="muted-sm">${w.block} · ${w.machine_type} · ${w.preferred_slot}</div>
        </div>
        <span class="badge badge-mint">Queued</span>
      </div>
    </div>
  `).join("");
}

function renderHistory() {
  const container = document.getElementById("historyContainer");
  const done = state.bookings.filter((b) => b.stage === "Completed");
  if (!done.length) {
    container.innerHTML = `<p class="muted-sm">No completed wash receipts yet.</p>`;
    return;
  }
  container.innerHTML = done.slice(0, 5).map((b) => `
    <div class="item-card">
      <div class="item-row">
        <div>
          <strong>${b.bag_token}</strong> — ${b.student_name}
          <div class="muted-sm">${b.block} · ${b.machine_id} · ${b.wash_mode}</div>
        </div>
        <span class="badge badge-green">Verified Pickup</span>
      </div>
    </div>
  `).join("");
}

function renderAppointments() {
  const container = document.getElementById("appointmentsList");
  const appts = state.appointments || [];
  if (!appts.length) {
    container.innerHTML = `<p class="muted-sm">No appointments scheduled yet.</p>`;
    return;
  }
  container.innerHTML = appts.map((a) => {
    const badgeClass = a.status === "Confirmed" ? "badge-green" : a.status === "Cancelled" ? "badge-danger" : "badge-mint";
    return `
      <div class="item-card">
        <div class="item-row">
          <div>
            <strong>${a.appointment_code}</strong> · ${a.student_name} <span class="muted-sm">(${a.register_number})</span>
            <div class="muted-sm">${a.block} · <strong>${a.service_type}</strong></div>
            <div class="muted-sm">When: ${a.appointment_date} at ${a.appointment_time} · Machine: ${a.machine_pref}</div>
            ${a.notes ? `<div class="muted-sm">Notes: ${a.notes}</div>` : ""}
          </div>
          <span class="badge ${badgeClass}">${a.status}</span>
        </div>
        ${a.status !== "Cancelled" && a.status !== "Completed" ? `
          <div class="otp-verify-row">
            <button class="btn btn-secondary btn-sm" data-appt-id="${a.id}" data-appt-status="Confirmed">Confirm</button>
            <button class="btn btn-secondary btn-sm" data-appt-id="${a.id}" data-appt-status="Cancelled">Cancel</button>
          </div>
        ` : ""}
      </div>
    `;
  }).join("");
}

function renderOperatorConsole() {
  const bList = document.getElementById("operatorBookingsList");
  const active = state.bookings.filter((b) => b.stage !== "Completed");
  bList.innerHTML = active.length ? active.map((b) => `
    <div class="item-card">
      <div class="item-row">
        <div>
          <strong>${b.bag_token}</strong> · ${b.student_name} (${b.block} · ${b.machine_id})
          <div class="muted-sm">Current Stage: <strong>${b.stage}</strong> · Expected OTP: <code>${b.otp_code}</code></div>
        </div>
        <button class="btn btn-secondary btn-sm" data-advance-id="${b.id}">Advance Stage &rarr;</button>
      </div>
      <div class="otp-verify-row">
        <input class="otp-input" type="text" maxlength="4" placeholder="4-digit OTP" id="otp-input-${b.id}" />
        <button class="btn btn-primary btn-sm" data-verify-id="${b.id}">Verify OTP &amp; Handover</button>
      </div>
    </div>
  `).join("") : `<p class="muted-sm">All cycles completed.</p>`;

  const mList = document.getElementById("operatorMachinesList");
  mList.innerHTML = state.machines.map((m) => `
    <div class="item-card">
      <div class="item-row">
        <div>
          <strong>${m.name} (${m.id})</strong> — ${m.block}
          <div class="muted-sm">Status: <strong>${m.status}</strong> · Total Cycles: ${m.total_cycles}</div>
        </div>
        <button class="btn btn-secondary btn-sm" data-fault-id="${m.id}">
          ${m.status === "Fault" ? "Clear Fault" : "Flag Fault"}
        </button>
      </div>
    </div>
  `).join("");
}

function populateMachineSelect() {
  const select = document.getElementById("bookingMachineSelect");
  select.innerHTML = state.machines
    .filter((m) => m.status !== "Fault")
    .map((m) => `<option value="${m.id}">${m.block} — ${m.name} (${m.id}) [${m.status}]</option>`)
    .join("");
}

function populateAppointmentMachinePref() {
  const hostel = document.getElementById("appointmentHostelSelect").value;
  const select = document.getElementById("appointmentMachinePref");
  const list = state.machines.filter((m) => m.block === hostel && m.status !== "Fault");
  select.innerHTML = `<option value="Any Available">Any Available in ${hostel}</option>` +
    list.map((m) => `<option value="${m.name} (${m.id})">${m.name} (${m.id})</option>`).join("");
}

function setupEvents() {
  // Set default date for appointment input
  const dateInput = document.getElementById("appointmentDateInput");
  if (dateInput && !dateInput.value) {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    dateInput.value = tomorrow;
  }

  // Navigation tabs
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nav-tab").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`view-${btn.dataset.view}`).classList.add("active");
    });
  });

  // Hostel filter chips
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeBlockFilter = chip.dataset.block;
      renderMachines();
    });
  });

  // Modals
  document.getElementById("openBookingBtn").addEventListener("click", () => {
    document.getElementById("bookingModal").classList.remove("hidden");
  });
  document.getElementById("openAppointmentBtn").addEventListener("click", () => {
    populateAppointmentMachinePref();
    document.getElementById("appointmentModal").classList.remove("hidden");
  });
  document.getElementById("openAppointmentBtn2").addEventListener("click", () => {
    populateAppointmentMachinePref();
    document.getElementById("appointmentModal").classList.remove("hidden");
  });
  document.getElementById("openWaitlistBtn").addEventListener("click", () => {
    document.getElementById("waitlistModal").classList.remove("hidden");
  });
  document.getElementById("appointmentHostelSelect").addEventListener("change", populateAppointmentMachinePref);

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).classList.add("hidden");
    });
  });

  // Delegated clicks for cards, appointments & operator actions
  document.addEventListener("click", async (e) => {
    const bookBtn = e.target.closest("[data-book-machine]");
    if (bookBtn) {
      document.getElementById("bookingMachineSelect").value = bookBtn.dataset.bookMachine;
      document.getElementById("bookingModal").classList.remove("hidden");
      return;
    }

    const advBtn = e.target.closest("[data-advance-id]");
    if (advBtn) {
      try {
        await apiPost("/api/bookings/advance", { booking_id: Number(advBtn.dataset.advanceId) });
        showToast("Wash stage advanced.");
        await fetchState();
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const verifyBtn = e.target.closest("[data-verify-id]");
    if (verifyBtn) {
      const id = Number(verifyBtn.dataset.verifyId);
      const otp = document.getElementById(`otp-input-${id}`).value;
      try {
        const res = await apiPost("/api/bookings/verify-otp", { booking_id: id, otp });
        const msg = res.promoted_waitlist
          ? `OTP Verified! Waitlisted student ${res.promoted_waitlist.student_name} auto-promoted.`
          : "OTP Verified! Bag handed over & machine released.";
        showToast(msg);
        await fetchState();
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const faultBtn = e.target.closest("[data-fault-id]");
    if (faultBtn) {
      try {
        await apiPost("/api/machines/fault", { machine_id: faultBtn.dataset.faultId });
        showToast("Machine maintenance status updated.");
        await fetchState();
      } catch (err) {
        showToast(err.message);
      }
      return;
    }

    const apptBtn = e.target.closest("[data-appt-id]");
    if (apptBtn) {
      try {
        await apiPost("/api/appointments/status", {
          appointment_id: Number(apptBtn.dataset.apptId),
          status: apptBtn.dataset.apptStatus
        });
        showToast(`Appointment marked as ${apptBtn.dataset.apptStatus}.`);
        await fetchState();
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  // Booking submit
  document.getElementById("bookingForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    try {
      const res = await apiPost("/api/bookings", payload);
      document.getElementById("bookingModal").classList.add("hidden");
      e.target.reset();
      showToast(`Slot locked! Bag ${res.booking.bag_token} · Pickup OTP: ${res.booking.otp_code}`);
      await fetchState();
    } catch (err) {
      showToast(err.message);
    }
  });

  // Appointment submit
  document.getElementById("appointmentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    try {
      const res = await apiPost("/api/appointments", payload);
      document.getElementById("appointmentModal").classList.add("hidden");
      e.target.reset();
      showToast(`Appointment ${res.appointment.appointment_code} scheduled for ${res.appointment.block}!`);
      await fetchState();
    } catch (err) {
      showToast(err.message);
    }
  });

  // Waitlist submit
  document.getElementById("waitlistForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    try {
      await apiPost("/api/waitlist", payload);
      document.getElementById("waitlistModal").classList.add("hidden");
      e.target.reset();
      showToast("Added to Smart Auto-Waitlist!");
      await fetchState();
    } catch (err) {
      showToast(err.message);
    }
  });
}

setupEvents();
fetchState();
