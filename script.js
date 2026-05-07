const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

const activityQuestions = [
  {
    type: "Email",
    difficulty: "Easy",
    sender: "PayPal Support <security-alert@paypa1-check.com>",
    subject: "Urgent: Your account will be suspended today",
    body: "We noticed unusual activity on your account. Please verify your identity immediately by clicking the secure link below. Failure to act within 2 hours will result in permanent suspension.",
    clues: ["Urgent language", "Suspicious sender domain", "Pressure to act quickly"],
    answer: "phishing",
    explanation: "This is phishing because it uses urgency, fear, and a misleading sender domain that imitates PayPal."
  },
  {
    type: "Email",
    difficulty: "Easy",
    sender: "University Library <library@uwl.ac.uk>",
    subject: "Reminder: Book return due in 2 days",
    body: "Hello, this is a reminder that your borrowed book is due in 2 days. You can renew it through the normal student library portal if needed.",
    clues: ["Official university domain", "Normal academic reminder", "No unusual request"],
    answer: "legitimate",
    explanation: "This appears legitimate because it uses an official university domain and does not request sensitive information."
  },
  {
    type: "Email",
    difficulty: "Easy",
    sender: "Bank Security Team <fraudteamsecure@outlook-mailbank.com>",
    subject: "Unusual login attempt detected",
    body: "We detected an unusual login attempt from another country. Confirm your identity by replying with your full name, card number and PIN to keep your account safe.",
    clues: ["Suspicious address", "Requests card details", "Banks do not ask for PIN by email"],
    answer: "phishing",
    explanation: "This is phishing because legitimate banks do not ask users to send card numbers or PINs by email."
  },
  {
    type: "Email",
    difficulty: "Medium",
    sender: "Netflix Billing <accounts@netflix-update-center.net>",
    subject: "Payment failed - update now",
    body: "Dear customer, your payment could not be processed. Update your card details now to avoid service interruption. Click here to restore access.",
    clues: ["Generic greeting", "Unofficial sender domain", "Payment pressure"],
    answer: "phishing",
    explanation: "This is phishing because the sender domain is not official and the message pressures the user to submit payment details."
  },
  {
    type: "Email",
    difficulty: "Medium",
    sender: "Amazon Orders <auto-confirm@amazon.co.uk>",
    subject: "Your order has been dispatched",
    body: "Your recent order has been dispatched and is expected to arrive tomorrow. You can track the parcel through your usual Amazon account.",
    clues: ["Recognisable domain", "Informational tone", "No request for sensitive data"],
    answer: "legitimate",
    explanation: "This appears legitimate because it provides routine order information and does not ask for passwords or payment details."
  },
  {
    type: "Email",
    difficulty: "Medium",
    sender: "HMRC Refund Team <refunds@hmrc-tax-return-secure.com>",
    subject: "You are eligible for a tax refund",
    body: "Following a recent review, you are eligible for a tax refund. Submit your banking details today to avoid cancellation of your claim.",
    clues: ["Suspicious domain", "Bank details request", "Unnecessary urgency"],
    answer: "phishing",
    explanation: "This is phishing because it uses a suspicious domain and asks for banking details through an email link."
  },
  {
    type: "Website",
    difficulty: "Medium",
    url: "https://paypal-secure-login-check.com",
    title: "PayPal Account Verification",
    body: "For your protection, please enter your email address and password to verify your account.",
    clues: ["Fake domain", "Requests login details", "Imitates trusted brand"],
    answer: "phishing",
    explanation: "This website is phishing because the URL is not an official PayPal domain and it asks for login details."
  },
  {
    type: "Website",
    difficulty: "Hard",
    url: "https://www.gov.uk/check-tax-account",
    title: "Check your tax account",
    body: "Use this official service to check your tax account information. Sign in using the official government portal.",
    clues: ["Official-looking domain", "Neutral language", "No suspicious urgency"],
    answer: "legitimate",
    explanation: "This appears legitimate because it uses a proper government-style domain and does not pressure the user into unsafe action."
  },
  {
    type: "Email",
    difficulty: "Hard",
    sender: "Student Services <studentservices@uwl-support.co.uk>",
    subject: "Important update regarding your student account",
    body: "Your student account requires re-verification after a recent system update. Please confirm your credentials to avoid temporary access restrictions.",
    clues: ["Subtle domain difference", "Credential request", "Imitates university service"],
    answer: "phishing",
    explanation: "This is phishing because the domain looks similar to a trusted university service but is not the official university domain."
  },
  {
    type: "Email",
    difficulty: "Hard",
    sender: "Google Drive <share-docs@drive-sharing-secure.com>",
    subject: "A document has been shared with you",
    body: "A document named 'Final Marks Update' has been shared with you. Open it immediately to review confidential information before access expires.",
    clues: ["Suspicious sharing domain", "Urgency", "Tempting subject line"],
    answer: "phishing",
    explanation: "This is phishing because it uses a fake document-sharing notification and emotional pressure to encourage careless clicking."
  }
];

const passMark = 7;

let currentIndex = 0;
let score = 0;
let answered = false;
let sessionMistakes = [];
let currentPreData = null;
let isAdminLoggedIn = false;

const sections = {
  landing: document.getElementById("landingSection"),
  about: document.getElementById("aboutSection"),
  adminLogin: document.getElementById("adminLoginSection"),
  dashboard: document.getElementById("dashboardSection"),
  consent: document.getElementById("consentSection"),
  pre: document.getElementById("preQuestionnaireSection"),
  activity: document.getElementById("mainActivitySection"),
  results: document.getElementById("resultsSection"),
  post: document.getElementById("postQuestionnaireSection"),
  complete: document.getElementById("completionSection"),
  admin: document.getElementById("adminDashboardSection")
};

document.getElementById("toggleAboutBtn").addEventListener("click", () => {
  sections.about.classList.toggle("hidden");
});

document.getElementById("continueGuestBtn").addEventListener("click", startGuestFlow);
document.getElementById("showAdminLoginBtn").addEventListener("click", showAdminLogin);
document.getElementById("cancelAdminLoginBtn").addEventListener("click", returnHome);
document.getElementById("adminLoginForm").addEventListener("submit", handleAdminLogin);
document.getElementById("adminLogoutBtn").addEventListener("click", handleAdminLogout);

document.getElementById("consentContinueBtn").addEventListener("click", handleConsent);
document.getElementById("consentBackHomeBtn").addEventListener("click", returnHome);
document.getElementById("preQuestionnaireForm").addEventListener("submit", submitPreQuestionnaire);
document.getElementById("markPhishingBtn").addEventListener("click", () => handleAnswer("phishing"));
document.getElementById("markLegitimateBtn").addEventListener("click", () => handleAnswer("legitimate"));
document.getElementById("nextActivityBtn").addEventListener("click", nextQuestion);
document.getElementById("toPostQuestionnaireBtn").addEventListener("click", showPostQuestionnaire);
document.getElementById("postQuestionnaireForm").addEventListener("submit", submitPostQuestionnaire);
document.getElementById("restartGuestFlowBtn").addEventListener("click", returnHome);

document.getElementById("exportCsvBtn").addEventListener("click", exportResultsToCSV);
document.getElementById("refreshAdminStatsBtn").addEventListener("click", refreshAdminStats);
document.getElementById("clearDataBtn").addEventListener("click", clearStoredResults);

function hideAllSections() {
  Object.values(sections).forEach(section => section.classList.add("hidden"));
}

function scrollTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function returnHome() {
  resetGuestSession();
  hideAllSections();
  sections.landing.classList.remove("hidden");
  scrollTop();
}

function resetGuestSession() {
  currentIndex = 0;
  score = 0;
  answered = false;
  sessionMistakes = [];
  currentPreData = null;

  document.getElementById("preQuestionnaireForm").reset();
  document.getElementById("postQuestionnaireForm").reset();
  document.getElementById("consentCheckbox").checked = false;
  document.getElementById("activityProgressBar").style.width = "0%";

  clearFeedback("postQuestionnaireMessage");
  clearFeedback("adminLoginMessage");
  clearFeedback("consentMessage");
  resetAnswerButtons();
}

function clearFeedback(id) {
  const element = document.getElementById(id);
  element.className = "feedback hidden";
  element.textContent = "";
}

function getLearnerLevel(currentScore) {
  if (currentScore <= 2) return "Beginner";
  if (currentScore <= 5) return "Aware User";
  if (currentScore <= 8) return "Phishing Spotter";
  return "Cyber Safe";
}

function updateDashboard(stage) {
  const total = activityQuestions.length;
  const percent = Math.round((currentIndex / total) * 100);

  document.getElementById("currentStage").textContent = stage;
  document.getElementById("currentScore").textContent = `${score} / ${total}`;
  document.getElementById("currentProgress").textContent = `${percent}%`;
  document.getElementById("passThreshold").textContent = `${passMark} / ${total}`;

  const learnerLevel = document.getElementById("learnerLevel");
  if (learnerLevel) learnerLevel.textContent = getLearnerLevel(score);
}

function startGuestFlow() {
  resetGuestSession();
  hideAllSections();
  sections.dashboard.classList.remove("hidden");
  sections.consent.classList.remove("hidden");
  updateDashboard("Consent");
  scrollTop();
}

function handleConsent() {
  const checkbox = document.getElementById("consentCheckbox");
  const message = document.getElementById("consentMessage");

  if (!checkbox.checked) {
    message.className = "feedback error";
    message.textContent = "Please confirm that you understand the participant information before continuing.";
    message.classList.remove("hidden");
    return;
  }

  hideAllSections();
  sections.dashboard.classList.remove("hidden");
  sections.pre.classList.remove("hidden");
  updateDashboard("Pre-Use Questionnaire");
  scrollTop();
}

function showAdminLogin() {
  hideAllSections();
  sections.adminLogin.classList.remove("hidden");
  scrollTop();
}

function handleAdminLogin(event) {
  event.preventDefault();

  const username = document.getElementById("adminUsername").value.trim();
  const password = document.getElementById("adminPassword").value;
  const message = document.getElementById("adminLoginMessage");

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    isAdminLoggedIn = true;
    document.getElementById("adminLoginForm").reset();

    message.className = "feedback success";
    message.textContent = "Admin login successful.";
    message.classList.remove("hidden");

    setTimeout(showAdminDashboard, 500);
  } else {
    message.className = "feedback error";
    message.textContent = "Incorrect admin username or password.";
    message.classList.remove("hidden");
  }
}

function showAdminDashboard() {
  hideAllSections();
  sections.admin.classList.remove("hidden");
  refreshAdminStats(false);
  scrollTop();
}

function handleAdminLogout() {
  isAdminLoggedIn = false;
  returnHome();
}

function submitPreQuestionnaire(event) {
  event.preventDefault();

  currentPreData = {
    name: document.getElementById("preName").value.trim(),
    ageRange: document.getElementById("preAgeRange").value,
    technicalBackground: document.getElementById("preBackground").value,
    motivation: document.getElementById("preMotivation").value,
    awarenessLevel: document.getElementById("preAwareness").value,
    confidenceBefore: document.getElementById("preConfidence").value,
    previousExperience: document.getElementById("preExperience").value,
    suspiciousSigns: document.getElementById("preIndicators").value.trim(),
    submittedAt: new Date().toLocaleString()
  };

  startMainActivity();
}

function startMainActivity() {
  hideAllSections();
  sections.dashboard.classList.remove("hidden");
  sections.activity.classList.remove("hidden");
  renderQuestion();
  updateDashboard("Main Activity");
  scrollTop();
}

function buildMessageHTML(item, showClues = false) {
  if (item.type === "Website") {
    return buildWebsiteHTML(item, showClues);
  }

  return `
    <div class="message-box">
      <div class="message-header">
        <p><strong>From:</strong> ${item.sender}</p>
        <p><strong>Subject:</strong> ${item.subject}</p>
      </div>
      <p>${item.body}</p>
      ${showClues ? buildClueTags(item) : ""}
    </div>
  `;
}

function buildWebsiteHTML(item, showClues = false) {
  return `
    <div class="website-preview">
      <div class="browser-bar">${item.url}</div>
      <div class="website-content">
        <div class="website-title">${item.title}</div>
        <p>${item.body}</p>
        <div class="fake-input">Email address</div>
        <div class="fake-input">Password</div>
      </div>
    </div>
    ${showClues ? buildClueTags(item) : ""}
  `;
}

function buildClueTags(item) {
  return `
    <div class="message-tags">
      <span class="tag">${item.difficulty}</span>
      <span class="tag">${item.type}</span>
      ${item.clues.map(clue => `<span class="tag">${clue}</span>`).join("")}
    </div>
  `;
}

function renderQuestion() {
  answered = false;
  resetAnswerButtons();

  const item = activityQuestions[currentIndex];

  document.getElementById("activityQuestionBox").innerHTML = buildMessageHTML(item, false);
  document.getElementById("activityQuestionText").textContent = `Example ${currentIndex + 1}`;
  document.getElementById("activityCounter").textContent = `${currentIndex + 1} / ${activityQuestions.length}`;
  document.getElementById("activityProgressBar").style.width = `${((currentIndex + 1) / activityQuestions.length) * 100}%`;
  document.getElementById("exampleTypeBadge").textContent = item.type;

  const feedback = document.getElementById("activityFeedback");
  feedback.className = "feedback hidden";
  feedback.innerHTML = "";

  document.getElementById("nextActivityBtn").classList.add("hidden");
  updateDashboard("Main Activity");
}

function resetAnswerButtons() {
  const phishingBtn = document.getElementById("markPhishingBtn");
  const legitimateBtn = document.getElementById("markLegitimateBtn");

  phishingBtn.disabled = false;
  legitimateBtn.disabled = false;

  phishingBtn.classList.remove("selected-correct", "selected-wrong");
  legitimateBtn.classList.remove("selected-correct", "selected-wrong");
}

function lockAnswerButtons(choice, correctAnswer) {
  const phishingBtn = document.getElementById("markPhishingBtn");
  const legitimateBtn = document.getElementById("markLegitimateBtn");

  phishingBtn.disabled = true;
  legitimateBtn.disabled = true;

  const selectedButton = choice === "phishing" ? phishingBtn : legitimateBtn;

  if (choice === correctAnswer) {
    selectedButton.classList.add("selected-correct");
  } else {
    selectedButton.classList.add("selected-wrong");
  }
}

function handleAnswer(choice) {
  if (answered) return;
  answered = true;

  const item = activityQuestions[currentIndex];
  const feedback = document.getElementById("activityFeedback");
  const indicatorList = item.clues.map(clue => `<li>${clue}</li>`).join("");

  document.getElementById("activityQuestionBox").innerHTML = buildMessageHTML(item, true);
  lockAnswerButtons(choice, item.answer);

  if (choice === item.answer) {
    score++;

    feedback.className = "feedback success";
    feedback.innerHTML = `
      <strong>Correct.</strong> ${item.explanation}
      <br><br>
      <strong>Key signs identified:</strong>
      <ul>${indicatorList}</ul>
    `;
  } else {
    sessionMistakes.push({
      example: currentIndex + 1,
      subject: item.subject || item.title,
      type: item.type,
      difficulty: item.difficulty,
      correctAnswer: item.answer
    });

    feedback.className = "feedback error";
    feedback.innerHTML = `
      <strong>Incorrect.</strong> ${item.explanation}
      <br><br>
      <strong>Key signs identified:</strong>
      <ul>${indicatorList}</ul>
    `;
  }

  feedback.classList.remove("hidden");
  document.getElementById("nextActivityBtn").classList.remove("hidden");
  updateDashboard("Main Activity");
}

function nextQuestion() {
  currentIndex++;

  if (currentIndex < activityQuestions.length) {
    renderQuestion();
  } else {
    showResults();
  }
}

function buildLearningPoints() {
  const points = [
    "Check the sender email address or website URL carefully.",
    "Do not trust urgent messages that pressure you to act immediately.",
    "Never send passwords, card details, or PINs by email.",
    "Generic greetings and unusual domains are common phishing indicators.",
    "Use official websites or apps directly instead of clicking unexpected links."
  ];

  if (sessionMistakes.some(item => item.type === "Website")) {
    points.push("Fake websites may look professional, so the URL should always be checked before entering login details.");
  }

  if (sessionMistakes.some(item => item.difficulty === "Hard")) {
    points.push("Advanced phishing attempts often use subtle domain changes and familiar organisation names.");
  }

  return points;
}

function showResults() {
  hideAllSections();
  sections.dashboard.classList.remove("hidden");
  sections.results.classList.remove("hidden");

  const total = activityQuestions.length;
  const accuracy = Math.round((score / total) * 100);
  const passed = score >= passMark;
  const level = getLearnerLevel(score);

  document.getElementById("finalScore").textContent = `${score} / ${total}`;
  document.getElementById("finalAccuracy").textContent = `${accuracy}%`;
  document.getElementById("thresholdResult").textContent = passed ? "Met" : "Not met";
  document.getElementById("finalLevel").textContent = level;

  let summary = "The participant may benefit from further practice with phishing indicators such as suspicious domains, urgent language, and requests for sensitive data.";

  if (passed) {
    summary = "The participant met the performance threshold and demonstrated a good level of phishing awareness across the examples provided.";
  }

  if (score >= 9) {
    summary = "The participant performed very strongly and demonstrated a high level of phishing awareness during this session.";
  }

  if (sessionMistakes.length > 0) {
    summary += ` The participant made ${sessionMistakes.length} incorrect classification(s), which can help identify areas for improvement.`;
  }

  document.getElementById("performanceSummary").textContent = summary;

  const mistakeReviewList = document.getElementById("mistakeReviewList");
  mistakeReviewList.innerHTML = "";

  if (sessionMistakes.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No incorrect answers were recorded in this session.";
    mistakeReviewList.appendChild(li);
  } else {
    sessionMistakes.forEach(mistake => {
      const li = document.createElement("li");
      li.textContent = `Example ${mistake.example}: ${mistake.subject} was ${mistake.correctAnswer}. Type: ${mistake.type}, difficulty: ${mistake.difficulty}.`;
      mistakeReviewList.appendChild(li);
    });
  }

  const learningPointsList = document.getElementById("learningPointsList");
  learningPointsList.innerHTML = "";

  buildLearningPoints().forEach(point => {
    const li = document.createElement("li");
    li.textContent = point;
    learningPointsList.appendChild(li);
  });

  updateDashboard("Results");
  document.getElementById("currentProgress").textContent = "100%";
  scrollTop();
}

function showPostQuestionnaire() {
  hideAllSections();
  sections.dashboard.classList.remove("hidden");
  sections.post.classList.remove("hidden");
  updateDashboard("Post-Use Questionnaire");
  scrollTop();
}

function submitPostQuestionnaire(event) {
  event.preventDefault();

  const total = activityQuestions.length;
  const accuracy = Math.round((score / total) * 100);

  const postData = {
    confidenceAfter: document.getElementById("postConfidence").value,
    usability: document.getElementById("postUsability").value,
    clarity: document.getElementById("postClarity").value,
    engagement: document.getElementById("postEngagement").value,
    perceivedImprovement: document.getElementById("postLearning").value.trim(),
    suggestions: document.getElementById("postSuggestions").value.trim(),
    score,
    totalQuestions: total,
    accuracy,
    thresholdMet: score >= passMark ? "Yes" : "No",
    learnerLevel: getLearnerLevel(score),
    mistakes: sessionMistakes.length,
    submittedAt: new Date().toLocaleString()
  };

  const combinedEntry = {
    participant: currentPreData || {},
    outcome: postData
  };

  const existing = JSON.parse(localStorage.getItem("phishAwareFullResponses")) || [];
  existing.push(combinedEntry);
  localStorage.setItem("phishAwareFullResponses", JSON.stringify(existing));

  document.getElementById("postQuestionnaireForm").reset();

  const message = document.getElementById("postQuestionnaireMessage");
  message.className = "feedback success";
  message.textContent = "Responses saved successfully on this device.";
  message.classList.remove("hidden");

  setTimeout(() => {
    hideAllSections();
    sections.complete.classList.remove("hidden");
    scrollTop();
  }, 800);
}

function flattenResponses(data) {
  return data.map(entry => ({
    name: entry.participant?.name || "",
    ageRange: entry.participant?.ageRange || "",
    technicalBackground: entry.participant?.technicalBackground || "",
    motivation: entry.participant?.motivation || "",
    awarenessLevel: entry.participant?.awarenessLevel || "",
    confidenceBefore: entry.participant?.confidenceBefore || "",
    previousExperience: entry.participant?.previousExperience || "",
    suspiciousSigns: entry.participant?.suspiciousSigns || "",
    preSubmittedAt: entry.participant?.submittedAt || "",
    score: entry.outcome?.score || "",
    totalQuestions: entry.outcome?.totalQuestions || "",
    accuracy: entry.outcome?.accuracy || "",
    thresholdMet: entry.outcome?.thresholdMet || "",
    learnerLevel: entry.outcome?.learnerLevel || "",
    mistakes: entry.outcome?.mistakes || "",
    confidenceAfter: entry.outcome?.confidenceAfter || "",
    usability: entry.outcome?.usability || "",
    clarity: entry.outcome?.clarity || "",
    engagement: entry.outcome?.engagement || "",
    perceivedImprovement: entry.outcome?.perceivedImprovement || "",
    suggestions: entry.outcome?.suggestions || "",
    postSubmittedAt: entry.outcome?.submittedAt || ""
  }));
}

function convertToCSV(rows) {
  if (!rows.length) return "";

  const headers = Object.keys(rows[0]);

  const escapeCSV = (value) => {
    const stringValue = value === null || value === undefined ? "" : String(value);
    return `"${stringValue.replace(/"/g, '""')}"`;
  };

  const csvRows = [
    headers.map(escapeCSV).join(","),
    ...rows.map(row => headers.map(header => escapeCSV(row[header])).join(","))
  ];

  return csvRows.join("\n");
}

function refreshAdminStats(showMessage = true) {
  const existing = JSON.parse(localStorage.getItem("phishAwareFullResponses")) || [];

  const count = existing.length;
  let avgScore = 0;
  let avgAccuracy = 0;
  let thresholdMetCount = 0;

  if (count > 0) {
    const totalScore = existing.reduce((sum, item) => sum + (Number(item.outcome?.score) || 0), 0);
    const totalAccuracy = existing.reduce((sum, item) => sum + (Number(item.outcome?.accuracy) || 0), 0);

    thresholdMetCount = existing.filter(item => item.outcome?.thresholdMet === "Yes").length;

    avgScore = totalScore / count;
    avgAccuracy = totalAccuracy / count;
  }

  document.getElementById("adminStoredCount").textContent = count;
  document.getElementById("adminAverageScore").textContent = avgScore.toFixed(1);
  document.getElementById("adminAverageAccuracy").textContent = `${Math.round(avgAccuracy)}%`;
  document.getElementById("adminThresholdMetCount").textContent = thresholdMetCount;

  if (showMessage) {
    showAdminMessage("Admin summary refreshed.");
  }
}

function showAdminMessage(message, type = "success") {
  const box = document.getElementById("adminMessage");
  box.className = `feedback ${type}`;
  box.textContent = message;
  box.classList.remove("hidden");
}

function exportResultsToCSV() {
  if (!isAdminLoggedIn) return;

  const existing = JSON.parse(localStorage.getItem("phishAwareFullResponses")) || [];

  if (!existing.length) {
    showAdminMessage("No stored responses found on this device.", "error");
    return;
  }

  const flattened = flattenResponses(existing);
  const csvContent = convertToCSV(flattened);

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.setAttribute("href", url);
  link.setAttribute("download", "phishaware_results.csv");

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showAdminMessage(`Exported ${existing.length} stored response(s) to CSV.`);
}

function clearStoredResults() {
  if (!isAdminLoggedIn) return;

  const confirmed = window.confirm("Are you sure you want to clear all stored results from this device?");
  if (!confirmed) return;

  localStorage.removeItem("phishAwareFullResponses");
  refreshAdminStats(false);
  showAdminMessage("All stored results have been cleared from this device.");
}