// Protect Admin Route
if (sessionStorage.getItem("isAdminAuthenticated") !== "true") {
  window.location.href = "index.html";
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem("isAdminAuthenticated");
  window.location.href = "index.html";
});

// Seed initial sample data if localStorage is empty
function initSampleData() {
  if (!localStorage.getItem("ngo_volunteers")) {
    const sampleVolunteers = [
      {
        id: "v1",
        name: "Ananya Rao",
        email: "ananya@example.com",
        phone: "9876543210",
        city: "Bengaluru",
        skills: ["Teaching", "Public Speaking"],
        participated: ["Weekend Literacy Drive"],
        latestUpdate: "Completed 4 hours tutoring primary students."
      },
      {
        id: "v2",
        name: "Rohan Sharma",
        email: "rohan@example.com",
        phone: "9123456780",
        city: "Mysuru",
        skills: ["First Aid", "Event Management"],
        participated: ["Rural Health Camp"],
        latestUpdate: "Managed patient registration desk."
      }
    ];
    localStorage.setItem("ngo_volunteers", JSON.stringify(sampleVolunteers));
  }

  if (!localStorage.getItem("ngo_events")) {
    const sampleEvents = [
      {
        title: "Lake Cleanup & Sapling Drive",
        ngo: "Green Earth Initiative",
        date: "2026-12-05",
        volunteers: "Ananya Rao, Rohan Sharma"
      }
    ];
    localStorage.setItem("ngo_events", JSON.stringify(sampleEvents));
  }

  if (!localStorage.getItem("ngo_attendance")) {
    localStorage.setItem("ngo_attendance", JSON.stringify([]));
  }
}

function renderVolunteers(filterText = "") {
  const volunteers = JSON.parse(localStorage.getItem("ngo_volunteers") || "[]");
  const tbody = document.getElementById("volunteerTableBody");
  const select = document.getElementById("attVolunteerSelect");
  const query = filterText.toLowerCase();

  tbody.innerHTML = "";
  select.innerHTML = "";

  volunteers.forEach((v) => {
    // Populate dropdown for attendance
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
      const skillTags = v.skills
        .map((s) => `<span class="skill-badge">${s}</span>`)
        .join(" ");

      tr.innerHTML = `
        <td><strong>${v.name}</strong></td>
        <td>${v.email}<br><small>${v.phone}</small></td>
        <td>${v.city}</td>
        <td>${skillTags}</td>
        <td>${v.participated.join(", ") || "None yet"}</td>
        <td>${v.latestUpdate || "-"}</td>
      `;
      tbody.appendChild(tr);
    }
  });
}

function renderAttendance() {
  const records = JSON.parse(localStorage.getItem("ngo_attendance") || "[]");
  const tbody = document.getElementById("attendanceTableBody");
  tbody.innerHTML = "";

  records.forEach((r) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${r.volunteer}</td>
      <td>${r.event}</td>
      <td><strong>${r.status}</strong></td>
      <td>${r.update}</td>
      <td>${r.date}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderEvents() {
  const events = JSON.parse(localStorage.getItem("ngo_events") || "[]");
  const tbody = document.getElementById("eventsTableBody");
  const qrSelect = document.getElementById("qrEventSelect");
  tbody.innerHTML = "";
  if (qrSelect) qrSelect.innerHTML = "";

  events.forEach((ev, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${ev.title}</strong></td>
      <td>${ev.ngo}</td>
      <td>${ev.date}</td>
      <td>${ev.volunteers}</td>
    `;
    tbody.appendChild(tr);

    if (qrSelect) {
      const opt = document.createElement("option");
      opt.value = ev.title;
      opt.textContent = `${ev.title} (${ev.date})`;
      qrSelect.appendChild(opt);
    }
  });
}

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
      width: 110,
      height: 110
    });

    document.getElementById("qrEventLabel").textContent = selectedEvent;
    document.getElementById("qrEventCode").textContent = code;
    qrBox.style.display = "flex";
  });
}

function renderDonations() {
  const donations = JSON.parse(localStorage.getItem("ngo_donations") || "[]");
  const tbody = document.getElementById("donationsTableBody");
  tbody.innerHTML = "";

  donations.forEach((d) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${d.name}</strong></td>
      <td>${d.email}</td>
      <td>${d.phone}</td>
      <td>${d.address || "-"}</td>
      <td>${d.ngo}</td>
      <td>₹${d.amount}</td>
      <td>${d.date}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Search Filter
document.getElementById("volunteerSearch").addEventListener("input", (e) => {
  renderVolunteers(e.target.value);
});

// Add Attendance & Update Volunteer Record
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

  // Also update volunteer's participated list and latest update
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
});

// Add Upcoming Event
document.getElementById("eventForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const events = JSON.parse(localStorage.getItem("ngo_events") || "[]");
  events.push({
    title: document.getElementById("eventTitle").value,
    ngo: document.getElementById("eventNgo").value,
    date: document.getElementById("eventDate").value,
    volunteers: document.getElementById("eventVolunteers").value
  });
  localStorage.setItem("ngo_events", JSON.stringify(events));
  renderEvents();
  e.target.reset();
});

initSampleData();
renderVolunteers();
renderAttendance();
renderEvents();
renderDonations();