// app.js - Main Application logic for user app and admin panel

// ==========================================================================
// MOCK DATABASE LAYER (LocalStorage Helper)
// ==========================================================================
const INITIAL_OFFERS = [
  {
    id: "off-tide",
    title: "Tide",
    subtitle: "Video KYC Completion",
    coins: 150.00,
    rating: 5.0,
    category: "Demat Account",
    isTrending: false,
    logoColor: "#1e3a8a",
    logoText: "tide",
    description: "Complete your Video KYC on Tide Business Account to unlock rewards.",
    steps: [
      "Click on 'Start Campaign' below to visit Tide.",
      "Register using your mobile number and email.",
      "Complete your online Video KYC using PAN & Aadhaar.",
      "Once your account is successfully activated, take a screenshot of your dashboard.",
      "Submit the screenshot name or registered email in the proof section."
    ],
    active: true
  },
  {
    id: "off-coinswitch",
    title: "CoinSwitch",
    subtitle: "Trade",
    coins: 200.00,
    rating: 5.0,
    category: "Trending",
    isTrending: true,
    logoColor: "#059669",
    logoText: "coinswitch",
    description: "Create an account on CoinSwitch and complete a trade to earn points.",
    steps: [
      "Click 'Start Campaign' and download the CoinSwitch app.",
      "Sign up and complete your basic KYC verification.",
      "Link your bank account and deposit any amount.",
      "Execute your first trade (buy/sell any crypto).",
      "Submit your registered mobile number and transaction ID below."
    ],
    active: true
  },
  {
    id: "off-upstox",
    title: "Upstox",
    subtitle: "Account Opening",
    coins: 300.00,
    rating: 5.0,
    category: "Demat Account",
    isTrending: true,
    logoColor: "#4b0082",
    logoText: "upstox",
    description: "Open a free Demat and Trading account with Upstox today.",
    steps: [
      "Click 'Start Campaign' to open the Upstox registration page.",
      "Enter details and verify OTP.",
      "Submit Aadhaar, PAN card, and bank account for verification.",
      "Complete the E-sign process using Aadhaar OTP.",
      "Once the account is opened, submit your client ID (UCC) and full name."
    ],
    active: true
  }
];

const INITIAL_USERS = [
  {
    id: "user-1",
    name: "MOLUGURI AKSHAY",
    email: "moluguri.akshay@example.com",
    phone: "+91 98765 43210",
    upiId: "moluguri@ybl",
    bankName: "State Bank of India",
    bankAccount: "31245678901",
    bankIfsc: "SBIN0001234",
    balance: 6.00,
    totalEarned: 6.00,
    totalWithdrawn: 0.00,
    referCode: "AK9928",
    status: "Active", // "Active", "Banned"
    referrals: [
      { name: "Srinivas Reddy", status: "Completed", reward: 10.00, date: "12 Mar 2026" },
      { name: "Anil Kumar", status: "Pending", reward: 0.00, date: "15 Mar 2026" }
    ]
  }
];

const INITIAL_TRANSACTIONS = [
  {
    id: "tx-1",
    userId: "user-1",
    title: "Day 1 Check-In",
    amount: 1.00,
    type: "credit", // credit, debit
    status: "SUCCESS", // SUCCESS, PENDING, REJECTED
    date: "16 Mar, 11:05 AM",
    rawDate: new Date("2026-03-16T11:05:00")
  },
  {
    id: "tx-2",
    userId: "user-1",
    title: "Lucky Scratch Card",
    amount: 5.00,
    type: "credit",
    status: "SUCCESS",
    date: "15 Mar, 04:30 PM",
    rawDate: new Date("2026-03-15T16:30:00")
  }
];

const INITIAL_WITHDRAWALS = [];

class AKDB {
  static init() {
    if (!localStorage.getItem("ak_db_initialized")) {
      localStorage.setItem("ak_users", JSON.stringify(INITIAL_USERS));
      localStorage.setItem("ak_offers", JSON.stringify(INITIAL_OFFERS));
      localStorage.setItem("ak_transactions", JSON.stringify(INITIAL_TRANSACTIONS));
      localStorage.setItem("ak_withdrawals", JSON.stringify(INITIAL_WITHDRAWALS));
      localStorage.setItem("ak_current_user_id", "user-1");
      localStorage.setItem("ak_db_initialized", "true");
    }
  }

  // Users API
  static getUsers() {
    this.init();
    return JSON.parse(localStorage.getItem("ak_users")) || [];
  }

  static saveUsers(users) {
    localStorage.setItem("ak_users", JSON.stringify(users));
  }

  static getCurrentUser() {
    this.init();
    const users = this.getUsers();
    const currentId = localStorage.getItem("ak_current_user_id");
    return users.find(u => u.id === currentId) || users[0];
  }

  static updateCurrentUser(userData) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userData.id);
    if (index !== -1) {
      users[index] = { ...users[index], ...userData };
      this.saveUsers(users);
      // Dispatch storage event to trigger real-time updates in other views
      window.dispatchEvent(new Event("storage"));
      return true;
    }
    return false;
  }

  // Offers API
  static getOffers() {
    this.init();
    return JSON.parse(localStorage.getItem("ak_offers")) || [];
  }

  static saveOffers(offers) {
    localStorage.setItem("ak_offers", JSON.stringify(offers));
    window.dispatchEvent(new Event("storage"));
  }

  static addOffer(offer) {
    const offers = this.getOffers();
    offer.id = "off-" + Date.now();
    offers.push(offer);
    this.saveOffers(offers);
    return offer;
  }

  static updateOffer(updatedOffer) {
    const offers = this.getOffers();
    const index = offers.findIndex(o => o.id === updatedOffer.id);
    if (index !== -1) {
      offers[index] = updatedOffer;
      this.saveOffers(offers);
      return true;
    }
    return false;
  }

  // Transactions API
  static getTransactions() {
    this.init();
    const txs = JSON.parse(localStorage.getItem("ak_transactions")) || [];
    // Sort transactions by date descending
    return txs.sort((a, b) => new Date(b.rawDate) - new Date(a.rawDate));
  }

  static addTransaction(tx) {
    const txs = JSON.parse(localStorage.getItem("ak_transactions")) || [];
    tx.id = "tx-" + Date.now();
    tx.rawDate = new Date().toISOString();
    tx.date = this.formatDate(new Date());
    txs.push(tx);
    localStorage.setItem("ak_transactions", JSON.stringify(txs));
    window.dispatchEvent(new Event("storage"));
    return tx;
  }

  // Withdrawals API
  static getWithdrawals() {
    this.init();
    return JSON.parse(localStorage.getItem("ak_withdrawals")) || [];
  }

  static addWithdrawal(w) {
    const withdrawals = this.getWithdrawals();
    w.id = "wdr-" + Date.now();
    w.date = this.formatDate(new Date());
    w.status = "PENDING";
    withdrawals.push(w);
    localStorage.setItem("ak_withdrawals", JSON.stringify(withdrawals));
    
    // Add pending transaction
    this.addTransaction({
      userId: w.userId,
      title: `Withdrawal to ${w.method.toUpperCase()}`,
      amount: w.amount,
      type: "debit",
      status: "PENDING",
      withdrawalId: w.id
    });
    
    window.dispatchEvent(new Event("storage"));
    return w;
  }

  static updateWithdrawalStatus(withdrawalId, status, rejectReason = "") {
    const withdrawals = this.getWithdrawals();
    const wIndex = withdrawals.findIndex(w => w.id === withdrawalId);
    if (wIndex === -1) return false;
    
    const withdrawal = withdrawals[wIndex];
    withdrawal.status = status;
    if (rejectReason) withdrawal.rejectReason = rejectReason;
    
    // Update matching transaction status
    const txs = JSON.parse(localStorage.getItem("ak_transactions")) || [];
    const txIndex = txs.findIndex(t => t.withdrawalId === withdrawalId);
    if (txIndex !== -1) {
      txs[txIndex].status = status;
      localStorage.setItem("ak_transactions", JSON.stringify(txs));
    }

    // Update user balance if success or if rejected (refund)
    const users = this.getUsers();
    const uIndex = users.findIndex(u => u.id === withdrawal.userId);
    if (uIndex !== -1) {
      const user = users[uIndex];
      if (status === "SUCCESS") {
        user.totalWithdrawn += withdrawal.amount;
        // User balance was already deducted on request creation
      } else if (status === "REJECTED") {
        // Refund balance since it failed
        user.balance += withdrawal.amount;
      }
      users[uIndex] = user;
      this.saveUsers(users);
    }
    
    localStorage.setItem("ak_withdrawals", JSON.stringify(withdrawals));
    window.dispatchEvent(new Event("storage"));
    return true;
  }

  // Verification Tasks (Offer claim proofs) API
  static getOfferSubmissions() {
    this.init();
    return JSON.parse(localStorage.getItem("ak_offer_submissions")) || [];
  }

  static addOfferSubmission(submission) {
    this.init();
    const subs = JSON.parse(localStorage.getItem("ak_offer_submissions")) || [];
    submission.id = "sub-" + Date.now();
    submission.date = this.formatDate(new Date());
    submission.status = "PENDING";
    subs.push(submission);
    localStorage.setItem("ak_offer_submissions", JSON.stringify(subs));

    // Also add to transactions as PENDING
    this.addTransaction({
      userId: submission.userId,
      title: `${submission.offerTitle} Claim`,
      amount: submission.coins,
      type: "credit",
      status: "PENDING",
      submissionId: submission.id
    });

    window.dispatchEvent(new Event("storage"));
    return submission;
  }

  static updateOfferSubmissionStatus(submissionId, status, rejectReason = "") {
    this.init();
    const subs = JSON.parse(localStorage.getItem("ak_offer_submissions")) || [];
    const index = subs.findIndex(s => s.id === submissionId);
    if (index === -1) return false;

    const sub = subs[index];
    sub.status = status;
    if (rejectReason) sub.rejectReason = rejectReason;
    subs[index] = sub;
    localStorage.setItem("ak_offer_submissions", JSON.stringify(subs));

    // Update matching transaction status
    const txs = JSON.parse(localStorage.getItem("ak_transactions")) || [];
    const txIndex = txs.findIndex(t => t.submissionId === submissionId);
    if (txIndex !== -1) {
      txs[txIndex].status = status;
      localStorage.setItem("ak_transactions", JSON.stringify(txs));
    }

    // Update user balance if success
    if (status === "SUCCESS") {
      const users = this.getUsers();
      const uIndex = users.findIndex(u => u.id === sub.userId);
      if (uIndex !== -1) {
        users[uIndex].balance += sub.coins;
        users[uIndex].totalEarned += sub.coins;
        this.saveUsers(users);
      }
    }

    window.dispatchEvent(new Event("storage"));
    return true;
  }

  // Utilities
  static formatDate(date) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const day = date.getDate();
    const month = months[date.getMonth()];
    let hours = date.getHours();
    let minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? "0" + minutes : minutes;
    return `${day} ${month}, ${hours}:${minutes} ${ampm}`;
  }
}

// ==========================================================================
// CORE APPLICATION CONTROLLER
// ==========================================================================

// Global variables for game states
let scratchCanvas, scratchCtx, isScratching = false;
let wheelCanvas, wheelCtx;
let isSpinning = false;
let adTimerInterval, adTimeRemaining = 10, isAdPlaying = false;
let currentClaimOffer = null;

// Slices for the Spin Wheel
const WHEEL_SLICES = [
  { text: "0.50", value: 0.50, color: "#4B49E9" },
  { text: "2.00", value: 2.00, color: "#10B981" },
  { text: "TRY AGAIN", value: 0.00, color: "#64748B" },
  { text: "5.00", value: 5.00, color: "#F97316" },
  { text: "1.00", value: 1.00, color: "#4B49E9" },
  { text: "10.0", value: 10.00, color: "#EF4444" },
  { text: "0.10", value: 0.10, color: "#FACC15" },
  { text: "1.50", value: 1.50, color: "#10B981" }
];

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Database
  AKDB.init();

  // Initialize UI components
  initTime();
  initViewRouting();
  initSidebarDrawer();
  initLayoutToggles();
  initInteractiveGames();
  initOffersSection();
  initWalletSection();
  initReferSection();
  
  // Initialize Admin Panel
  initAdminPanel();

  // Sync everything initially
  syncAllData();

  // Listen to local changes across screens
  window.addEventListener("storage", () => {
    syncAllData();
  });
});

// 1. PHONE TIME SYNC
function initTime() {
  const updateTime = () => {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    hours = hours < 10 ? "0" + hours : hours;
    minutes = minutes < 10 ? "0" + minutes : minutes;
    document.getElementById("phone-time").innerText = `${hours}:${minutes}`;
  };
  updateTime();
  setInterval(updateTime, 60000);
}

// 2. USER ROUTING
function initViewRouting() {
  const tabs = {
    "tab-offers": "view-offers",
    "tab-rewards": "view-rewards",
    "tab-home": "view-home",
    "tab-wallet": "view-wallet",
    "tab-refer": "view-refer"
  };

  Object.keys(tabs).forEach(tabId => {
    const tabEl = document.getElementById(tabId);
    tabEl.addEventListener("click", () => {
      // Set active nav class
      document.querySelectorAll(".nav-tab").forEach(t => t.classList.remove("active"));
      tabEl.classList.add("active");

      // Switch view
      switchUserView(tabs[tabId]);
    });
  });

  // Link in home see all offers
  document.getElementById("home-view-all-offers").addEventListener("click", () => {
    triggerTab("tab-offers");
  });
  // Link in home wallet badge
  document.getElementById("home-go-wallet-btn").addEventListener("click", () => {
    triggerTab("tab-wallet");
  });
  // Link in drawer wallet
  document.getElementById("menu-link-wallet").addEventListener("click", () => {
    closeSidebarDrawer();
    triggerTab("tab-wallet");
  });
  // Link in drawer refer
  document.getElementById("menu-link-refer").addEventListener("click", () => {
    closeSidebarDrawer();
    triggerTab("tab-refer");
  });
  // Link in drawer rewards
  document.getElementById("menu-link-rewards").addEventListener("click", () => {
    closeSidebarDrawer();
    triggerTab("tab-rewards");
  });
  // Link in drawer transactions
  document.getElementById("menu-link-transactions").addEventListener("click", () => {
    closeSidebarDrawer();
    triggerTab("tab-wallet");
    openModal("modal-history-list");
  });
  // Link in drawer settings
  document.getElementById("menu-link-settings").addEventListener("click", () => {
    closeSidebarDrawer();
    openModal("modal-methods");
  });
}

function switchUserView(viewId) {
  document.querySelectorAll(".app-view").forEach(v => v.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");
  
  // Specific view init actions
  if (viewId === "view-offers") {
    renderOffersList("offers-view-list", "All");
  } else if (viewId === "view-wallet") {
    renderRecentActivity();
  }
}

function triggerTab(tabId) {
  const tabEl = document.getElementById(tabId);
  if (tabEl) {
    tabEl.click();
  }
}

// 3. SIDEBAR DRAWER CONTROLLER
function initSidebarDrawer() {
  const triggers = ["home-menu-trigger", "offers-menu-trigger", "rewards-menu-trigger", "wallet-menu-trigger", "refer-menu-trigger"];
  
  triggers.forEach(tId => {
    const trigger = document.getElementById(tId);
    if (trigger) {
      trigger.addEventListener("click", openSidebarDrawer);
    }
  });

  document.getElementById("user-sidebar-overlay").addEventListener("click", closeSidebarDrawer);
  document.getElementById("menu-view-profile").addEventListener("click", () => {
    closeSidebarDrawer();
    openModal("modal-methods");
  });
}

function openSidebarDrawer() {
  document.getElementById("user-sidebar-drawer").classList.add("open");
  document.getElementById("user-sidebar-overlay").classList.add("active");
}

function closeSidebarDrawer() {
  document.getElementById("user-sidebar-drawer").classList.remove("open");
  document.getElementById("user-sidebar-overlay").classList.remove("active");
}

// 4. LAYOUT CONTROLLERS (Split, User, Admin views)
function initLayoutToggles() {
  const container = document.getElementById("playground");
  const btns = {
    "btn-toggle-split": "",
    "btn-toggle-user": "full-user",
    "btn-toggle-admin": "full-admin"
  };

  Object.keys(btns).forEach(btnId => {
    const btn = document.getElementById(btnId);
    btn.addEventListener("click", () => {
      document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      // Reset state class
      container.className = "playground-container";
      if (btns[btnId]) {
        container.classList.add(btns[btnId]);
      }
    });
  });

  // Admin maximize toggle button
  document.getElementById("admin-maximize-toggle").addEventListener("click", () => {
    const isFullAdmin = container.classList.contains("full-admin");
    document.querySelectorAll(".view-btn").forEach(b => b.classList.remove("active"));
    
    if (isFullAdmin) {
      container.className = "playground-container"; // Back to split
      document.getElementById("btn-toggle-split").classList.add("active");
    } else {
      container.className = "playground-container full-admin";
      document.getElementById("btn-toggle-admin").classList.add("active");
    }
  });
}

// 5. INTERACTIVE GAMES & POPUPS
function initInteractiveGames() {
  // Modal handlers
  document.querySelectorAll("[data-close-modal]").forEach(btn => {
    btn.addEventListener("click", () => {
      closeModal(btn.getAttribute("data-close-modal"));
    });
  });

  // Home Quick Action triggers
  document.getElementById("act-daily").addEventListener("click", () => {
    openModal("modal-daily");
    renderDailyCheckinGrid();
  });
  document.getElementById("act-spin").addEventListener("click", () => {
    openModal("modal-spin");
    initSpinWheelCanvas();
  });
  document.getElementById("act-lucky").addEventListener("click", () => {
    openModal("modal-scratch");
    initScratchCardCanvas();
  });
  document.getElementById("act-watch").addEventListener("click", () => {
    openModal("modal-watch");
    resetVideoAdState();
  });

  // YouTube Banner trigger
  document.getElementById("youtube-banner-btn").addEventListener("click", () => {
    openModal("modal-youtube");
  });
  document.getElementById("home-alert-btn").addEventListener("click", () => {
    openModal("modal-youtube");
  });

  // YouTube task submit
  document.getElementById("btn-submit-yt").addEventListener("click", () => {
    const username = document.getElementById("yt-username").value.trim();
    if (!username) {
      alert("Please enter your YouTube username!");
      return;
    }

    const user = AKDB.getCurrentUser();
    
    // Add verification task
    AKDB.addOfferSubmission({
      userId: user.id,
      userName: user.name,
      offerId: "off-youtube",
      offerTitle: "YouTube Subscribe",
      coins: 5.00,
      proof: username,
      date: new Date().toISOString()
    });

    alert("Subscription proof submitted successfully! Admin will verify and credit coins soon.");
    document.getElementById("yt-username").value = "";
    closeModal("modal-youtube");
    syncAllData();
  });

  // Daily Claim button
  document.getElementById("btn-claim-daily").addEventListener("click", () => {
    const user = AKDB.getCurrentUser();
    const day = getTodayCheckinDay();
    const rewards = [1.00, 2.00, 3.00, 4.00, 5.00, 6.00, 10.00];
    const rewardAmt = rewards[day - 1];

    // Update streak tracking in localStorage
    let checkinState = JSON.parse(localStorage.getItem("ak_checkin_streak")) || { lastClaim: null, streak: 0 };
    const todayStr = new Date().toDateString();
    
    if (checkinState.lastClaim === todayStr) {
      alert("You have already claimed today's reward!");
      return;
    }

    // Update balance
    user.balance += rewardAmt;
    user.totalEarned += rewardAmt;
    AKDB.updateCurrentUser(user);

    // Save checkin
    checkinState.lastClaim = todayStr;
    checkinState.streak = (checkinState.streak % 7) + 1;
    localStorage.setItem("ak_checkin_streak", JSON.stringify(checkinState));

    // Log transaction
    AKDB.addTransaction({
      userId: user.id,
      title: `Day ${day} Check-In`,
      amount: rewardAmt,
      type: "credit",
      status: "SUCCESS"
    });

    createConfetti();
    alert(`Success! Credited +${rewardAmt.toFixed(2)} AK coins to your wallet!`);
    closeModal("modal-daily");
    syncAllData();
  });

  // Spin Wheel button
  document.getElementById("btn-spin-wheel").addEventListener("click", () => {
    if (isSpinning) return;
    isSpinning = true;
    
    const randomSliceIdx = Math.floor(Math.random() * WHEEL_SLICES.length);
    const selectedSlice = WHEEL_SLICES[randomSliceIdx];
    
    // Rotation logic
    const degreesPerSlice = 360 / WHEEL_SLICES.length;
    const sliceAngle = randomSliceIdx * degreesPerSlice;
    const targetRotation = 360 * 5 - sliceAngle - (degreesPerSlice / 2);
    
    const wheelCanvasEl = document.getElementById("spin-wheel-canvas");
    wheelCanvasEl.style.transform = `rotate(${targetRotation}deg)`;

    document.getElementById("spin-result-text").innerText = "Spinning...";

    setTimeout(() => {
      isSpinning = false;
      const value = selectedSlice.value;
      const text = selectedSlice.text;
      
      if (value > 0) {
        const user = AKDB.getCurrentUser();
        user.balance += value;
        user.totalEarned += value;
        AKDB.updateCurrentUser(user);

        AKDB.addTransaction({
          userId: user.id,
          title: `Spin Wheel Reward`,
          amount: value,
          type: "credit",
          status: "SUCCESS"
        });

        createConfetti();
        document.getElementById("spin-result-text").innerHTML = `<span style="color:var(--accent-green);">Congratulations! You won +${value.toFixed(2)} AK Coins!</span>`;
      } else {
        document.getElementById("spin-result-text").innerHTML = `<span style="color:var(--text-secondary);">${text}! Better luck next time!</span>`;
      }
      
      syncAllData();
      
      setTimeout(() => {
        if (!isSpinning) {
          wheelCanvasEl.style.transition = 'none';
          wheelCanvasEl.style.transform = `rotate(${-sliceAngle - (degreesPerSlice / 2)}deg)`;
          setTimeout(() => {
            wheelCanvasEl.style.transition = 'transform 4s cubic-bezier(0.1, 0.8, 0.1, 1)';
          }, 50);
        }
      }, 3000);

    }, 4100);
  });

  // Watch Video Ad actions
  document.getElementById("btn-play-video").addEventListener("click", () => {
    if (isAdPlaying) return;
    isAdPlaying = true;
    adTimeRemaining = 10;
    
    document.getElementById("btn-play-video").style.display = "none";
    document.getElementById("video-playing-overlay").style.display = "block";
    document.getElementById("video-timer-display").innerText = `${adTimeRemaining}s`;

    adTimerInterval = setInterval(() => {
      adTimeRemaining--;
      document.getElementById("video-timer-display").innerText = `${adTimeRemaining}s`;
      
      if (adTimeRemaining <= 0) {
        clearInterval(adTimerInterval);
        isAdPlaying = false;
        
        // Award Coins
        const user = AKDB.getCurrentUser();
        user.balance += 1.00;
        user.totalEarned += 1.00;
        AKDB.updateCurrentUser(user);

        AKDB.addTransaction({
          userId: user.id,
          title: "Watch & Earn Ad Reward",
          amount: 1.00,
          type: "credit",
          status: "SUCCESS"
        });

        alert("Ad Completed! You earned +1.00 AK coins.");
        createConfetti();
        closeModal("modal-watch");
        syncAllData();
      }
    }, 1000);
  });
}

function openModal(modalId) {
  document.getElementById(modalId).classList.add("active");
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove("active");
  if (modalId === "modal-watch") {
    clearInterval(adTimerInterval);
    isAdPlaying = false;
  }
}

function getTodayCheckinDay() {
  const checkinState = JSON.parse(localStorage.getItem("ak_checkin_streak")) || { lastClaim: null, streak: 0 };
  const todayStr = new Date().toDateString();
  
  if (checkinState.lastClaim === todayStr) {
    return checkinState.streak;
  }
  return (checkinState.streak % 7) + 1;
}

// Render Daily check in calendar days
function renderDailyCheckinGrid() {
  const grid = document.getElementById("checkin-days-grid");
  grid.innerHTML = "";
  const rewards = [1.00, 2.00, 3.00, 4.00, 5.00, 6.00, 10.00];
  const activeDay = getTodayCheckinDay();
  const checkinState = JSON.parse(localStorage.getItem("ak_checkin_streak")) || { lastClaim: null, streak: 0 };
  const todayClaimed = checkinState.lastClaim === new Date().toDateString();

  for (let i = 1; i <= 7; i++) {
    const isClaimed = i < activeDay || (i === activeDay && todayClaimed);
    const isActive = i === activeDay && !todayClaimed;
    
    const dayBox = document.createElement("div");
    dayBox.className = `checkin-day-box ${isClaimed ? 'claimed' : ''} ${isActive ? 'active-claim' : ''}`;
    
    dayBox.innerHTML = `
      <div class="checkin-day-num">Day ${i}</div>
      <div class="checkin-day-coins">
        <svg width="10" height="10" fill="currentColor" viewBox="0 0 20 20"><path d="M8.433 7.418c.554-.589 1.448-.589 2.002 0l.207.22 1.213-.933-.207-.22a3.542 3.542 0 00-4.99-.077 3.53 3.53 0 00-.087 4.985l.235.25 1.205-.944-.236-.25a1.53 1.53 0 01.057-2.162z"/><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-5H9v2h2v-2zm-2-2h2v-2H9v2z" clip-rule="evenodd"/></svg>
        +${rewards[i-1].toFixed(0)}
      </div>
    `;
    grid.appendChild(dayBox);
  }

  const btn = document.getElementById("btn-claim-daily");
  if (todayClaimed) {
    btn.disabled = true;
    btn.innerText = "Already Claimed Today";
    btn.style.opacity = 0.5;
  } else {
    btn.disabled = false;
    btn.innerText = "Claim Today's Reward";
    btn.style.opacity = 1;
  }
}

// Confetti particle generator
function createConfetti() {
  const container = document.getElementById("phone-viewport");
  const colors = ["#4B49E9", "#10B981", "#F97316", "#FACC15", "#EF4444", "#8B5CF6"];
  
  for (let i = 0; i < 40; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = `${Math.random() * 1.5}s`;
    piece.style.width = `${Math.random() * 8 + 5}px`;
    piece.style.height = piece.style.width;
    container.appendChild(piece);
    
    setTimeout(() => {
      piece.remove();
    }, 4000);
  }
}

// 5.1 SPIN WHEEL CANVAS DRAW
function initSpinWheelCanvas() {
  wheelCanvas = document.getElementById("spin-wheel-canvas");
  wheelCtx = wheelCanvas.getContext("2d");
  
  const width = wheelCanvas.width;
  const height = wheelCanvas.height;
  const cx = width / 2;
  const cy = height / 2;
  const radius = width / 2;
  
  wheelCtx.clearRect(0,0,width,height);
  
  const arcSize = (2 * Math.PI) / WHEEL_SLICES.length;
  
  WHEEL_SLICES.forEach((slice, idx) => {
    const angle = idx * arcSize;
    
    wheelCtx.beginPath();
    wheelCtx.fillStyle = slice.color;
    wheelCtx.moveTo(cx, cy);
    wheelCtx.arc(cx, cy, radius, angle, angle + arcSize);
    wheelCtx.lineTo(cx, cy);
    wheelCtx.fill();
    
    wheelCtx.save();
    wheelCtx.translate(cx, cy);
    wheelCtx.rotate(angle + arcSize / 2);
    wheelCtx.textAlign = "right";
    wheelCtx.fillStyle = "#ffffff";
    wheelCtx.font = "bold 11px Outfit, sans-serif";
    wheelCtx.fillText(slice.text, radius - 15, 4);
    wheelCtx.restore();
  });

  wheelCtx.beginPath();
  wheelCtx.fillStyle = "#ffffff";
  wheelCtx.arc(cx, cy, 18, 0, 2 * Math.PI);
  wheelCtx.fill();
  
  wheelCtx.beginPath();
  wheelCtx.fillStyle = "#F97316";
  wheelCtx.arc(cx, cy, 10, 0, 2 * Math.PI);
  wheelCtx.fill();
}

// 5.2 SCRATCH CARD CANVAS DRAW
function initScratchCardCanvas() {
  scratchCanvas = document.getElementById("scratch-canvas");
  scratchCtx = scratchCanvas.getContext("2d");
  
  const width = scratchCanvas.width;
  const height = scratchCanvas.height;
  
  scratchCtx.fillStyle = "#cbd5e1";
  scratchCtx.fillRect(0, 0, width, height);
  
  scratchCtx.font = "600 13px Outfit, sans-serif";
  scratchCtx.fillStyle = "#475569";
  scratchCtx.textAlign = "center";
  scratchCtx.fillText("SCRATCH CARD", width / 2, height / 2 - 10);
  scratchCtx.font = "500 10px Outfit, sans-serif";
  scratchCtx.fillText("Swipe to scratch and win", width / 2, height / 2 + 10);

  const randVal = Math.floor(Math.random() * 5) + 1;
  document.getElementById("scratch-win-value").innerText = `+${randVal.toFixed(2)} AK`;

  scratchCanvas.addEventListener("mousedown", scratchStart);
  scratchCanvas.addEventListener("mousemove", scratching);
  window.addEventListener("mouseup", scratchEnd);
  
  scratchCanvas.addEventListener("touchstart", scratchStart, { passive: true });
  scratchCanvas.addEventListener("touchmove", scratching, { passive: true });
  window.addEventListener("touchend", scratchEnd);
}

function scratchStart(e) {
  isScratching = true;
  scratch(e);
}

function scratching(e) {
  if (!isScratching) return;
  scratch(e);
}

function scratchEnd() {
  if (!isScratching) return;
  isScratching = false;
  
  const imgData = scratchCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height);
  const pixels = imgData.data;
  let transparentCount = 0;
  
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] === 0) {
      transparentCount++;
    }
  }
  
  const percentScratched = (transparentCount / (pixels.length / 4)) * 100;
  
  if (percentScratched > 50) {
    scratchCtx.clearRect(0, 0, scratchCanvas.width, scratchCanvas.height);
    
    const rewardValStr = document.getElementById("scratch-win-value").innerText;
    const value = parseFloat(rewardValStr);
    
    const user = AKDB.getCurrentUser();
    user.balance += value;
    user.totalEarned += value;
    AKDB.updateCurrentUser(user);

    AKDB.addTransaction({
      userId: user.id,
      title: "Scratch Lucky Draw",
      amount: value,
      type: "credit",
      status: "SUCCESS"
    });

    createConfetti();
    alert(`Woohoo! You scratched and won +${value.toFixed(2)} AK Coins!`);
    closeModal("modal-scratch");
    syncAllData();
  }
}

function scratch(e) {
  const rect = scratchCanvas.getBoundingClientRect();
  let clientX, clientY;
  
  if (e.touches && e.touches.length > 0) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  } else {
    clientX = e.clientX;
    clientY = e.clientY;
  }
  
  const x = clientX - rect.left;
  const y = clientY - rect.top;
  
  scratchCtx.globalCompositeOperation = 'destination-out';
  scratchCtx.beginPath();
  scratchCtx.arc(x, y, 16, 0, Math.PI * 2);
  scratchCtx.fill();
}

function resetVideoAdState() {
  document.getElementById("btn-play-video").style.display = "flex";
  document.getElementById("video-playing-overlay").style.display = "none";
  document.getElementById("video-timer-display").innerText = "10s";
}

// 6. OFFERS & CAMPAIGNS CONTROLLER
function initOffersSection() {
  document.getElementById("home-offers-tabs").addEventListener("click", (e) => {
    if (e.target.classList.contains("category-tab")) {
      document.querySelectorAll("#home-offers-tabs .category-tab").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      
      const cat = e.target.getAttribute("data-category");
      renderOffersList("home-offers-list", cat);
    }
  });

  document.getElementById("all-offers-tabs").addEventListener("click", (e) => {
    if (e.target.classList.contains("category-tab")) {
      document.querySelectorAll("#all-offers-tabs .category-tab").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      
      const cat = e.target.getAttribute("data-category");
      renderOffersList("offers-view-list", cat);
    }
  });

  document.getElementById("offers-search-bar").addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase();
    const offers = AKDB.getOffers().filter(o => o.active);
    const filtered = offers.filter(o => o.title.toLowerCase().includes(query) || o.subtitle.toLowerCase().includes(query));
    populateOffersDOM("offers-view-list", filtered);
  });

  document.getElementById("btn-submit-campaign-proof").addEventListener("click", () => {
    const proofText = document.getElementById("campaign-proof-text").value.trim();
    if (!proofText) {
      alert("Please enter verification details / registration proof!");
      return;
    }

    const user = AKDB.getCurrentUser();
    
    AKDB.addOfferSubmission({
      userId: user.id,
      userName: user.name,
      offerId: currentClaimOffer.id,
      offerTitle: currentClaimOffer.title,
      coins: currentClaimOffer.coins,
      proof: proofText,
      date: new Date().toISOString()
    });

    alert("Task verification proof submitted successfully! Verification takes 12-24 hours.");
    document.getElementById("campaign-proof-text").value = "";
    closeModal("modal-claim-campaign");
    syncAllData();
  });
}

function renderOffersList(containerId, category) {
  const offers = AKDB.getOffers().filter(o => o.active);
  let filtered = offers;
  
  if (category === "Trending") {
    filtered = offers.filter(o => o.isTrending);
  } else if (category === "Demat Account") {
    filtered = offers.filter(o => o.category === "Demat Account");
  }

  populateOffersDOM(containerId, filtered);
}

function populateOffersDOM(containerId, offers) {
  const list = document.getElementById(containerId);
  list.innerHTML = "";

  if (offers.length === 0) {
    list.innerHTML = `<div style="text-align:center; font-size:13px; color:var(--text-secondary); padding:20px 0;">No active offers found</div>`;
    return;
  }

  offers.forEach(o => {
    const card = document.createElement("div");
    card.className = "offer-card";
    
    card.innerHTML = `
      <div class="offer-logo-container" style="background-color: ${o.logoColor || '#4B49E9'};">
        ${o.logoText || o.title.substring(0,3)}
      </div>
      <div class="offer-details">
        <div class="offer-title">${o.title}</div>
        <div class="offer-subtitle">${o.subtitle}</div>
        <div class="offer-rating-row">
          <svg class="star-icon" width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
          <span>${o.rating ? o.rating.toFixed(1) : "5.0"}</span>
        </div>
        <div class="offer-actions-row">
          <div class="offer-reward-badge">
            <div class="coin-icon" style="width:12px; height:12px; font-size:5px;">AK</div>
            <span>${o.coins.toFixed(2)}</span>
          </div>
          <button class="offer-claim-btn" data-claim-id="${o.id}">Claim &rarr;</button>
        </div>
      </div>
    `;
    list.appendChild(card);
  });

  list.querySelectorAll("[data-claim-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const oId = btn.getAttribute("data-claim-id");
      const offer = AKDB.getOffers().find(o => o.id === oId);
      triggerClaimCampaignModal(offer);
    });
  });
}

function triggerClaimCampaignModal(offer) {
  currentClaimOffer = offer;
  document.getElementById("claim-campaign-title").innerText = `${offer.title} Claim`;
  
  const stepsList = document.getElementById("campaign-steps-list");
  stepsList.innerHTML = "";
  
  const steps = offer.steps || [
    "Open the campaign application links", 
    "Verify profile and complete registration details", 
    "Upload validation screenshot"
  ];
  
  steps.forEach((step, idx) => {
    const stepRow = document.createElement("div");
    stepRow.style = "display:flex; gap:10px; font-size:12px; line-height:1.4;";
    stepRow.innerHTML = `
      <div style="width:20px; height:20px; border-radius:50%; background:var(--primary); color:white; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:10px; flex-shrink:0;">
        ${idx + 1}
      </div>
      <div style="color:var(--text-primary); font-weight:500;">${step}</div>
    `;
    stepsList.appendChild(stepRow);
  });

  openModal("modal-claim-campaign");
}

// 7. WALLET SECTION CONTROLLER
function initWalletSection() {
  document.getElementById("wallet-btn-withdraw").addEventListener("click", () => {
    const user = AKDB.getCurrentUser();
    document.getElementById("withdraw-upi-input").value = user.upiId || "";
    document.getElementById("withdraw-bank-account").value = user.bankAccount || "";
    document.getElementById("withdraw-bank-ifsc").value = user.bankIfsc || "";
    
    const method = document.getElementById("withdraw-method").value;
    toggleWithdrawMethodFields(method);

    openModal("modal-withdraw");
  });

  document.getElementById("withdraw-method").addEventListener("change", (e) => {
    toggleWithdrawMethodFields(e.target.value);
  });

  document.getElementById("wallet-btn-methods").addEventListener("click", () => {
    const user = AKDB.getCurrentUser();
    document.getElementById("settings-upi-id").value = user.upiId || "";
    document.getElementById("settings-bank-holder").value = user.name || "";
    document.getElementById("settings-bank-account").value = user.bankAccount || "";
    document.getElementById("settings-bank-ifsc").value = user.bankIfsc || "";
    
    openModal("modal-methods");
  });

  document.getElementById("wallet-btn-history").addEventListener("click", () => {
    openModal("modal-history-list");
    renderModalHistoryList();
  });
  
  document.getElementById("wallet-view-all-activity").addEventListener("click", () => {
    openModal("modal-history-list");
    renderModalHistoryList();
  });

  document.getElementById("btn-save-payment-settings").addEventListener("click", () => {
    const upi = document.getElementById("settings-upi-id").value.trim();
    const holder = document.getElementById("settings-bank-holder").value.trim();
    const account = document.getElementById("settings-bank-account").value.trim();
    const ifsc = document.getElementById("settings-bank-ifsc").value.trim();

    if (!upi && (!account || !ifsc)) {
      alert("Please enter either UPI ID or Bank account details!");
      return;
    }

    const user = AKDB.getCurrentUser();
    user.upiId = upi;
    user.bankAccount = account;
    user.bankIfsc = ifsc;
    user.name = holder;
    
    AKDB.updateCurrentUser(user);
    alert("Payment settings updated successfully!");
    closeModal("modal-methods");
    syncAllData();
  });

  document.getElementById("btn-submit-withdrawal").addEventListener("click", () => {
    const amount = parseFloat(document.getElementById("withdraw-coins-amount").value);
    const method = document.getElementById("withdraw-method").value;
    
    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid coin withdrawal amount!");
      return;
    }

    const user = AKDB.getCurrentUser();
    if (amount > user.balance) {
      alert("Insufficient wallet balance for withdrawal!");
      return;
    }

    if (method === "upi" && !user.upiId) {
      alert("Please save a UPI ID under Payment Settings first!");
      return;
    }
    if (method === "bank" && (!user.bankAccount || !user.bankIfsc)) {
      alert("Please save Bank details under Payment Settings first!");
      return;
    }

    user.balance -= amount;
    AKDB.updateCurrentUser(user);

    AKDB.addWithdrawal({
      userId: user.id,
      userName: user.name,
      amount: amount,
      method: method,
      details: method === "upi" ? user.upiId : `A/C: ${user.bankAccount} | IFSC: ${user.bankIfsc}`
    });

    alert("Withdrawal request submitted successfully! Settlement will process shortly.");
    document.getElementById("withdraw-coins-amount").value = "";
    closeModal("modal-withdraw");
    syncAllData();
  });
}

function toggleWithdrawMethodFields(method) {
  if (method === "upi") {
    document.getElementById("withdraw-upi-group").style.display = "flex";
    document.getElementById("withdraw-bank-group").style.display = "none";
  } else {
    document.getElementById("withdraw-upi-group").style.display = "none";
    document.getElementById("withdraw-bank-group").style.display = "flex";
  }
}

function renderRecentActivity() {
  const container = document.getElementById("activity-list-container");
  container.innerHTML = "";
  
  const txs = AKDB.getTransactions().filter(t => t.userId === AKDB.getCurrentUser().id);
  
  if (txs.length === 0) {
    container.innerHTML = `<div style="text-align:center; font-size:12px; color:var(--text-muted); padding:10px 0;">No transactions yet</div>`;
    return;
  }

  const limit = txs.slice(0, 4);

  limit.forEach(t => {
    const item = document.createElement("div");
    item.className = `activity-item ${t.type === 'debit' ? 'debit' : ''}`;
    
    const isCredit = t.type === 'credit';
    const statusClass = t.status.toLowerCase();
    
    item.innerHTML = `
      <div class="activity-item-left">
        <div class="activity-icon-check">
          ${isCredit ? 
            `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>` : 
            `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4"/></svg>`
          }
        </div>
        <div class="activity-item-info">
          <div class="activity-item-title">${t.title}</div>
          <div class="activity-item-time">${t.date}</div>
        </div>
      </div>
      <div class="activity-item-right">
        <div class="activity-item-amount ${t.type}">
          ${isCredit ? '+' : '-'}${t.amount.toFixed(2)}
        </div>
        <span class="activity-status-tag ${statusClass}">${t.status}</span>
      </div>
    `;
    container.appendChild(item);
  });
}

// 8. REFER AND EARN SECTION
function initReferSection() {
  document.getElementById("btn-share-code").addEventListener("click", () => {
    const code = document.getElementById("referral-code-display").innerText;
    navigator.clipboard.writeText(code).then(() => {
      alert("Referral code copied to clipboard!");
    }).catch(err => {
      alert(`Share Code: ${code}`);
    });
  });
}

function renderReferralsList() {
  const container = document.getElementById("referrals-container");
  container.innerHTML = "";
  const user = AKDB.getCurrentUser();
  
  if (!user.referrals || user.referrals.length === 0) {
    container.innerHTML = `<div style="font-size:11px; text-align:center; color:var(--text-muted);">No friends referred yet</div>`;
    return;
  }

  user.referrals.forEach(ref => {
    const row = document.createElement("div");
    row.className = "referral-user-row";
    row.innerHTML = `
      <span class="referral-user-name">${ref.name}</span>
      <span class="referral-user-status ${ref.status.toLowerCase()}">${ref.status}</span>
    `;
    container.appendChild(row);
  });
}

// 9. HISTORY LIST MODAL FOR USER
function renderModalHistoryList() {
  let historyModal = document.getElementById("modal-history-list");
  if (!historyModal) {
    historyModal = document.createElement("div");
    historyModal.id = "modal-history-list";
    historyModal.className = "ak-modal-backdrop";
    historyModal.innerHTML = `
      <div class="ak-modal">
        <div class="modal-header">
          <span>Transactions History</span>
          <button class="modal-close-btn" data-close-modal="modal-history-list">&times;</button>
        </div>
        <div class="modal-body" style="max-height: 400px; overflow-y: auto; width: 100%;">
          <div class="activity-list" id="modal-history-list-container" style="width: 100%;">
            <!-- List items -->
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(historyModal);
    
    historyModal.querySelector("[data-close-modal]").addEventListener("click", () => {
      closeModal("modal-history-list");
    });
  }

  const container = document.getElementById("modal-history-list-container");
  container.innerHTML = "";
  const txs = AKDB.getTransactions().filter(t => t.userId === AKDB.getCurrentUser().id);
  
  if (txs.length === 0) {
    container.innerHTML = `<div style="text-align:center; font-size:12px; color:var(--text-muted); padding:20px 0;">No transactions yet</div>`;
    return;
  }

  txs.forEach(t => {
    const item = document.createElement("div");
    item.className = `activity-item ${t.type === 'debit' ? 'debit' : ''}`;
    item.style = "margin-bottom: 8px; width: 100%; box-sizing: border-box;";
    const isCredit = t.type === 'credit';
    const statusClass = t.status.toLowerCase();
    
    item.innerHTML = `
      <div class="activity-item-left">
        <div class="activity-icon-check">
          ${isCredit ? 
            `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>` : 
            `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4"/></svg>`
          }
        </div>
        <div class="activity-item-info">
          <div class="activity-item-title">${t.title}</div>
          <div class="activity-item-time">${t.date}</div>
          ${t.rejectReason ? `<div style="font-size:9px; color:var(--danger); font-weight:600; margin-top:2px;">Reason: ${t.rejectReason}</div>` : ""}
        </div>
      </div>
      <div class="activity-item-right">
        <div class="activity-item-amount ${t.type}">
          ${isCredit ? '+' : '-'}${t.amount.toFixed(2)}
        </div>
        <span class="activity-status-tag ${statusClass}">${t.status}</span>
      </div>
    `;
    container.appendChild(item);
  });
}

// 10. REAL-TIME DATA SYNCHRONIZATION
function syncAllData() {
  const user = AKDB.getCurrentUser();
  
  document.getElementById("welcome-user-name").innerText = user.name.split(" ")[0] + "!";
  document.getElementById("home-wallet-balance").innerText = user.balance.toFixed(2);
  document.getElementById("wallet-balance-amount").innerText = user.balance.toFixed(2);

  document.getElementById("menu-user-name").innerText = user.name;
  document.getElementById("menu-total-earned").innerText = user.totalEarned.toFixed(2);
  document.getElementById("menu-total-withdrawn").innerText = user.totalWithdrawn.toFixed(2);
  document.getElementById("menu-avatar").innerText = user.name.charAt(0);

  const txs = AKDB.getTransactions().filter(t => t.userId === user.id && t.type === 'credit');
  const completedOffersCount = txs.filter(t => t.title.includes("Claim") && t.status === "SUCCESS").length;
  document.getElementById("challenge-offers-count").innerText = completedOffersCount;
  
  renderOffersList("home-offers-list", "All");
  renderRecentActivity();
  renderReferralsList();

  syncAdminData();
}


// ==========================================================================
// ADMIN DASHBOARD LAYER LOGIC
// ==========================================================================
function initAdminPanel() {
  document.querySelectorAll(".admin-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      const viewId = `admin-view-${tab.getAttribute("data-admin-tab")}`;
      document.querySelectorAll(".admin-view").forEach(v => v.classList.remove("active"));
      document.getElementById(viewId).classList.add("active");
      
      syncAdminData();
    });
  });

  document.getElementById("admin-user-search").addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase();
    const users = AKDB.getUsers();
    const filtered = users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.includes(q));
    populateAdminUsersTable(filtered);
  });

  document.getElementById("btn-admin-submit-offer-edit").addEventListener("click", () => {
    const oId = document.getElementById("admin-offer-id").value;
    const title = document.getElementById("admin-offer-title").value.trim();
    const subtitle = document.getElementById("admin-offer-subtitle").value.trim();
    const coins = parseFloat(document.getElementById("admin-offer-coins").value);
    const category = document.getElementById("admin-offer-category").value;
    const rating = parseFloat(document.getElementById("admin-offer-rating").value);
    const desc = document.getElementById("admin-offer-desc").value.trim();
    const stepsStr = document.getElementById("admin-offer-steps").value.trim();

    if (!title || !subtitle || isNaN(coins)) {
      alert("Please fill in Title, Subtitle, and Coins details!");
      return;
    }

    const steps = stepsStr.split("\n").filter(s => s.trim() !== "");

    const offerData = {
      title,
      subtitle,
      coins,
      category,
      rating: isNaN(rating) ? 5.0 : rating,
      description: desc,
      steps: steps.length > 0 ? steps : undefined,
      active: true,
      logoColor: "#4B49E9",
      logoText: title.substring(0, 3)
    };

    if (oId) {
      const orig = AKDB.getOffers().find(o => o.id === oId);
      AKDB.updateOffer({ ...orig, ...offerData });
      alert("Campaign updated successfully!");
    } else {
      AKDB.addOffer(offerData);
      alert("New Campaign added successfully!");
    }

    closeModal("modal-admin-offer-edit");
    syncAllData();
  });

  document.getElementById("admin-btn-add-offer").addEventListener("click", () => {
    document.getElementById("admin-offer-id").value = "";
    document.getElementById("admin-offer-title").value = "";
    document.getElementById("admin-offer-subtitle").value = "";
    document.getElementById("admin-offer-coins").value = "";
    document.getElementById("admin-offer-desc").value = "";
    document.getElementById("admin-offer-steps").value = "";
    document.getElementById("admin-offer-modal-title").innerText = "Create Reward Campaign";
    
    openModal("modal-admin-offer-edit");
  });

  document.getElementById("btn-admin-submit-user-edit").addEventListener("click", () => {
    const uId = document.getElementById("admin-edit-user-id").value;
    const action = document.getElementById("admin-edit-action-type").value;
    const coins = parseFloat(document.getElementById("admin-edit-coins-val").value);

    if (isNaN(coins) || coins <= 0) {
      alert("Please enter a valid coins amount!");
      return;
    }

    const users = AKDB.getUsers();
    const user = users.find(u => u.id === uId);
    
    if (!user) return;

    if (action === "add") {
      user.balance += coins;
      user.totalEarned += coins;
      AKDB.addTransaction({
        userId: user.id,
        title: "Admin Reward Adjustment",
        amount: coins,
        type: "credit",
        status: "SUCCESS"
      });
    } else {
      if (coins > user.balance) {
        alert("Cannot deduct more than the user's current balance!");
        return;
      }
      user.balance -= coins;
      AKDB.addTransaction({
        userId: user.id,
        title: "Admin Debit Adjustment",
        amount: coins,
        type: "debit",
        status: "SUCCESS"
      });
    }

    AKDB.updateCurrentUser(user);
    alert("User wallet balance adjusted successfully!");
    closeModal("modal-admin-user-edit");
    document.getElementById("admin-edit-coins-val").value = "";
    syncAllData();
  });

  document.getElementById("btn-admin-submit-reject").addEventListener("click", () => {
    const id = document.getElementById("admin-reject-target-id").value;
    const type = document.getElementById("admin-reject-target-type").value;
    const reason = document.getElementById("admin-reject-reason-text").value.trim() || "Details did not match verification criteria";

    if (type === "withdrawal") {
      AKDB.updateWithdrawalStatus(id, "REJECTED", reason);
      alert("Withdrawal request rejected and refunded.");
    } else {
      AKDB.updateOfferSubmissionStatus(id, "REJECTED", reason);
      alert("Campaign claim submission rejected.");
    }

    closeModal("modal-admin-reject");
    document.getElementById("admin-reject-reason-text").value = "";
    syncAllData();
  });
}

function syncAdminData() {
  const users = AKDB.getUsers();
  const offers = AKDB.getOffers();
  const withdrawals = AKDB.getWithdrawals();
  const submissions = AKDB.getOfferSubmissions();
  
  document.getElementById("admin-stat-users").innerText = users.length;
  
  const totalEarned = users.reduce((sum, u) => sum + u.totalEarned, 0);
  document.getElementById("admin-stat-coins").innerText = totalEarned.toFixed(2);
  
  const pendingWdrs = withdrawals.filter(w => w.status === "PENDING").length;
  document.getElementById("admin-stat-withdrawals").innerText = pendingWdrs;
  
  const activeOffers = offers.filter(o => o.active).length;
  document.getElementById("admin-stat-offers").innerText = activeOffers;

  populateAdminOverviewActivity();
  populateAdminUsersTable(users);
  populateAdminOffersTable();
  populateAdminWithdrawalsTable();
  populateAdminSubmissionsTable();
}

function populateAdminOverviewActivity() {
  const tbody = document.getElementById("admin-overview-activity-tbody");
  tbody.innerHTML = "";
  const txs = AKDB.getTransactions();
  const users = AKDB.getUsers();

  const limit = txs.slice(0, 6);
  if (limit.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No activity recorded yet</td></tr>`;
    return;
  }

  limit.forEach(t => {
    const user = users.find(u => u.id === t.userId) || { name: "System User" };
    const tr = document.createElement("tr");
    
    tr.innerHTML = `
      <td>${user.name}</td>
      <td>${t.title}</td>
      <td style="font-weight: 700; color: ${t.type === 'credit' ? '#34d399' : '#f87171'}">
        ${t.type === 'credit' ? '+' : '-'}${t.amount.toFixed(2)}
      </td>
      <td>${t.date}</td>
      <td><span class="admin-badge ${t.status.toLowerCase()}">${t.status}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function populateAdminUsersTable(users) {
  const tbody = document.getElementById("admin-users-tbody");
  tbody.innerHTML = "";

  if (users.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No users found</td></tr>`;
    return;
  }

  users.forEach(u => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="user-profile-td">
          <div class="user-profile-avatar">${u.name.charAt(0)}</div>
          <div>
            <div style="font-weight:600; color:white;">${u.name}</div>
            <div style="font-size:10px; color:#94a3b8;">Ref: ${u.referCode}</div>
          </div>
        </div>
      </td>
      <td>
        <div>${u.email}</div>
        <div style="font-size:10px; color:#94a3b8;">${u.phone}</div>
      </td>
      <td style="font-weight:700;">${u.balance.toFixed(2)} AK</td>
      <td>${u.totalEarned.toFixed(2)} AK</td>
      <td><span class="admin-badge ${u.status === 'Active' ? 'success' : 'danger'}">${u.status}</span></td>
      <td>
        <div class="admin-row-actions">
          <button class="admin-btn btn-outline" data-edit-balance-id="${u.id}">Coins</button>
          <button class="admin-btn ${u.status === 'Active' ? 'btn-danger' : 'success'}" data-toggle-ban-id="${u.id}">
            ${u.status === "Active" ? "Ban" : "Unban"}
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-edit-balance-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const uId = btn.getAttribute("data-edit-balance-id");
      const user = AKDB.getUsers().find(u => u.id === uId);
      
      document.getElementById("admin-edit-user-id").value = user.id;
      document.getElementById("admin-edit-user-name").value = user.name;
      document.getElementById("admin-edit-user-balance").value = `${user.balance.toFixed(2)} AK`;
      
      openModal("modal-admin-user-edit");
    });
  });

  tbody.querySelectorAll("[data-toggle-ban-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const uId = btn.getAttribute("data-toggle-ban-id");
      const user = AKDB.getUsers().find(u => u.id === uId);
      
      user.status = user.status === "Active" ? "Banned" : "Active";
      AKDB.updateCurrentUser(user);
      alert(`User status changed to ${user.status}`);
      syncAllData();
    });
  });
}

function populateAdminOffersTable() {
  const tbody = document.getElementById("admin-offers-tbody");
  tbody.innerHTML = "";
  const offers = AKDB.getOffers();

  if (offers.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No offers created</td></tr>`;
    return;
  }

  offers.forEach(o => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td style="font-weight:700; color:white;">${o.title}</td>
      <td>${o.subtitle}</td>
      <td>${o.category}</td>
      <td style="font-weight:700; color:#34d399;">${o.coins.toFixed(2)} AK</td>
      <td>★ ${o.rating.toFixed(1)}</td>
      <td><span class="admin-badge ${o.active ? 'success' : 'danger'}">${o.active ? 'Active' : 'Disabled'}</span></td>
      <td>
        <div class="admin-row-actions">
          <button class="admin-btn btn-outline" data-admin-offer-edit-id="${o.id}">Edit</button>
          <button class="admin-btn ${o.active ? 'btn-danger' : 'success'}" data-admin-offer-toggle-id="${o.id}">
            ${o.active ? "Disable" : "Enable"}
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-admin-offer-edit-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const oId = btn.getAttribute("data-admin-offer-edit-id");
      const offer = AKDB.getOffers().find(o => o.id === oId);
      
      document.getElementById("admin-offer-id").value = offer.id;
      document.getElementById("admin-offer-title").value = offer.title;
      document.getElementById("admin-offer-subtitle").value = offer.subtitle;
      document.getElementById("admin-offer-coins").value = offer.coins;
      document.getElementById("admin-offer-category").value = offer.category;
      document.getElementById("admin-offer-rating").value = offer.rating;
      document.getElementById("admin-offer-desc").value = offer.description || "";
      document.getElementById("admin-offer-steps").value = (offer.steps || []).join("\n");
      
      document.getElementById("admin-offer-modal-title").innerText = `Edit ${offer.title} Campaign`;
      openModal("modal-admin-offer-edit");
    });
  });

  tbody.querySelectorAll("[data-admin-offer-toggle-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const oId = btn.getAttribute("data-admin-offer-toggle-id");
      const offer = AKDB.getOffers().find(o => o.id === oId);
      
      offer.active = !offer.active;
      AKDB.updateOffer(offer);
      syncAllData();
    });
  });
}

function populateAdminWithdrawalsTable() {
  const tbody = document.getElementById("admin-withdrawals-tbody");
  tbody.innerHTML = "";
  const wdrs = AKDB.getWithdrawals();

  if (wdrs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No withdrawal requests found</td></tr>`;
    return;
  }

  const sorted = wdrs.sort((a,b) => {
    if (a.status === "PENDING" && b.status !== "PENDING") return -1;
    if (a.status !== "PENDING" && b.status === "PENDING") return 1;
    return new Date(b.date) - new Date(a.date);
  });

  sorted.forEach(w => {
    const tr = document.createElement("tr");
    const isPending = w.status === "PENDING";
    
    tr.innerHTML = `
      <td>${w.userName}</td>
      <td style="text-transform:uppercase; font-weight:700;">${w.method}</td>
      <td style="font-family:monospace; font-size:11px;">${w.details}</td>
      <td style="font-weight:700; color:#fb923c;">${w.amount.toFixed(2)} AK</td>
      <td>${w.date}</td>
      <td>
        <span class="admin-badge ${w.status.toLowerCase()}">${w.status}</span>
        ${w.rejectReason ? `<div style="font-size:10px; color:#f87171; margin-top:2px;">Reason: ${w.rejectReason}</div>` : ""}
      </td>
      <td>
        ${isPending ? `
          <div class="admin-row-actions">
            <button class="admin-action-icon-btn approve" data-approve-wdr-id="${w.id}" title="Approve Request">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
            </button>
            <button class="admin-action-icon-btn reject" data-reject-wdr-id="${w.id}" title="Reject Request">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        ` : 'N/A'}
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-approve-wdr-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-approve-wdr-id");
      if (confirm("Are you sure you want to APPROVE this withdrawal? Details will be processed immediately.")) {
        AKDB.updateWithdrawalStatus(id, "SUCCESS");
        alert("Withdrawal request processed successfully!");
        syncAllData();
      }
    });
  });

  tbody.querySelectorAll("[data-reject-wdr-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-reject-wdr-id");
      document.getElementById("admin-reject-target-id").value = id;
      document.getElementById("admin-reject-target-type").value = "withdrawal";
      
      openModal("modal-admin-reject");
    });
  });
}

function populateAdminSubmissionsTable() {
  const tbody = document.getElementById("admin-submissions-tbody");
  tbody.innerHTML = "";
  const subs = AKDB.getOfferSubmissions();

  if (subs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No claim submissions recorded</td></tr>`;
    return;
  }

  const sorted = subs.sort((a,b) => {
    if (a.status === "PENDING" && b.status !== "PENDING") return -1;
    if (a.status !== "PENDING" && b.status === "PENDING") return 1;
    return new Date(b.date) - new Date(a.date);
  });

  sorted.forEach(s => {
    const tr = document.createElement("tr");
    const isPending = s.status === "PENDING";
    
    tr.innerHTML = `
      <td>${s.userName}</td>
      <td style="font-weight:700; color:white;">${s.offerTitle}</td>
      <td style="font-family:monospace; font-size:11px;">${s.proof}</td>
      <td style="font-weight:700; color:#34d399;">${s.coins.toFixed(2)} AK</td>
      <td>${s.date}</td>
      <td>
        <span class="admin-badge ${s.status.toLowerCase()}">${s.status}</span>
        ${s.rejectReason ? `<div style="font-size:10px; color:#f87171; margin-top:2px;">Reason: ${s.rejectReason}</div>` : ""}
      </td>
      <td>
        ${isPending ? `
          <div class="admin-row-actions">
            <button class="admin-action-icon-btn approve" data-approve-sub-id="${s.id}" title="Verify & Approve">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
            </button>
            <button class="admin-action-icon-btn reject" data-reject-sub-id="${s.id}" title="Reject Claim">
              <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
        ` : 'N/A'}
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("[data-approve-sub-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-approve-sub-id");
      if (confirm("Are you sure you want to APPROVE this claim? Coins will be credited to user's available balance.")) {
        AKDB.updateOfferSubmissionStatus(id, "SUCCESS");
        alert("Claim approved and rewards credited!");
        syncAllData();
      }
    });
  });

  tbody.querySelectorAll("[data-reject-sub-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-reject-sub-id");
      document.getElementById("admin-reject-target-id").value = id;
      document.getElementById("admin-reject-target-type").value = "submission";
      
      openModal("modal-admin-reject");
    });
  });
}
