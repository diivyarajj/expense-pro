import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } 
from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs } 
from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDm_nylVfisYBZ7E-8SQiV3hyMkzZYabTI",
  authDomain: "expenseepro.firebaseapp.com",
  projectId: "expenseepro"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth();
const db = getFirestore();

let user;

// 🔄 AUTO LOGIN
onAuthStateChanged(auth, (u) => {
  if (u) {
    user = u;
    document.getElementById("loginCard").style.display = "none";
    document.getElementById("appCard").style.display = "block";
    loadExpenses();
  }
});

// 🌙 THEME
window.toggleTheme = function () {
  document.body.classList.toggle("light");
  document.body.classList.toggle("dark");
};

// 🔐 LOGIN
window.login = async function () {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await signInWithEmailAndPassword(auth, email, password);
    user = res.user;
  } catch {
    const res = await createUserWithEmailAndPassword(auth, email, password);
    user = res.user;
  }

  document.getElementById("loginCard").style.display = "none";
  document.getElementById("appCard").style.display = "block";

  loadExpenses();
};

// 🚪 LOGOUT
window.logout = async function () {
  await signOut(auth);
  location.reload();
};

// ⌨️ ENTER KEY LOGIN
document.addEventListener("keypress", function(e) {
  if (e.key === "Enter") {
    login();
  }
});

// ➕ ADD EXPENSE
window.addExpense = async function () {
  if (!user) return alert("Login first");

  const name = document.getElementById("name").value;
  const amount = parseFloat(document.getElementById("amount").value);
  const category = document.getElementById("category").value;
  const budget = parseFloat(document.getElementById("budget").value || 0);

  await addDoc(collection(db, "expenses"), {
    uid: user.uid,
    name,
    amount,
    category,
    budget
  });

  loadExpenses();
};

// 📥 LOAD
async function loadExpenses() {
  const list = document.getElementById("list");
  const totalEl = document.getElementById("total");
  const bar = document.getElementById("progressBar");
  const msg = document.getElementById("message");

  list.innerHTML = "";

  let total = 0;
  let budget = 0;

  const snap = await getDocs(collection(db, "expenses"));

  snap.forEach(doc => {
    const d = doc.data();

    if (d.uid === user.uid) {
      total += d.amount;
      if (d.budget) budget = d.budget;

      let li = document.createElement("li");
      li.textContent = `${d.name} - £${d.amount}`;
      list.appendChild(li);
    }
  });

  totalEl.textContent = "Total: £" + total;

  if (budget > 0) {
    let percent = (total / budget) * 100;
    bar.style.width = percent + "%";

    if (percent < 50) {
      bar.style.background = "lime";
      msg.textContent = "😎 Under control";
    } 
    else if (percent < 100) {
      bar.style.background = "orange";
      msg.textContent = "⚠️ Be careful";
    } 
    else {
      bar.style.background = "red";
      msg.textContent = "💀 Overspending!";
    }
  }
}