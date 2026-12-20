function auditPassword() {
  const pwd = document.getElementById("pwdInput").value;
  const bar = document.getElementById("strengthBar");
  const strengthLabel = document.getElementById("strengthLabel");
  const crackTimeEl = document.getElementById("crackTime");

  const rules = {
    "rule-len": pwd.length >= 12,
    "rule-upper": /[A-Z]/.test(pwd) && /[a-z]/.test(pwd),
    "rule-num": /[0-9]/.test(pwd),
    "rule-sym": /[^A-Za-z0-9]/.test(pwd),
    "rule-common": pwd.length > 0 && !/(password|1234|admin|qwerty|letmein|welcome)/i.test(pwd)
  };

  let score = 0;
  for (const [id, passed] of Object.entries(rules)) {
    const el = document.getElementById(id);
    if (passed) {
      el.classList.add("met");
      score++;
    } else {
      el.classList.remove("met");
    }
  }

  if (pwd.length === 0) {
    bar.style.width = "0%";
    strengthLabel.textContent = "Waiting...";
    strengthLabel.style.color = "#38bdf8";
    crackTimeEl.textContent = "—";
    return;
  }
  let pool = 0;
  if (/[a-z]/.test(pwd)) pool += 26;
  if (/[A-Z]/.test(pwd)) pool += 26;
  if (/[0-9]/.test(pwd)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pwd)) pool += 32;

  const entropy = pwd.length * Math.log2(pool || 1);
  crackTimeEl.textContent = estimateCrackTime(entropy, rules["rule-common"]);

  const levels = [
    { width: "20%", color: "#ef4444", label: "Very Weak" },
    { width: "40%", color: "#f97316", label: "Weak" },
    { width: "60%", color: "#eab308", label: "Moderate" },
    { width: "80%", color: "#22c55e", label: "Strong" },
    { width: "100%", color: "#10b981", label: "Very Strong" }
  ];

  const current = levels[Math.max(0, score - 1)];
  bar.style.width = current.width;
  bar.style.background = current.color;
  strengthLabel.textContent = `${current.label} (${score}/5)`;
  strengthLabel.style.color = current.color;
}

function estimateCrackTime(entropy, notCommon) {
  if (!notCommon || entropy < 35) return "Instantly";
  const seconds = Math.pow(2, entropy) / 1e11;
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  const years = seconds / 31536000;
  if (years > 1e6) return "Millions of years";
  return `${Math.round(years).toLocaleString()} years`;
}

function toggleVisibility() {
  const input = document.getElementById("pwdInput");
  const btn = document.getElementById("toggleBtn");
  if (input.type === "password") {
    input.type = "text";
    btn.textContent = "Hide";
  } else {
    input.type = "password";
    btn.textContent = "Show";
  }
}

function generateStrongPassword() {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~";
  const array = new Uint32Array(16);
  window.crypto.getRandomValues(array);
  let generated = "";
  for (let i = 0; i < 16; i++) {
    generated += chars[array[i] % chars.length];
  }
  const input = document.getElementById("pwdInput");
  input.value = generated;
  input.type = "text";
  document.getElementById("toggleBtn").textContent = "Hide";
  auditPassword();
}

function copyPassword() {
  const input = document.getElementById("pwdInput");
  if (!input.value) return;
  navigator.clipboard.writeText(input.value);
  const btn = document.getElementById("copyBtn");
  btn.textContent = "Copied!";
  setTimeout(() => (btn.textContent = "Copy"), 1500);
}
