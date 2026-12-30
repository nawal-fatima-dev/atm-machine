const screen = document.getElementById("screen");

let savedBalance = localStorage.getItem("atmBalance");
let balance = savedBalance === null ? 50000 : Number(savedBalance);

let correctPin = localStorage.getItem("atmPin") || "1234";
let transactions = JSON.parse(localStorage.getItem("atmTransactions") || "[]");

let attempts = 0;
let currentScreen = "pin";
let inputValue = "";
let message = "";

function saveData() {
  localStorage.setItem("atmBalance", balance);
  localStorage.setItem("atmPin", correctPin);
  localStorage.setItem("atmTransactions", JSON.stringify(transactions));
}

function formatMoney(amount) {
  return "Rs. " + amount.toLocaleString("en-PK");
}

function showPin() {
  currentScreen = "pin";
  inputValue = "";

  screen.innerHTML = `
    <h2>Welcome to Nawal Bank</h2>
    <p>Please enter your 4-digit PIN</p>
    <div class="pin-dots" id="pinDots">----</div>
    <p>Demo PIN: 1234</p>
    <div class="message error">${message}</div>
  `;
}

function showMenu() {
  currentScreen = "menu";
  inputValue = "";

  screen.innerHTML = `
    <h2>Select Transaction</h2>
    <p>Welcome, Nawal</p>
    <div class="menu-grid">
      <button class="menu-btn" onclick="showBalance()">Check Balance</button>
      <button class="menu-btn" onclick="showAmount('withdraw')">Withdraw</button>
      <button class="menu-btn" onclick="showAmount('deposit')">Deposit</button>
      <button class="menu-btn" onclick="showHistory()">Transaction History</button>
      <button class="menu-btn" onclick="showChangePin()">Change PIN</button>
      <button class="menu-btn" onclick="exitATM()">Exit</button>
    </div>
    <div class="message success">${message}</div>
  `;
}

function updatePinDots() {
  const dots = document.getElementById("pinDots");
  if (dots) {
    dots.textContent = "*".repeat(inputValue.length).padEnd(4, "-");
  }
}

function checkPin() {
  if (inputValue === correctPin) {
    attempts = 0;
    message = "Login successful";
    showMenu();
  } else {
    attempts++;

    if (attempts >= 3) {
      currentScreen = "blocked";
      screen.innerHTML = `
        <h2>Card Blocked</h2>
        <p>You entered the wrong PIN 3 times.</p>
        <p>Please contact your bank.</p>
        <div class="menu-grid">
          <button class="menu-btn" onclick="resetATM()">Try Again</button>
        </div>
      `;
    } else {
      message = "Wrong PIN. Attempts left: " + (3 - attempts);
      showPin();
    }
  }
}

function resetATM() {
  attempts = 0;
  message = "";
  showPin();
}

function exitATM() {
  currentScreen = "exit";
  screen.innerHTML = `
    <h2>Thank You</h2>
    <p>Please take your card.</p>
    <div class="menu-grid">
      <button class="menu-btn" onclick="resetATM()">Insert Card Again</button>
    </div>
  `;
}

showPin();
function showBalance() {
  currentScreen = "balance";
  screen.innerHTML = `
    <h2>Account Balance</h2>
    <p>Your current balance is</p>
    <div class="amount-display">${formatMoney(balance)}</div>
    <div class="menu-grid">
      <button class="menu-btn" onclick="showMenu()">Back to Menu</button>
      <button class="menu-btn" onclick="exitATM()">Exit</button>
    </div>
  `;
}

function showAmount(type) {
  currentScreen = type;
  inputValue = "";
  message = "";

  const title = type === "withdraw" ? "Withdraw Money" : "Deposit Money";

  screen.innerHTML = `
    <h2>${title}</h2>
    <p>Enter amount using the keypad</p>
    <p>Current balance: ${formatMoney(balance)}</p>
    <div class="amount-display" id="amountDisplay">Rs. 0</div>
    <div class="menu-grid">
      <button class="menu-btn" onclick="setAmount(1000)">1,000</button>
      <button class="menu-btn" onclick="setAmount(5000)">5,000</button>
      <button class="menu-btn" onclick="setAmount(10000)">10,000</button>
      <button class="menu-btn" onclick="setAmount(20000)">20,000</button>
    </div>
    <div class="message error" id="amountMessage"></div>
    <div class="menu-grid">
      <button class="menu-btn" onclick="showMenu()">Cancel</button>
    </div>
  `;
}

function setAmount(amount) {
  inputValue = String(amount);
  updateAmountDisplay();
}

function updateAmountDisplay() {
  const display = document.getElementById("amountDisplay");
  if (display) {
    display.textContent = formatMoney(Number(inputValue || 0));
  }
}

function addTransaction(type, amount) {
  transactions.unshift({
    type: type,
    amount: amount,
    balance: balance,
    date: new Date().toLocaleString()
  });
  saveData();
}

function processAmount() {
  const amount = Number(inputValue);
  const errorBox = document.getElementById("amountMessage");

  if (!amount || amount <= 0) {
    errorBox.textContent = "Please enter a valid amount.";
    return;
  }

  if (currentScreen === "withdraw") {
    if (amount % 500 !== 0) {
      errorBox.textContent = "Amount must be in multiples of 500.";
      return;
    }

    if (amount > balance) {
      errorBox.textContent = "Insufficient balance.";
      return;
    }

    balance = balance - amount;
    addTransaction("Withdraw", amount);
    showReceipt("Withdrawal Successful", "Please collect your cash: " + formatMoney(amount));
  } else {
    balance = balance + amount;
    addTransaction("Deposit", amount);
    showReceipt("Deposit Successful", "Amount deposited: " + formatMoney(amount));
  }
}

function showReceipt(title, text) {
  currentScreen = "receipt";
  screen.innerHTML = `
    <h2>${title}</h2>
    <p>${text}</p>
    <p>Remaining balance</p>
    <div class="amount-display">${formatMoney(balance)}</div>
    <div class="menu-grid">
      <button class="menu-btn" onclick="showMenu()">Another Transaction</button>
      <button class="menu-btn" onclick="exitATM()">Exit</button>
    </div>
  `;
}

function showHistory() {
  currentScreen = "history";

  let historyHTML = "<p>No transactions yet.</p>";

  if (transactions.length > 0) {
    historyHTML = transactions.map(function (item) {
      return `
        <div class="history-item">
          <strong>${item.type}: ${formatMoney(item.amount)}</strong><br>
          Balance: ${formatMoney(item.balance)}<br>
          <small>${item.date}</small>
        </div>
      `;
    }).join("");
  }

  screen.innerHTML = `
    <h2>Transaction History</h2>
    <div class="history-list">${historyHTML}</div>
    <div class="menu-grid">
      <button class="menu-btn" onclick="showMenu()">Back to Menu</button>
      <button class="menu-btn" onclick="exitATM()">Exit</button>
    </div>
  `;
}

function showChangePin() {
  currentScreen = "changePin";
  inputValue = "";

  screen.innerHTML = `
    <h2>Change PIN</h2>
    <p>Enter your new 4-digit PIN</p>
    <div class="pin-dots" id="pinDots">----</div>
    <div class="message error" id="pinMessage"></div>
    <div class="menu-grid">
      <button class="menu-btn" onclick="showMenu()">Cancel</button>
    </div>
  `;
}

function processChangePin() {
  if (inputValue.length !== 4) {
    document.getElementById("pinMessage").textContent = "PIN must be 4 digits.";
    return;
  }

  correctPin = inputValue;
  saveData();
  message = "PIN changed successfully";
  showMenu();
}

document.querySelectorAll(".keypad button").forEach(function (button) {
  button.addEventListener("click", function () {
    const key = button.dataset.key;

    if (key === "clear") {
      inputValue = "";
      updatePinDots();
      updateAmountDisplay();
      return;
    }

    if (key === "enter") {
      if (currentScreen === "pin") {
        checkPin();
      } else if (currentScreen === "withdraw" || currentScreen === "deposit") {
        processAmount();
      } else if (currentScreen === "changePin") {
        processChangePin();
      }
      return;
    }

    if (currentScreen === "pin" || currentScreen === "changePin") {
      if (inputValue.length < 4) {
        inputValue = inputValue + key;
        updatePinDots();
      }
    } else if (currentScreen === "withdraw" || currentScreen === "deposit") {
      if (inputValue.length < 7) {
        inputValue = inputValue + key;
        updateAmountDisplay();
      }
    }
  });
});