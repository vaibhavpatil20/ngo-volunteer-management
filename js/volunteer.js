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

// NGO Catalog with matching skills
const ngoCatalog = [
  {
    name: "Asha Education Foundation",
    focus: "Literacy, mentoring, and school support",
    skillsNeeded: ["teaching", "public speaking", "mentoring", "writing"]
  },
  {
    name: "Green Earth Initiative",
    focus: "Urban tree plantation, lake cleanups, and awareness",
    skillsNeeded: ["environment", "event management", "photography", "social media"]
  },
  {
    name: "CareHands Health Trust",
    focus: "Community health camps and blood donation drives",
    skillsNeeded: ["first aid", "medical", "event management", "coordination"]
  },
  {
    name: "Digital Bridge NGO",
    focus: "Computer literacy and graphic design support for nonprofits",
    skillsNeeded: ["coding", "design", "graphic design", "teaching", "social media"]
  }
];

// Default upcoming events combined with Admin-created events
function getAllUpcomingEvents() {
  const adminEvents = JSON.parse(localStorage.getItem("ngo_events") || "[]").map((ev) => ({
    title: ev.title,
    ngo: ev.ngo,
    date: ev.date,
    skillsNeeded: ["teaching", "first aid", "event management", "environment", "social media"]
  }));

  const defaultEvents = [
    {
      title: "Weekend Children's Coding & Math Workshop",
      ngo: "Asha Education Foundation",
      date: "2026-12-06",
      skillsNeeded: ["teaching", "coding", "mentoring"]
    },
    {
      title: "Community First-Aid & Blood Drive",
      ngo: "CareHands Health Trust",
      date: "2026-12-12",
      skillsNeeded: ["first aid", "medical", "event management"]
    },
    {
      title: "Bellandur Lake Cleanup & Campaign",
      ngo: "Green Earth Initiative",
      date: "2026-12-18",
      skillsNeeded: ["environment", "social media", "photography", "event management"]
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
    <p style="margin-top: 8px;"><strong>Events Completed:</strong> ${currentVolunteer.participated.length}</p>
    <p style="margin-top: 8px;"><strong>Latest Update:</strong> ${currentVolunteer.latestUpdate || "Active"}</p>
  `;
}

// 2. Render Skill-Based NGO & Event Recommendations
function renderRecommendations(searchQuery = "") {
  const query = searchQuery.trim().toLowerCase();
  const activeSkills = query
    ? query.split(",").map((s) => s.trim()).filter(Boolean)
    : currentVolunteer.skills.map((s) => s.toLowerCase());

  const ngosDiv = document.getElementById("recommendedNgosList");
  const eventsDiv = document.getElementById("recommendedEventsList");

  const matchedNgos = ngoCatalog.filter((ngo) =>
    activeSkills.length === 0 ||
    ngo.skillsNeeded.some((req) => activeSkills.some((userSkill) => req.includes(userSkill) || userSkill.includes(req)))
  );

  ngosDiv.innerHTML = matchedNgos.length
    ? matchedNgos
        .map(
          (ngo) => `
        <div class="ngo-item">
          <strong>${ngo.name}</strong>
          <p style="font-size: 13px; color: #555;">${ngo.focus}</p>
          <div style="margin-top: 4px;">
            ${ngo.skillsNeeded.map((s) => `<span class="skill-badge">${s}</span>`).join(" ")}
          </div>
        </div>`
        )
        .join("")
    : `<p style="font-size: 14px; color: #666;">No matching NGOs found for "${searchQuery}".</p>`;

  const allEvents = getAllUpcomingEvents();
  const matchedEvents = allEvents.filter((ev) =>
    activeSkills.length === 0 ||
    ev.skillsNeeded.some((req) => activeSkills.some((userSkill) => req.includes(userSkill) || userSkill.includes(req)))
  );

  eventsDiv.innerHTML = matchedEvents.length
    ? matchedEvents
        .map(
          (ev) => `
        <div class="ngo-item">
          <strong>${ev.title}</strong>
          <p style="font-size: 13px; color: #555;">${ev.ngo} &bull; Date: ${ev.date}</p>
          <button style="margin-top: 6px; padding: 5px 10px; font-size: 12px;" onclick="applyForEvent('${ev.title}')">
            Apply to Volunteer
          </button>
        </div>`
        )
        .join("")
    : `<p style="font-size: 14px; color: #666;">No upcoming events match "${searchQuery}".</p>`;
}

// Allow Volunteer to Apply to an Event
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

// 3. Render Attendance Records for Current Volunteer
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

// 4. Render Participation & Activity Graph (Chart.js)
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

// Live Skill Search Listener
const skillInput = document.getElementById("skillSearchInput");
skillInput.value = currentVolunteer.skills.join(", ");
skillInput.addEventListener("input", (e) => {
  renderRecommendations(e.target.value);
});

renderProfile();
renderRecommendations(skillInput.value);
renderMyAttendance();
renderActivityChart();