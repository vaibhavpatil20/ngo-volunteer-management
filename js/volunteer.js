// Ensure sample volunteer data exists so direct dashboard navigation always works
if (!localStorage.getItem("ngo_volunteers")) {
  localStorage.setItem(
    "ngo_volunteers",
    JSON.stringify([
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
    ])
  );
}

const loggedInEmail = sessionStorage.getItem("loggedInVolunteerEmail");
if (!loggedInEmail) {
  window.location.href = "index.html";
}

document.getElementById("volLogoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem("loggedInVolunteerEmail");
  window.location.href = "index.html";
});

const volunteers = JSON.parse(localStorage.getItem("ngo_volunteers") || "[]");
let currentVolunteer = volunteers.find(
  (v) => v.email.toLowerCase() === (loggedInEmail || "").toLowerCase()
);

if (!currentVolunteer && loggedInEmail) {
  currentVolunteer = {
    id: "v-" + Date.now(),
    name: loggedInEmail.split("@")[0].replace(/[._]/g, " "),
    email: loggedInEmail,
    phone: "9876543210",
    city: "Bengaluru",
    skills: ["Teaching", "Environment", "Event Management"],
    participated: ["Green Bengaluru Initiative"],
    latestUpdate: "Active community volunteer"
  };
  volunteers.push(currentVolunteer);
  localStorage.setItem("ngo_volunteers", JSON.stringify(volunteers));
}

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
      title: "Lake Cleanup & Sapling Drive",
      ngo: "Green Earth Initiative",
      date: "2026-12-18",
      skillsNeeded: ["environment", "social media", "photography", "event management"],
      urgent: false
    }
  ];

  return [...adminEvents, ...defaultEvents];
}

function renderProfile() {
  const container = document.getElementById("volunteerProfileDetails");
  const skillBadges = currentVolunteer.skills
    .map((s) => `<span class="inline-block px-3 py-1 rounded-full bg-[#DDF2E4] text-[#164234] text-xs font-semibold mr-1.5 mb-1.5">${s}</span>`)
    .join("");

  container.innerHTML = `
    <div class="space-y-2.5 text-sm text-gray-700">
      <div class="flex justify-between py-1.5 border-b border-gray-100"><span class="text-gray-500">Full Name</span><strong class="text-[#11221B]">${currentVolunteer.name}</strong></div>
      <div class="flex justify-between py-1.5 border-b border-gray-100"><span class="text-gray-500">Email</span><span>${currentVolunteer.email}</span></div>
      <div class="flex justify-between py-1.5 border-b border-gray-100"><span class="text-gray-500">Phone</span><span>${currentVolunteer.phone}</span></div>
      <div class="flex justify-between py-1.5 border-b border-gray-100"><span class="text-gray-500">City</span><span>${currentVolunteer.city}</span></div>
      <div class="pt-1">
        <span class="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Verified Skills</span>
        <div>${skillBadges || "None listed"}</div>
      </div>
    </div>
  `;

  const statEvents = document.getElementById("vol-stat-events");
  const statHours = document.getElementById("vol-stat-hours");
  const statSkills = document.getElementById("vol-stat-skills");
  if (statEvents) statEvents.textContent = currentVolunteer.participated.length;
  if (statHours) statHours.textContent = `${currentVolunteer.participated.length * 4} hrs`;
  if (statSkills) statSkills.textContent = currentVolunteer.skills.length;
}

document.getElementById("downloadCertBtn").addEventListener("click", () => {
  if (currentVolunteer.participated.length === 0) {
    alert("Participate in or apply to at least one event to unlock your Contribution Certificate!");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape" });

  doc.setDrawColor(22, 66, 52);
  doc.setLineWidth(3);
  doc.rect(12, 12, 273, 186);

  doc.setFontSize(26);
  doc.setTextColor(22, 66, 52);
  doc.text("CERTIFICATE OF VOLUNTEER CONTRIBUTION", 148.5, 45, { align: "center" });

  doc.setFontSize(14);
  doc.setTextColor(75, 85, 99);
  doc.text("This certificate is proudly presented to", 148.5, 68, { align: "center" });

  doc.setFontSize(24);
  doc.setTextColor(17, 34, 27);
  doc.text(currentVolunteer.name, 148.5, 86, { align: "center" });

  doc.setFontSize(13);
  doc.setTextColor(75, 85, 99);
  const eventsText = currentVolunteer.participated.join(", ");
  doc.text(
    "In recognition of dedicated community service and active participation in:",
    148.5,
    106,
    { align: "center" }
  );
  doc.setFontSize(12);
  doc.text(eventsText, 148.5, 118, { align: "center", maxWidth: 230 });

  doc.setFontSize(12);
  doc.text(`Skills Contributed: ${currentVolunteer.skills.join(", ")}`, 148.5, 138, { align: "center" });
  doc.text(`Issued on: ${new Date().toLocaleDateString()}`, 40, 172);
  doc.text("Hands Of Hope • Authorized NGO Coordinator", 255, 172, { align: "right" });

  doc.save(`${currentVolunteer.name.replace(/\s+/g, "_")}_Volunteer_Certificate.pdf`);
});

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
        <tr class="hover:bg-[#FAF9F6] transition-colors">
          <td class="px-5 py-4 font-bold text-[#11221B]">${r.event}</td>
          <td class="px-5 py-4"><span class="px-3 py-1 rounded-full bg-[#DDF2E4] text-[#164234] text-xs font-bold">${r.status}</span></td>
          <td class="px-5 py-4 text-sm text-gray-600">${r.update}</td>
          <td class="px-5 py-4 text-xs text-gray-500">${r.date}</td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="4" class="px-5 py-8 text-center text-sm text-gray-400">No attendance logs recorded yet. Enter an Event QR code above to check in.</td></tr>`;
}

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
          backgroundColor: ["#164234", "#2D6A4F", "#52B788", "#95D5B2"],
          borderRadius: 8
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 }
        }
      }
    }
  });
}

renderProfile();
renderMyAttendance();
renderActivityChart();