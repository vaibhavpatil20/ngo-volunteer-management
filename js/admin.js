if (sessionStorage.getItem("isAdminAuthenticated") !== "true") {
  window.location.href = "index.html";
}

const activeNgo = sessionStorage.getItem("activeNgoName");
if (!activeNgo) {
  window.location.href = "index.html";
}

// 1. Update the header with the logged-in NGO's name & verification status
const ngoTitleEl = document.getElementById("active-ngo-title");
const ngoSubEl = document.getElementById("active-ngo-subtitle");
const eventNgoInput = document.getElementById("eventNgo");

if (ngoTitleEl) ngoTitleEl.textContent = activeNgo;
if (ngoSubEl) ngoSubEl.textContent = "Registered NGO Admin Portal";
if (eventNgoInput) {
  eventNgoInput.value = activeNgo;
  eventNgoInput.readOnly = true;
}

// Check if Super-Admin has verified this NGO's documents
const apps = JSON.parse(localStorage.getItem("ngo_applications") || "[]");
const myApp = apps.find((a) => a.name.toLowerCase() === activeNgo.toLowerCase());
const pillEl = document.getElementById("ngo-verification-pill");

if (pillEl) {
  if (!myApp || myApp.status === "Verified") {
    pillEl.textContent = "✓ Verified Partner";
    pillEl.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#DDF2E4] text-[#164234]";
  } else if (myApp.status === "Rejected") {
    pillEl.textContent = "✕ Verification Rejected";
    pillEl.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-800";
  } else {
    pillEl.textContent = "⏳ Documents Under Review";
    pillEl.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900";
  }
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem("isAdminAuthenticated");
  sessionStorage.removeItem("activeNgoName");
  window.location.href = "index.html";
});

// 2. Seed initial sample data if empty
function initSampleData() {
  if (!localStorage.getItem("ngo_volunteers")) {
    localStorage.setItem("ngo_volunteers", JSON.stringify([
      {
        id: "v1",
        name: "Ananya Rao",
        email: "ananya@example.com",
        phone: "9876543210",
        city: "Bengaluru",
        skills: ["Teaching", "Public Speaking"],
        participated: ["Lake Cleanup & Sapling Drive"],
        latestUpdate: "Completed 4 hours planting native saplings."
      },
      {
        id: "v2",
        name: "Rohan Sharma",
        email: "rohan@example.com",
        phone: "9123456780",
        city: "Mysuru",
        skills: ["First Aid", "Event Management"],
        participated: ["Lake Cleanup & Sapling Drive"],
        latestUpdate: "Managed volunteer registration desk."
      }
    ]));
  }

  if (!localStorage.getItem("ngo_events")) {
    localStorage.setItem("ngo_events", JSON.stringify([
      {
        title: "Lake Cleanup & Sapling Drive",
        ngo: "Green Earth Initiative",
        date: "2026-12-18",
        volunteers: "Ananya Rao, Rohan Sharma"
      }
    ]));
  }

  if (!localStorage.getItem("ngo_attendance")) {
    localStorage.setItem("ngo_attendance", JSON.stringify([]));
  }

  if (!localStorage.getItem("ngo_donations")) {
    localStorage.setItem("ngo_donations", JSON.stringify([
      {
        name: "Karthik Nair",
        email: "karthik@example.com",
        phone: "9845012345",
        address: "Indiranagar, Bengaluru",
        ngo: "Green Earth Initiative",
        amount: 5000,
        date: "2026-11-24"
      }
    ]));
  }
}

// 3. Helper filters scoped strictly to the active NGO
function getMyEvents() {
  const allEvents = JSON.parse(localStorage.getItem("ngo_events") || "[]");
  return allEvents.filter((ev) => ev.ngo.toLowerCase() === activeNgo.toLowerCase());
}

function getMyVolunteers() {
  const allVolunteers = JSON.parse(localStorage.getItem("ngo_volunteers") || "[]");
  const myEvents = getMyEvents();
  const myEventTitles = myEvents.map((e) => e.title.toLowerCase());
  const assignedNames = myEvents.flatMap((e) =>
    e.volunteers.split(",").map((n) => n.trim().toLowerCase())
  );

  return allVolunteers.filter(
    (v) =>
      assignedNames.includes(v.name.toLowerCase()) ||
      v.participated.some((p) => myEventTitles.includes(p.toLowerCase()))
  );
}

function updateAdminStats() {
  const volunteers = getMyVolunteers();
  const events = getMyEvents();
  const myEventTitles = events.map((e) => e.title.toLowerCase());
  const attendance = JSON.parse(localStorage.getItem("ngo_attendance") || "[]").filter((r) =>
    myEventTitles.includes(r.event.toLowerCase())
  );
  const donations = JSON.parse(localStorage.getItem("ngo_donations") || "[]").filter(
    (d) => d.ngo.toLowerCase() === activeNgo.toLowerCase()
  );

  const totalFunds = donations.reduce((sum, d) => sum + Number(d.amount || 0), 0);

  document.getElementById("stat-volunteers").textContent = volunteers.length;
  document.getElementById("stat-events").textContent = events.length;
  document.getElementById("stat-attendance").textContent = attendance.length;
  document.getElementById("stat-donations").textContent = `₹${totalFunds.toLocaleString("en-IN")}`;
}

// 4. Render tables
function renderVolunteers(filterText = "") {
  const volunteers = getMyVolunteers();
  const tbody = document.getElementById("volunteerTableBody");
  const select = document.getElementById("attVolunteerSelect");
  const query = filterText.toLowerCase();

  tbody.innerHTML = "";
  select.innerHTML = "";

  if (volunteers.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="px-5 py-8 text-center text-sm text-gray-400">No volunteers assigned to ${activeNgo} yet. Add an upcoming event and assign volunteers to track them here.</td></tr>`;
    updateAdminStats();
    return;
  }

  volunteers.forEach((v) => {
    const opt = document.createElement("option");
    opt.value = v.name;
    opt.textContent = v.name;
    select.appendChild(opt);

    const matches =
      v.name.toLowerCase().includes(query) ||
      v.city.toLowerCase().includes(query) ||
      v.skills.some((s) => s.toLowerCase().includes(query));

    if (matches) {
      const tr = document.createElement("tr");
      tr.className = "hover:bg-[#FAF9F6] transition-colors";
      const skillTags = v.skills
        .map((s) => `<span class="inline-block px-2.5 py-0.5 rounded-full bg-[#DDF2E4] text-[#164234] text-xs font-semibold mr-1 mb-1">${s}</span>`)
        .join("");

      tr.innerHTML = `
        <td class="px-5 py-4 font-bold text-[#11221B]">${v.name}</td>
        <td class="px-5 py-4 text-sm text-gray-600">${v.email}<br><span class="text-xs text-gray-400">${v.phone}</span></td>
        <td class="px-5 py-4 text-sm text-gray-700">${v.city}</td>
        <td class="px-5 py-4">${skillTags}</td>
        <td class="px-5 py-4 text-sm text-gray-700">${v.participated.join(", ") || "None yet"}</td>
        <td class="px-5 py-4 text-sm text-gray-500">${v.latestUpdate || "-"}</td>
      `;
      tbody.appendChild(tr);
    }
  });
  updateAdminStats();
}

function renderAttendance() {
  const myEventTitles = getMyEvents().map((e) => e.title.toLowerCase());
  const records = JSON.parse(localStorage.getItem("ngo_attendance") || "[]").filter((r) =>
    myEventTitles.includes(r.event.toLowerCase())
  );
  const tbody = document.getElementById("attendanceTableBody");
  tbody.innerHTML = "";

  if (records.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="px-5 py-8 text-center text-sm text-gray-400">No attendance records for ${activeNgo} yet.</td></tr>`;
    updateAdminStats();
    return;
  }

  records.forEach((r) => {
    const isPresent = r.status.toLowerCase().includes("present");
    const badgeClass = isPresent ? "bg-[#DDF2E4] text-[#164234]" : "bg-red-50 text-red-700";

    const tr = document.createElement("tr");
    tr.className = "hover:bg-[#FAF9F6] transition-colors";
    tr.innerHTML = `
      <td class="px-5 py-4 font-bold text-[#11221B]">${r.volunteer}</td>
      <td class="px-5 py-4 text-sm text-gray-700">${r.event}</td>
      <td class="px-5 py-4"><span class="px-3 py-1 rounded-full text-xs font-bold ${badgeClass}">${r.status}</span></td>
      <td class="px-5 py-4 text-sm text-gray-600">${r.update}</td>
      <td class="px-5 py-4 text-xs text-gray-500">${r.date}</td>
    `;
    tbody.appendChild(tr);
  });
  updateAdminStats();
}

function renderEvents() {
  const events = getMyEvents();
  const tbody = document.getElementById("eventsTableBody");
  const qrSelect = document.getElementById("qrEventSelect");
  tbody.innerHTML = "";
  if (qrSelect) qrSelect.innerHTML = "";

  if (events.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="px-5 py-8 text-center text-sm text-gray-400">No upcoming events created for ${activeNgo} yet. Click "+ Add Upcoming Event" above.</td></tr>`;
    updateAdminStats();
    return;
  }

  events.forEach((ev) => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-[#FAF9F6] transition-colors";
    tr.innerHTML = `
      <td class="px-5 py-4 font-bold text-[#11221B]">${ev.title}</td>
      <td class="px-5 py-4 text-sm text-gray-700">${ev.ngo}</td>
      <td class="px-5 py-4 text-sm text-gray-600">${ev.date}</td>
      <td class="px-5 py-4 text-sm text-gray-700">${ev.volunteers}</td>
    `;
    tbody.appendChild(tr);

    if (qrSelect) {
      const opt = document.createElement("option");
      opt.value = ev.title;
      opt.textContent = `${ev.title} (${ev.date})`;
      qrSelect.appendChild(opt);
    }
  });
  updateAdminStats();
}

function renderDonations() {
  const donations = JSON.parse(localStorage.getItem("ngo_donations") || "[]").filter(
    (d) => d.ngo.toLowerCase() === activeNgo.toLowerCase()
  );
  const tbody = document.getElementById("donationsTableBody");
  tbody.innerHTML = "";

  if (donations.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="px-5 py-8 text-center text-sm text-gray-400">No donations recorded for ${activeNgo} yet.</td></tr>`;
    updateAdminStats();
    return;
  }

  donations.forEach((d) => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-[#FAF9F6] transition-colors";
    tr.innerHTML = `
      <td class="px-5 py-4 font-bold text-[#11221B]">${d.name}</td>
      <td class="px-5 py-4 text-sm text-gray-600">${d.email}</td>
      <td class="px-5 py-4 text-sm text-gray-600">${d.phone}</td>
      <td class="px-5 py-4 text-sm text-gray-500">${d.address || "-"}</td>
      <td class="px-5 py-4 text-sm font-medium text-[#164234]">${d.ngo}</td>
      <td class="px-5 py-4 font-bold text-[#11221B]">₹${Number(d.amount).toLocaleString("en-IN")}</td>
      <td class="px-5 py-4 text-xs text-gray-500">${d.date}</td>
    `;
    tbody.appendChild(tr);
  });
  updateAdminStats();
}

// 5. Interactive Event Listeners (Search, QR, Forms)
const generateQrBtn = document.getElementById("generateQrBtn");
if (generateQrBtn) {
  generateQrBtn.addEventListener("click", () => {
    const selectedEvent = document.getElementById("qrEventSelect").value;
    if (!selectedEvent) return;

    const code = "CHK-" + selectedEvent.replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase() + "-2026";
    const qrBox = document.getElementById("qrPreviewBox");
    const qrContainer = document.getElementById("qrCodeCanvas");

    qrContainer.innerHTML = "";
    new QRCode(qrContainer, {
      text: JSON.stringify({ event: selectedEvent, checkInCode: code }),
      width: 112,
      height: 112,
      colorDark: "#164234",
      colorLight: "#ffffff"
    });

    document.getElementById("qrEventLabel").textContent = selectedEvent;
    document.getElementById("qrEventCode").textContent = code;
    qrBox.classList.remove("hidden");
    qrBox.classList.add("flex");
  });
}

document.getElementById("volunteerSearch").addEventListener("input", (e) => {
  renderVolunteers(e.target.value);
});

document.getElementById("attendanceForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const volunteerName = document.getElementById("attVolunteerSelect").value;
  const eventName = document.getElementById("attEventName").value;
  const status = document.getElementById("attStatus").value;
  const updateNote = document.getElementById("attUpdateNote").value;

  const records = JSON.parse(localStorage.getItem("ngo_attendance") || "[]");
  records.unshift({
    volunteer: volunteerName,
    event: eventName,
    status,
    update: updateNote,
    date: new Date().toLocaleDateString()
  });
  localStorage.setItem("ngo_attendance", JSON.stringify(records));

  const volunteers = JSON.parse(localStorage.getItem("ngo_volunteers") || "[]");
  const idx = volunteers.findIndex((v) => v.name === volunteerName);
  if (idx !== -1) {
    if (status === "Present" && !volunteers[idx].participated.includes(eventName)) {
      volunteers[idx].participated.push(eventName);
    }
    volunteers[idx].latestUpdate = updateNote;
    localStorage.setItem("ngo_volunteers", JSON.stringify(volunteers));
  }

  renderAttendance();
  renderVolunteers();
  e.target.reset();
  if (typeof closeAdminModal === "function") closeAdminModal("attendance-modal");
});

document.getElementById("eventForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const eventTitle = document.getElementById("eventTitle").value.trim();
  const eventDate = document.getElementById("eventDate").value;
  const volunteerNamesRaw = document.getElementById("eventVolunteers").value;

  // 1. Save the event
  const events = JSON.parse(localStorage.getItem("ngo_events") || "[]");
  events.push({
    title: eventTitle,
    ngo: activeNgo,
    date: eventDate,
    volunteers: volunteerNamesRaw
  });
  localStorage.setItem("ngo_events", JSON.stringify(events));

  // 2. Ensure every assigned volunteer exists in ngo_volunteers
  const volunteers = JSON.parse(localStorage.getItem("ngo_volunteers") || "[]");
  const names = volunteerNamesRaw.split(",").map((n) => n.trim()).filter(Boolean);

  names.forEach((name) => {
    const existing = volunteers.find((v) => v.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      if (!existing.participated.includes(eventTitle)) {
        existing.participated.push(eventTitle);
      }
    } else {
      volunteers.push({
        id: "v-" + Date.now() + Math.floor(Math.random() * 1000),
        name: name,
        email: name.toLowerCase().replace(/\s+/g, ".") + "@volunteer.org",
        phone: "Pending",
        city: "Bengaluru",
        skills: ["General Volunteer"],
        participated: [eventTitle],
        latestUpdate: "Assigned to " + eventTitle
      });
    }
  });
  localStorage.setItem("ngo_volunteers", JSON.stringify(volunteers));

  renderEvents();
  renderVolunteers();
  e.target.reset();
  if (eventNgoInput) eventNgoInput.value = activeNgo;
  if (typeof closeAdminModal === "function") closeAdminModal("event-modal");
});
initSampleData();
renderVolunteers();
renderAttendance();
renderEvents();
renderDonations();