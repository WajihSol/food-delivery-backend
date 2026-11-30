const loginForm = document.getElementById("loginForm");
const errorP = document.getElementById("error");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (res.ok) {
      // Store token in localStorage
      localStorage.setItem("token", data.token);

      // Redirect based on role
      if (data.user.role === "admin") {
        window.location.href = "admin.html";
      } else  if(data.user.role === "customer") {
        window.location.href = "customer.html";
      }
    } else {
      errorP.textContent = data.message || "Login failed";
    }
  } catch (err) {
    console.error(err);
    errorP.textContent = "Server error. Try again.";
  }
});
