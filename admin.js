function getAdminSession() {
  return localStorage.getItem("luxuryAdminLoggedIn") === "true"
}

function setAdminSession(value) {
  localStorage.setItem("luxuryAdminLoggedIn", value ? "true" : "false")
}

function requireAdminLogin() {
  if (!getAdminSession()) {
    window.location.href = "admin-login.html"
  }
}

function initAdminLogin() {
  if (getAdminSession()) {
    window.location.href = "admin.html"
    return
  }

  const form = document.getElementById("loginForm")
  const message = document.getElementById("loginMessage")

  if (!form || !message) return

  form.addEventListener("submit", (event) => {
    event.preventDefault()
    const username = document.getElementById("username")?.value || ""
    const password = document.getElementById("password")?.value || ""

    // Simple demo credentials. Change as needed.
    if (username === "admin" && password === "password123") {
      setAdminSession(true)
      window.location.href = "admin.html"
    } else {
      message.style.display = "block"
    }
  })
}

function initAdminDashboard() {
  const logoutBtn = document.getElementById("logoutButton")
  if (!logoutBtn) return
  logoutBtn.addEventListener("click", () => {
    setAdminSession(false)
    window.location.href = "admin-login.html"
  })
}

window.addEventListener("DOMContentLoaded", () => {
  if (document.body.classList.contains("admin-dashboard")) {
    requireAdminLogin()
    initAdminDashboard()
  }
  if (document.body.classList.contains("admin-login")) {
    initAdminLogin()
  }
})
