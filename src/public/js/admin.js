const token = localStorage.getItem("token");

// Redirect to login if no token
if (!token) {
  window.location.href = "index.html";
}

// ================= FETCH PENDING RESTAURANTS =================
fetch("/api/restaurants/pending", {
  headers: {
    Authorization: "Bearer " + token,
  },
})
  .then((res) => res.json())
  .then((restaurants) => {
    const table = document.querySelector("#restaurantsTable tbody");
    table.innerHTML = "";

    restaurants.forEach((r) => {
      table.innerHTML += `
        <tr>
          <td>${r.name}</td>
          <td>${r.ownerName || "Unknown"}</td>
          <td>${r.location || "N/A"}</td>
          <td>
            <button onclick="validateRestaurant('${r._id}', true)">✅ Approve</button>
            <button onclick="validateRestaurant('${r._id}', false)">❌ Reject</button>
          </td>
        </tr>
      `;
    });
  })
  .catch((err) => console.error("Error loading restaurants:", err));

// ================= VALIDATE RESTAURANT =================
function validateRestaurant(id, approve) {
  fetch(`/api/restaurants/validate/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify({ action: approve ? "approve" : "reject" }),
  })
    .then((res) => res.json())
    .then(() => location.reload());
}

// ================= FETCH PENDING USERS =================
fetch("/api/users/pending", {
  headers: {
    Authorization: "Bearer " + token,
  },
})
  .then((res) => res.json())
  .then((users) => {
    const table = document.querySelector("#usersTable tbody");
    table.innerHTML = "";

    users.forEach((u) => {
      table.innerHTML += `
        <tr>
          <td>${u.name}</td>
          <td>${u.email}</td>
          <td>${u.role}</td>
          <td>
            ${u.certificateFile ? `<a href="/${u.certificateFile}" target="_blank">View</a>` : "No file"}
          </td>
          <td>
            <button onclick="validateUser('${u.id}', true)">✅ Approve</button>
            <button onclick="validateUser('${u.id}', false)">❌ Reject</button>
          </td>
        </tr>
      `;
    });
  })
  .catch((err) => console.error("Error loading users:", err));

// ================= VALIDATE USER =================
function validateUser(id, approve) {
  fetch(`/api/users/validate/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify({ approve }),
  })
    .then((res) => res.json())
    .then(() => location.reload());
}

// ================= LOGOUT =================
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("token");
  window.location.href = "index.html";
});
