document.getElementById("btnRegister").addEventListener("click", async () => {
  const customerName = document.getElementById("customerName").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const msgBox = document.getElementById("registerMsg");

  msgBox.textContent = "";

  if (!Validator.validateRegister(customerName, email, password)) {
    return;
  }

  try {
    const res = await fetch('http://localhost:8000/api/register', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: customerName,
        email,
        password
      }),
    });

    const data = await res.json();

    if (res.ok) {
      Toast.success("Registration successful! Redirecting to login...");
      setTimeout(() => (window.location.href = "login.html"), 1500);
    } else {
      Toast.error(`${data.detail || data.message || "Registration failed."}`);
    }
  } catch (err) {
    Toast.error("Network error. Please try again.");
  }
});
