

function initNavToggle() {
  const toggle = document.querySelector(".nav-toggle")
  const links = document.querySelector(".navbar .links")
  if (!toggle || !links) return
  toggle.addEventListener("click", () => {
    links.classList.toggle("open")
  })
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "php",
  }).format(amount)
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("luxuryCurrentUser") || "null")
  } catch {
    return null
  }
}

function setCurrentUser(user) {
  localStorage.setItem("luxuryCurrentUser", JSON.stringify(user))
}

function clearCurrentUser() {
  localStorage.removeItem("luxuryCurrentUser")
}

function getCustomers() {
  try {
    return JSON.parse(localStorage.getItem("luxuryCustomers") || "[]")
  } catch {
    return []
  }
}

function findCustomerByEmail(email) {
  if (!email) return null
  const normalized = email.trim().toLowerCase()
  return getCustomers().find((c) => c.email === normalized) || null
}

function saveCustomer(customer) {
  if (!customer || !customer.email) return
  const existing = findCustomerByEmail(customer.email)
  const customers = getCustomers().filter((c) => c.email !== customer.email)
  const record = {
    ...existing,
    ...customer,
    email: customer.email.trim().toLowerCase(),
  }
  customers.push(record)
  localStorage.setItem("luxuryCustomers", JSON.stringify(customers))
}

function requireUserLogin() {
  const user = getCurrentUser()
  if (!user) {
    window.location.href = "login.html"
    return false
  }
  return true
}

function logoutCustomer() {
  clearCurrentUser()
  if (typeof setAdminSession === "function") setAdminSession(false)
  window.location.href = "index.html"
}

function applyPasswordToggle() {
  document.querySelectorAll('.password-toggle').forEach((button) => {
    const targetId = button.getAttribute('data-target')
    const input = document.getElementById(targetId)
    if (!input) return

    button.addEventListener('click', () => {
      const isPassword = input.type === 'password'
      input.type = isPassword ? 'text' : 'password'
      button.textContent = isPassword ? 'Hide' : 'Show'
    })
  })
}

function initUserNav() {
  const nav = document.querySelector('.navbar .links')
  if (!nav) return

  const links = Array.from(nav.querySelectorAll('a'))
  const user = getCurrentUser()
  const loginLink = links.find((link) => link.getAttribute('href') === 'login.html')
  const adminLink = links.find((link) => link.getAttribute('href') === 'admin.html')

  const isAdmin = typeof getAdminSession === 'function' && getAdminSession()

  // If logged in as admin via the main login page, ensure admin session is set
  if (!isAdmin && user && user.role === 'admin') {
    if (typeof setAdminSession === 'function') setAdminSession(true)
  }

  // Admin link only visible when admin is signed in
  if (adminLink) {
    adminLink.style.display = isAdmin ? '' : 'none'
  }

  const signupLink = links.find((link) => link.classList.contains('signup-link'))

  // Show signup only when no user is logged in
  if (signupLink) {
    signupLink.style.display = user ? 'none' : ''
  }

  // Hide login link for admin
  if (loginLink) {
    loginLink.style.display = isAdmin ? 'none' : ''
  }

  // Customer profile + logout
  if (user && !isAdmin) {
    if (loginLink) {
      loginLink.innerHTML = `<span class="profile-icon" aria-hidden="true">👤</span> Profile`
      loginLink.setAttribute('href', 'profile.html')
      loginLink.classList.add('profile-link')
    }

    let logoutLink = nav.querySelector('.nav-logout')
    if (!logoutLink) {
      logoutLink = document.createElement('a')
      logoutLink.classList.add('nav-logout')
      logoutLink.href = '#'
      logoutLink.textContent = 'Logout'
      logoutLink.style.marginLeft = '8px'
      nav.appendChild(logoutLink)
      logoutLink.addEventListener('click', (event) => {
        event.preventDefault()
        logoutCustomer()
      })
    }

    logoutLink.style.display = ''
  } else {
    if (loginLink) {
      loginLink.textContent = 'Login'
      loginLink.setAttribute('href', 'login.html')
      loginLink.classList.remove('profile-link')
    }

    const logoutLink = nav.querySelector('.nav-logout')
    if (logoutLink) {
      logoutLink.style.display = 'none'
    }
  }
}

function saveBooking(booking) {
  const list = JSON.parse(localStorage.getItem("luxuryBookings") || "[]")
  list.push(booking)
  localStorage.setItem("luxuryBookings", JSON.stringify(list))
}

function saveOrder(order) {
  const list = JSON.parse(localStorage.getItem("luxuryOrders") || "[]")
  list.push(order)
  localStorage.setItem("luxuryOrders", JSON.stringify(list))
}

function getCart() {
  try {
    const stored = localStorage.getItem("luxuryCart")
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveCart(cart) {
  localStorage.setItem("luxuryCart", JSON.stringify(cart))
}

function renderCart() {
  const cartContainer = document.querySelector("#cart")
  if (!cartContainer) return

  const cart = getCart()
  if (!cart.length) {
    cartContainer.innerHTML = "<p class='text-muted'>Your cart is empty. Add an item to get started.</p>"
    return
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const rows = cart
    .map(
      (item) =>
        `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
          <div>
            <strong>${item.name}</strong> <span class="text-muted">x${item.quantity}</span>
            <div class="text-muted" style="font-size:0.9rem;">${formatCurrency(item.price)} each</div>
          </div>
          <button class="button" data-remove="${item.name}" style="background:#ef4444;">Remove</button>
        </div>`
    )
    .join("")

  cartContainer.innerHTML = `
    ${rows}
    <div style="margin-top:16px; border-top:1px solid rgba(148,163,184,0.3); padding-top:14px; display:flex; justify-content:space-between; align-items:center;">
      <strong>Total:</strong>
      <strong>${formatCurrency(total)}</strong>
    </div>
  `

  cartContainer.querySelectorAll("button[data-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.getAttribute("data-remove")
      const updated = getCart().filter((item) => item.name !== name)
      saveCart(updated)
      renderCart()
    })
  })
}

function addToCart(name, price) {
  const cart = getCart()
  const existing = cart.find((item) => item.name === name)
  if (existing) {
    existing.quantity += 1
  } else {
    cart.push({ name, price, quantity: 1 })
  }
  saveCart(cart)
  renderCart()
}

function clearCart() {
  saveCart([])
  renderCart()
}

function initOrdering() {
  const buttons = document.querySelectorAll(".order-btn")
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const name = button.getAttribute("data-name")
      const price = Number(button.getAttribute("data-price"))
      addToCart(name, price)
    })
  })

  const checkoutButton = document.querySelector("#checkoutButton")
  const clearButton = document.querySelector("#clearCartButton")

  checkoutButton?.addEventListener("click", () => {
    const cart = getCart()
    if (!cart.length) {
      alert("Your cart is empty.")
      return
    }
    openReceipt(cart)
  })

  clearButton?.addEventListener("click", () => {
    if (confirm("Clear your cart?")) {
      clearCart()
    }
  })
}

function openReceipt(cart) {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const lines = cart
    .map(
      (item) => `${item.quantity}× ${item.name} — ${formatCurrency(item.price * item.quantity)}`
    )
    .join("\n")

  const receiptText = `Luxury Haven Hotel\nReceipt\n\n${lines}\n\nTotal: ${formatCurrency(total)}\n\nThank you for your order!`

  const modal = document.createElement("div")
  modal.style.position = "fixed"
  modal.style.inset = "0"
  modal.style.background = "rgba(0,0,0,0.55)"
  modal.style.display = "flex"
  modal.style.alignItems = "center"
  modal.style.justifyContent = "center"
  modal.style.padding = "20px"
  modal.style.zIndex = "9999"

  modal.innerHTML = `
    <div style="background:#fff; border-radius:18px; padding:24px; width:100%; max-width:520px; box-shadow:0 20px 40px rgba(0,0,0,0.18);">
      <h2 style="margin-top:0;">Receipt</h2>
      <pre style="white-space:pre-wrap; word-break:break-word; padding:12px; background:#f8fafc; border-radius:12px;">${receiptText}</pre>
      <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:16px;">
        <button id="downloadReceipt" class="button" style="background:#10b981;">Download</button>
        <button id="closeReceipt" class="button" style="background:#6b7280;">Close</button>
      </div>
    </div>
  `

  document.body.appendChild(modal)

  document.getElementById("closeReceipt")?.addEventListener("click", () => {
    modal.remove()
  })

  document.getElementById("downloadReceipt")?.addEventListener("click", () => {
    const blob = new Blob([receiptText], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `Receipt-${Date.now()}.txt`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  })
}

window.addEventListener("DOMContentLoaded", () => {
  initNavToggle()
  initUserNav()
  renderCart()
  initOrdering()
  initRoomSearch()
  initRoomImageViewer()
  initLoginPage()
  initBookingPage()
  initRestaurantPage()
  initAdminPage()
  initProfilePage()
  initReviewsPage()
  initSignupPage()
})

function initLoginPage() {
  const form = document.getElementById("customerLogin")
  if (!form) return

  // If already logged in, redirect to profile
  if (getCurrentUser()) {
    window.location.href = "profile.html"
    return
  }

  const message = document.getElementById("loginMessage")
  const emailInput = document.getElementById("customerEmail")
  const passwordInput = document.getElementById("customerPassword")

  const attemptAdminAutoLogin = () => {
    const email = emailInput?.value.trim().toLowerCase() || ""
    const password = passwordInput?.value || ""
    if (email === "admin@luxury.com" && password === "password123") {
      form.requestSubmit()
    }
  }

  emailInput?.addEventListener("input", attemptAdminAutoLogin)
  passwordInput?.addEventListener("input", attemptAdminAutoLogin)

  applyPasswordToggle() // apply to login password fields

  form.addEventListener("submit", (event) => {
    event.preventDefault()

    const name = document.getElementById("customerName")?.value.trim() || ""
    const email = document.getElementById("customerEmail")?.value.trim().toLowerCase() || ""
    const password = document.getElementById("customerPassword")?.value || ""

    const isAdmin = email.toLowerCase() === "admin@luxury.com" && password === "password123"

    // Allow admin to login without filling the name field
    if (!isAdmin && (!name || !email.includes("@") || password.length < 6)) {
      if (message) {
        message.style.display = "block"
      }
      return
    }

    if (isAdmin) {
      // Make admin navigation available and go to admin dashboard
      const user = { name: "Admin", email, loggedAt: new Date().toISOString(), role: "admin" }
      setCurrentUser(user)
      if (typeof setAdminSession === "function") setAdminSession(true)
      window.location.href = "admin.html"
      return
    }

    const existing = findCustomerByEmail(email)
    if (!existing) {
      if (message) {
        message.textContent = "No account found. Please sign up first."
        message.style.display = "block"
      }
      return
    }

    if (!existing.password || existing.password !== password) {
      if (message) {
        message.textContent = "Incorrect email or password."
        message.style.display = "block"
      }
      return
    }

    const user = { ...existing, loggedAt: new Date().toISOString() }
    setCurrentUser(user)
    saveCustomer(user) // update last login

    window.location.href = "booking.html"
  })
}

function initSignupPage() {
  const form = document.getElementById("signupForm")
  if (!form) return

  applyPasswordToggle() // apply to signup password fields

  const message = document.getElementById("signupMessage")

  form.addEventListener("submit", (event) => {
    event.preventDefault()

    const name = document.getElementById("signupName")?.value.trim() || ""
    const email = document.getElementById("signupEmail")?.value.trim().toLowerCase() || ""
    const password = document.getElementById("signupPassword")?.value || ""
    const confirm = document.getElementById("signupConfirm")?.value || ""

    if (!name || !email.includes("@") || password.length < 6 || password !== confirm) {
      if (message) {
        message.textContent = "Please fill all fields correctly and ensure passwords match."
        message.style.display = "block"
      }
      return
    }

    const existing = JSON.parse(localStorage.getItem("luxuryCustomers") || "[]").find((c) => c.email === email)
    if (existing) {
      if (message) {
        message.textContent = "An account with that email already exists. Please log in."
        message.style.display = "block"
      }
      return
    }

    const user = { name, email, password, loggedAt: new Date().toISOString(), role: "customer" }
    setCurrentUser(user)
    saveCustomer(user)

    window.location.href = "booking.html"
  })
}

function initBookingPage() {
  const bookingForm = document.getElementById("bookingForm")
  if (!bookingForm) return

  if (!requireUserLogin()) return

  const user = getCurrentUser()
  const userDetails = document.getElementById("bookingUserDetails")
  if (userDetails && user) {
    userDetails.textContent = `Booking as: ${user.name} (${user.email})`
  }

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault()

    const roomType = document.getElementById("roomType")?.value || "Standard"
    const checkIn = document.getElementById("checkIn")?.value || ""
    const checkOut = document.getElementById("checkOut")?.value || ""
    const paymentMethod = document.getElementById("paymentMethod")?.value || "Hotel Payment"
    const paymentDetails = document.getElementById("paymentDetails")?.value || ""

    if (!checkIn || !checkOut) {
      alert("Please select check-in and check-out dates.")
      return
    }

    const booking = {
      id: `bk_${Date.now()}`,
      createdAt: new Date().toISOString(),
      user,
      roomType,
      checkIn,
      checkOut,
      paymentMethod,
      paymentDetails,
    }

    saveBooking(booking)
    alert("Booking confirmed! Check Admin dashboard for records.")
    bookingForm.reset()
  })
}

function initRestaurantPage() {
  if (!document.querySelector(".order-btn")) return
  if (!requireUserLogin()) return

  const user = getCurrentUser()
  const userDetails = document.getElementById("orderUserDetails")
  if (userDetails && user) {
    userDetails.textContent = `Ordering as: ${user.name} (${user.email})`
  }

  const tabs = document.querySelectorAll(".category-tab")
  const menuItems = document.querySelectorAll(".menu-item")

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const category = tab.getAttribute("data-category")
      menuItems.forEach((item) => {
        const itemCat = item.getAttribute("data-category")
        item.style.display = category === "all" || itemCat === category ? "flex" : "none"
      })
      tabs.forEach((t) => t.classList.remove("active"))
      tab.classList.add("active")
    })
  })

  const defaultTab = document.querySelector(".category-tab[data-category='all']")
  defaultTab?.classList.add("active")

  const originalOpenReceipt = openReceipt
  openReceipt = (cart) => {
    if (user) {
      const order = {
        id: `or_${Date.now()}`,
        createdAt: new Date().toISOString(),
        user,
        cart,
        total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      }
      saveOrder(order)
    }
    originalOpenReceipt(cart)
    clearCart()
  }
}

function initAdminPage() {
  if (!document.body.classList.contains("admin-dashboard")) return
  requireAdminLogin()

  const customersTable = document.getElementById("adminCustomers")
  const bookingsTable = document.getElementById("adminBookings")
  const ordersTable = document.getElementById("adminOrders")

  const customers = JSON.parse(localStorage.getItem("luxuryCustomers") || "[]")
  const bookings = JSON.parse(localStorage.getItem("luxuryBookings") || "[]")
  const orders = JSON.parse(localStorage.getItem("luxuryOrders") || "[]")

  const getAvailableRooms = () => {
    return Number(localStorage.getItem("luxuryAvailableRooms") ?? 100)
  }

  const setAvailableRooms = (value) => {
    const clamped = Math.min(100, Math.max(0, value))
    localStorage.setItem("luxuryAvailableRooms", String(clamped))
    updateRoomDisplay(clamped)
  }

  const getAvailableTables = () => {
    return Number(localStorage.getItem("luxuryAvailableTables") ?? 50)
  }

  const setAvailableTables = (value) => {
    const clamped = Math.min(50, Math.max(0, value))
    localStorage.setItem("luxuryAvailableTables", String(clamped))
    updateTableDisplay(clamped)
  }

  const updateRoomDisplay = (value) => {
    const el = document.getElementById("availableRoomsValue")
    if (el) el.textContent = String(value)
  }

  const updateTableDisplay = (value) => {
    const el = document.getElementById("availableTablesValue")
    if (el) el.textContent = String(value)
  }

  // Initialize availability values
  updateRoomDisplay(getAvailableRooms())
  updateTableDisplay(getAvailableTables())

  const incRoomsBtn = document.getElementById("increaseRooms")
  const decRoomsBtn = document.getElementById("decreaseRooms")
  const incTablesBtn = document.getElementById("increaseTables")
  const decTablesBtn = document.getElementById("decreaseTables")

  incRoomsBtn?.addEventListener("click", () => setAvailableRooms(getAvailableRooms() + 1))
  decRoomsBtn?.addEventListener("click", () => setAvailableRooms(getAvailableRooms() - 1))
  incTablesBtn?.addEventListener("click", () => setAvailableTables(getAvailableTables() + 1))
  decTablesBtn?.addEventListener("click", () => setAvailableTables(getAvailableTables() - 1))

  if (customersTable) {
    if (!customers.length) {
      customersTable.innerHTML = `<tr><td colspan="3" class="text-muted">No customer records yet.</td></tr>`
    } else {
      customersTable.innerHTML = customers
        .map(
          (c) =>
            `<tr><td>${c.name}</td><td>${c.email}</td><td>${new Date(c.loggedAt).toLocaleString()}</td></tr>`
        )
        .join("")
    }
  }

  if (bookingsTable) {
    if (!bookings.length) {
      bookingsTable.innerHTML = `<tr><td colspan="6" class="text-muted">No bookings yet.</td></tr>`
    } else {
      bookingsTable.innerHTML = bookings
        .map(
          (b) =>
            `<tr><td>${new Date(b.createdAt).toLocaleString()}</td><td>${b.user.name}</td><td>${b.user.email}</td><td>${b.roomType}</td><td>${b.checkIn}</td><td>${b.checkOut}</td><td>${b.paymentMethod || "Hotel Payment"}</td></tr>`
        )
        .join("")
    }
  }

  if (ordersTable) {
    if (!orders.length) {
      ordersTable.innerHTML = `<tr><td colspan="5" class="text-muted">No orders yet.</td></tr>`
    } else {
      ordersTable.innerHTML = orders
        .map((o) => {
          const total = formatCurrency(
            o.cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
          )
          return `
            <tr>
              <td>${new Date(o.createdAt).toLocaleString()}</td>
              <td>${o.user.name}</td>
              <td>${o.user.email}</td>
              <td>${o.cart.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</td>
              <td>${total}</td>
            </tr>`
        })
        .join("")
    }
  }
}

function initRoomImageViewer() {
  const images = document.querySelectorAll("#roomGrid .card img")
  if (!images.length) return

  images.forEach((img) => {
    img.style.cursor = "zoom-in"
    img.addEventListener("click", () => {
      const modal = document.createElement("div")
      modal.style.position = "fixed"
      modal.style.inset = "0"
      modal.style.background = "rgba(0,0,0,0.72)"
      modal.style.display = "flex"
      modal.style.alignItems = "center"
      modal.style.justifyContent = "center"
      modal.style.zIndex = "9999"
      modal.style.padding = "20px"

      const imageContainer = document.createElement("div")
      imageContainer.style.maxWidth = "95%"
      imageContainer.style.maxHeight = "95%"
      imageContainer.style.position = "relative"

      const enlarged = document.createElement("img")
      enlarged.src = img.src
      enlarged.alt = img.alt
      enlarged.style.width = "100%"
      enlarged.style.height = "auto"
      enlarged.style.borderRadius = "16px"
      enlarged.style.boxShadow = "0 20px 60px rgba(0,0,0,0.35)"

      const close = document.createElement("button")
      close.textContent = "×"
      close.style.position = "absolute"
      close.style.top = "8px"
      close.style.right = "8px"
      close.style.width = "38px"
      close.style.height = "38px"
      close.style.border = "none"
      close.style.borderRadius = "50%"
      close.style.background = "rgba(255,255,255,0.9)"
      close.style.fontSize = "22px"
      close.style.cursor = "pointer"
      close.style.boxShadow = "0 10px 20px rgba(0,0,0,0.2)"

      close.addEventListener("click", () => modal.remove())
      modal.addEventListener("click", (event) => {
        if (event.target === modal) modal.remove()
      })

      imageContainer.appendChild(enlarged)
      imageContainer.appendChild(close)
      modal.appendChild(imageContainer)
      document.body.appendChild(modal)
    })
  })
}

function initProfilePage() {
  const profileRoot = document.getElementById("profilePage")
  if (!profileRoot) return

  const profileContent = document.getElementById("profileContent")
  const loginContainer = document.getElementById("profileLoginContainer")

  const showProfile = (user) => {
    if (!profileContent || !user) return
    profileContent.style.display = "block"
    if (loginContainer) loginContainer.style.display = "none"

    document.getElementById("profileName").textContent = user.name
    document.getElementById("profileEmail").textContent = user.email
    document.getElementById("profileLastLogin").textContent = new Date(user.loggedAt).toLocaleString()

    const bookings = JSON.parse(localStorage.getItem("luxuryBookings") || "[]").filter(
      (b) => b.user?.email === user.email
    )
    const orders = JSON.parse(localStorage.getItem("luxuryOrders") || "[]").filter(
      (o) => o.user?.email === user.email
    )

    const bookingsList = document.getElementById("profileBookings")
    const ordersList = document.getElementById("profileOrders")

    if (bookingsList) {
      if (!bookings.length) {
        bookingsList.innerHTML = `<p class="text-muted">No bookings found yet.</p>`
      } else {
        bookingsList.innerHTML = bookings
          .map(
            (b) =>
              `<div class="card" style="margin-top:14px;"><div class="card-body"><h4>${b.roomType}</h4><p>Check-in: ${b.checkIn} • Check-out: ${b.checkOut}</p><p class="text-muted">Booked: ${new Date(b.createdAt).toLocaleString()}</p><p class="text-muted">Payment: ${b.paymentMethod || "Hotel Payment"}${b.paymentDetails ? ` • ${b.paymentDetails}` : ""}</p></div></div>`
          )
          .join("")
      }
    }

    if (ordersList) {
      if (!orders.length) {
        ordersList.innerHTML = `<p class="text-muted">No orders found yet.</p>`
      } else {
        ordersList.innerHTML = orders
          .map((o) => {
            const total = formatCurrency(o.cart.reduce((sum, item) => sum + item.price * item.quantity, 0))
            return `
            <div class="card" style="margin-top:14px;">
              <div class="card-body">
                <h4>Order • ${new Date(o.createdAt).toLocaleString()}</h4>
                <p>${o.cart.map((i) => `${i.quantity}× ${i.name}`).join(", ")}</p>
                <p class="text-muted">Total: ${total}</p>
              </div>
            </div>`
          })
          .join("")
      }
    }

    const logoutBtn = document.getElementById("profileLogout")
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        logoutCustomer()
      })
    }
  }

  const showLogin = () => {
    if (profileContent) profileContent.style.display = "none"
    if (loginContainer) loginContainer.style.display = "block"
  }

  const setupLoginForm = () => {
    const form = document.getElementById("profileLoginForm")
    if (!form) return

    const message = document.getElementById("profileLoginMessage")
    const nameInput = document.getElementById("profileLoginName")
    const emailInput = document.getElementById("profileLoginEmail")
    const passwordInput = document.getElementById("profileLoginPassword")

    const attemptAdminAutoLogin = () => {
      const email = emailInput?.value.trim().toLowerCase() || ""
      const password = passwordInput?.value || ""
      if (email === "admin@luxury.com" && password === "password123") {
        form.requestSubmit()
      }
    }

    emailInput?.addEventListener("input", attemptAdminAutoLogin)
    passwordInput?.addEventListener("input", attemptAdminAutoLogin)

    applyPasswordToggle()

    form.addEventListener("submit", (event) => {
      event.preventDefault()

      const name = nameInput?.value.trim() || ""
      const email = emailInput?.value.trim().toLowerCase() || ""
      const password = passwordInput?.value || ""

      const isAdmin = email === "admin@luxury.com" && password === "password123"
      if (!isAdmin && (!email.includes("@") || password.length < 6)) {
        if (message) {
          message.style.display = "block"
        }
        return
      }

      if (isAdmin) {
        const user = { name: "Admin", email, loggedAt: new Date().toISOString(), role: "admin" }
        setCurrentUser(user)
        if (typeof setAdminSession === "function") setAdminSession(true)
        window.location.href = "admin.html"
        return
      }

      const existing = findCustomerByEmail(email)
      if (!existing) {
        if (message) {
          message.textContent = "No account found. Please sign up first."
          message.style.display = "block"
        }
        return
      }

      if (!existing.password || existing.password !== password) {
        if (message) {
          message.textContent = "Incorrect email or password."
          message.style.display = "block"
        }
        return
      }

      const user = { ...existing, loggedAt: new Date().toISOString() }
      setCurrentUser(user)
      saveCustomer(user)

      // Once the customer is signed in, send them to the home page
      window.location.href = "index.html"
    })
  }

  const user = getCurrentUser()
  if (!user) {
    showLogin()
    setupLoginForm()
    return
  }

  if (user.role === "admin") {
    if (typeof setAdminSession === "function") setAdminSession(true)
    window.location.href = "admin.html"
    return
  }

  showProfile(user)
}

function initReviewsPage() {
  const reviewRoot = document.getElementById("reviewList")
  const reviewForm = document.getElementById("reviewForm")
  if (!reviewRoot || !reviewForm) return

  function getReviews() {
    try {
      return JSON.parse(localStorage.getItem("luxuryReviews") || "[]")
    } catch {
      return []
    }
  }

  function saveReviews(reviews) {
    localStorage.setItem("luxuryReviews", JSON.stringify(reviews))
  }

  function renderReviews() {
    const reviews = getReviews()
    if (!reviews.length) {
      reviewRoot.innerHTML = `<p class="text-muted">No reviews yet. Be the first to share!</p>`
      return
    }

    reviewRoot.innerHTML = reviews
      .slice()
      .reverse()
      .map(
        (r) =>
          `<article class="card" style="margin-top:16px;"><div class="card-body"><h3>"${r.title || "Guest Review"}"</h3><p>${r.comment}</p><p class="text-muted" style="margin-top:12px;">— ${r.name} • ${r.rating}/5</p><p class="text-muted">${new Date(r.createdAt).toLocaleString()}</p></div></article>`
      )
      .join("")
  }

  reviewForm.addEventListener("submit", (event) => {
    event.preventDefault()
    const name = document.getElementById("reviewName")?.value.trim() || "Guest"
    const rating = Number(document.getElementById("reviewRating")?.value || 5)
    const comment = document.getElementById("reviewComment")?.value.trim() || ""

    if (!comment) return

    const reviews = getReviews()
    reviews.push({
      id: `rev_${Date.now()}`,
      createdAt: new Date().toISOString(),
      name,
      rating: Math.min(Math.max(rating, 1), 5),
      comment,
      title: comment.split(" ").slice(0, 5).join(" "),
    })
    saveReviews(reviews)
    reviewForm.reset()
    renderReviews()
  })

  renderReviews()
}

function initRoomSearch() {
  const searchInput = document.getElementById("roomSearch")
  const roomGrid = document.getElementById("roomGrid")
  if (!searchInput || !roomGrid) return

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase()
    const cards = roomGrid.querySelectorAll(".card")
    cards.forEach((card) => {
      const name = card.getAttribute("data-name") || ""
      const show = name.toLowerCase().includes(query)
      card.style.display = show ? "flex" : "none"
    })
  })
}
