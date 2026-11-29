const loggedInEmail = sessionStorage.getItem("loggedInVolunteerEmail");
if (!loggedInEmail) {
  window.location.href = "index.html";
}

document.getElementById("volLogoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem("loggedInVolunteerEmail");
  window.location.href = "index.html";
});

const volunteers = JSON.parse(localStorage.getItem("ngo_volunteers") || "[]");
const currentVolunteer = volunteers.find(
  (v) => v.email.toLowerCase() === loggedInEmail.toLowerCase()
);

if (!currentVolunteer) {
  window.location.href = "index.html";
}

// NGO Catalog with Urgent Need flags
const ngoCatalog = [
  {
    name: "Asha Education Foundation",
    focus: "Literacy, mentoring, and school support",
    skillsNeeded: ["teaching", "public speaking", "mentoring", "writing"],
    urgent: true
  },
  {
    name: "Green Earth Initiative",
    focus: "Urban tree plantation, lake cleanups, and awareness",
    skillsNeeded: ["environment", "event management", "photography", "social media"],
    urgent: false
  },
  {
    name: "CareHands Health Trust",
    focus: "Community health camps and blood donation drives",
    skillsNeeded: ["first aid", "medical", "event management", "coordination"],
    urgent: true
  },
  {
    name: "Digital Bridge NGO",
    focus: "Computer literacy and graphic design support for nonprofits",
    skillsNeeded: ["coding", "design", "graphic design", "teaching", "social media"],
    urgent: false
  }
];

function getAllUpcomingEvents() {
  const adminEvents = JSON.parse(localStorage.getItem("ngo_events") || "[]").map((ev) => ({
    title: ev.title,
    ngo: ev.ngo,
    date: ev.date,
    skillsNeeded: ["teaching", "first aid", "event management", "environment", "social media"],
    urgent: true
  }));

  const defaultEvents = [
    {
      title: "Weekend Children's Coding & Math Workshop",
      ngo: "Asha Education Foundation",
      date: "2026-12-06",
      skillsNeeded: ["teaching", "coding", "mentoring"],
      urgent: true
    },
    {
      title: "Community First-Aid & Blood Drive",
      ngo: "CareHands Health Trust",
      date: "2026-12-12",
      skillsNeeded: ["first aid", "medical", "event management"],
      urgent: true
    },
    {
      title: "Bellandur Lake Cleanup & Campaign",
      ngo: "Green Earth Initiative",
      date: "2026-12-18",
      skillsNeeded: ["environment", "social media", "photography", "event management"],
      urgent: false
    }
  ];

  return [...adminEvents, ...defaultEvents];
}

// 1. Render Profile Details
function renderProfile() {
  const container = document.getElementById("volunteerProfileDetails");
  const skillBadges = currentVolunteer.skills
    .map((s) => `<span class="skill-badge">${s}</span>`)
    .join(" ");

  container.innerHTML = `
    <p><strong>Name:</strong> ${currentVolunteer.name}</p>
    <p><strong>Email:</strong> ${currentVolunteer.email}</p>
    <p><strong>Phone:</strong> ${currentVolunteer.phone}</p>
    <p><strong>City:</strong> ${currentVolunteer.city}</p>
    <p style="margin-top: 8px;"><strong>My Skills:</strong> ${skillBadges || "None listed"}</p>
    <p style="margin-top: 8px;"><strong>Events Participated:</strong> ${currentVolunteer.participated.length}</p>
    <p style="margin-top: 8px;"><strong>Latest Update:</strong> ${currentVolunteer.latestUpdate || "Active"}</p>
  `;
}

// 2. Automated PDF Contribution Certificate
document.getElementById("downloadCertBtn").addEventListener("click", () => {
  if (currentVolunteer.participated.length === 0) {
    alert("Participate in or apply to at least one event to unlock your Contribution Certificate!");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape" });

  // Border
  doc.setDrawColor(27, 67, 50);
  doc.setLineWidth(3);
  doc.rect(12, 12, 273, 186);

  doc.setFontSize(26);
  doc.setTextColor(27, 67, 50);
  doc.text("CERTIFICATE OF VOLUNTEER CONTRIBUTION", 148.5, 45, { align: "center" });

  doc.setFontSize(14);
  doc.setTextColor(60, 60, 60);
  doc.text("This certificate is proudly presented to", 148.5, 68, { align: "center" });

  doc.setFontSize(24);
  doc.setTextColor(0, 0, 0);
  doc.text(currentVolunteer.name, 148.5, 86, { align: "center" });

  doc.setFontSize(13);
  doc.setTextColor(60, 60, 60);
  const eventsText = currentVolunteer.participated.join(", ");
  doc.text(
    `In recognition of dedicated community service and active participation in:`,
    148.5,
    106,
    { align: "center" }
  );
  doc.setFontSize(12);
  doc.text(eventsText, 148.5, 118, { align: "center", maxWidth: 230 });

  doc.setFontSize(12);
  doc.text(`Skills Contributed: ${currentVolunteer.skills.join(", ")}`, 148.5, 138, { align: "center" });
  doc.text(`Issued on: ${new Date().toLocaleDateString()}`, 40, 172);
  doc.text("Authorized NGO Coordinator", 255, 172, { align: "right" });

  doc.save(`${currentVolunteer.name.replace(/\s+/g, "_")}_Volunteer_Certificate.pdf`);
});

// 3. Render Skill-Based NGO & Event Recommendations (with Urgent Need Badges)
function renderRecommendations(searchQuery = "") {
  const query = searchQuery.trim().toLowerCase();
  const activeSkills = query
    ? query.split(",").map((s) => s.trim()).filter(Boolean)
    : currentVolunteer.skills.map((s) => s.toLowerCase());

  const ngosDiv = document.getElementById("recommendedNgosList");
  const eventsDiv = document.getElementById("recommendedEventsList");

  const matchedNgos = ngoCatalog.filter(
    (ngo) =>
      activeSkills.length === 0 ||
      ngo.skillsNeeded.some((req) =>
        activeSkills.some((userSkill) => req.includes(userSkill) || userSkill.includes(req))
      )
  );

  ngosDiv.innerHTML = matchedNgos.length
    ? matchedNgos
        .map(
          (ngo) => `
        <div class="ngo-item">
          <strong>${ngo.name}</strong>
          ${ngo.urgent ? `<span class="urgent-badge">URGENT NEED</span>` : ""}
          <p style="font-size: 13px; color: #555;">${ngo.focus}</p>
          <div style="margin-top: 4px;">
            ${ngo.skillsNeeded.map((s) => `<span class="skill-badge">${s}</span>`).join(" ")}
          </div>
        </div>`
        )
        .join("")
    : `<p style="font-size: 14px; color: #666;">No matching NGOs found for "${searchQuery}".</p>`;

  const allEvents = getAllUpcomingEvents();
  const matchedEvents = allEvents.filter(
    (ev) =>
      activeSkills.length === 0 ||
      ev.skillsNeeded.some((req) =>
        activeSkills.some((userSkill) => req.includes(userSkill) || userSkill.includes(req))
      )
  );

  eventsDiv.innerHTML = matchedEvents.length
    ? matchedEvents
        .map(
          (ev) => `
        <div class="ngo-item">
          <strong>${ev.title}</strong>
          ${ev.urgent ? `<span class="urgent-badge">URGENT</span>` : ""}
          <p style="font-size: 13px; color: #555;">${ev.ngo} &bull; Date: ${ev.date}</p>
          <button style="margin-top: 6px; padding: 5px 10px; font-size: 12px;" onclick="applyForEvent('${ev.title}')">
            Apply to Volunteer
          </button>
        </div>`
        )
        .join("")
    : `<p style="font-size: 14px; color: #666;">No upcoming events match "${searchQuery}".</p>`;
}

window.applyForEvent = function (eventTitle) {
  const allVols = JSON.parse(localStorage.getItem("ngo_volunteers") || "[]");
  const idx = allVols.findIndex((v) => v.email.toLowerCase() === currentVolunteer.email.toLowerCase());
  if (idx !== -1) {
    if (!allVols[idx].participated.includes(eventTitle)) {
      allVols[idx].participated.push(eventTitle);
      allVols[idx].latestUpdate = `Signed up for ${eventTitle}`;
      localStorage.setItem("ngo_volunteers", JSON.stringify(allVols));
      currentVolunteer.participated = allVols[idx].participated;
      currentVolunteer.latestUpdate = allVols[idx].latestUpdate;
      renderProfile();
      renderActivityChart();
      alert(`You have applied for "${eventTitle}"!`);
    } else {
      alert(`You are already registered for "${eventTitle}".`);
    }
  }
};

// 4. QR Check-In Verification Form
document.getElementById("qrCheckInForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const enteredCode = document.getElementById("checkInCodeInput").value.trim().toUpperCase();
  const allEvents = getAllUpcomingEvents();

  const matchedEvent = allEvents.find((ev) => {
    const expectedCode =
      "CHK-" + ev.title.replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase() + "-2026";
    return expectedCode === enteredCode;
  });

  if (!matchedEvent) {
    alert("Invalid check-in code. Please verify the code from the event QR pass.");
    return;
  }

  const attendance = JSON.parse(localStorage.getItem("ngo_attendance") || "[]");
  attendance.unshift({
    volunteer: currentVolunteer.name,
    event: matchedEvent.title,
    status: "Present (QR Verified)",
    update: "Checked in via Event QR Code",
    date: new Date().toLocaleDateString()
  });
  localStorage.setItem("ngo_attendance", JSON.stringify(attendance));

  const allVols = JSON.parse(localStorage.getItem("ngo_volunteers") || "[]");
  const idx = allVols.findIndex((v) => v.email.toLowerCase() === currentVolunteer.email.toLowerCase());
  if (idx !== -1) {
    if (!allVols[idx].participated.includes(matchedEvent.title)) {
      allVols[idx].participated.push(matchedEvent.title);
    }
    allVols[idx].latestUpdate = `QR Checked-In: ${matchedEvent.title}`;
    localStorage.setItem("ngo_volunteers", JSON.stringify(allVols));
    currentVolunteer.participated = allVols[idx].participated;
    currentVolunteer.latestUpdate = allVols[idx].latestUpdate;
  }

  renderMyAttendance();
  renderProfile();
  renderActivityChart();
  alert(`Attendance marked Present for "${matchedEvent.title}"!`);
  e.target.reset();
});

// 5. Render Attendance Records
function renderMyAttendance() {
  const allAttendance = JSON.parse(localStorage.getItem("ngo_attendance") || "[]");
  const myRecords = allAttendance.filter(
    (r) => r.volunteer.toLowerCase() === currentVolunteer.name.toLowerCase()
  );

  const tbody = document.getElementById("myAttendanceTableBody");
  tbody.innerHTML = myRecords.length
    ? myRecords
        .map(
          (r) => `
        <tr>
          <td><strong>${r.event}</strong></td>
          <td>${r.status}</td>
          <td>${r.update}</td>
          <td>${r.date}</td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="4">No attendance logs recorded yet.</td></tr>`;
}

// 6. Render Activity Chart
let chartInstance = null;
function renderActivityChart() {
  const ctx = document.getElementById("activityChart").getContext("2d");
  if (chartInstance) {
    chartInstance.destroy();
  }

  const completedCount = currentVolunteer.participated.length;
  const skillCount = currentVolunteer.skills.length;

  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Teaching Drives", "Health Camps", "Eco Cleanups", "Total Events"],
      datasets: [
        {
          label: "Activities Performed",
          data: [
            Math.max(1, Math.ceil(completedCount / 2)),
            Math.floor(completedCount / 2),
            skillCount > 1 ? 1 : 0,
            completedCount
          ],
          backgroundColor: ["#2d6a4f", "#40916c", "#52b788", "#1b4332"]
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 }
        }
      }
    }
  });
}

const skillInput = document.getElementById("skillSearchInput");
skillInput.value = currentVolunteer.skills.join(", ");
skillInput.addEventListener("input", (e) => {
  renderRecommendations(e.target.value);
});

renderProfile();
renderRecommendations(skillInput.value);
renderMyAttendance();
renderActivityChart();