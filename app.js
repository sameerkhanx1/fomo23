// Initialize Supabase with your new project
const supabase = supabase.createClient(
  "https://vuqjvxgwoxmscxnaoyei.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ1cWp2eGd3b3htc2N4bmFveWVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3MTkyNzYsImV4cCI6MjA4NDI5NTI3Nn0.hIcyqsPIeoJFtGUo1JigtJoyiYWMbdwuq-_b2hiJAiQ"
);

const plans = [
  {name:"Basic", deposit:500, daily:120},
  {name:"Standard", deposit:850, daily:250},
  {name:"Advanced", deposit:1000, daily:640},
  {name:"Premium", deposit:2000, daily:950}
];

let selectedPlan = 0;
let currentUser;

// Populate plans on page
const plansContainer = document.getElementById("plans-container");
plans.forEach(p=>{
  const div = document.createElement("div");
  div.className="plan";
  div.innerHTML=`
    <h3>${p.name}</h3>
    <p>Deposit: ${p.deposit} PKR</p>
    <p>Daily Return: ${p.daily} PKR</p>
    <button class="btn btn-red" onclick="choosePlan(${p.deposit})">Choose Plan</button>
  `;
  plansContainer.appendChild(div);
});

// SIGNUP
async function signup(){
  const { data, error } = await supabase.auth.signUp({
    email: email.value,
    password: password.value
  });
  if(error) return alert(error.message);

  await supabase.from("profiles").insert({
    id: data.user.id,
    balance: 0,
    avatar_url: ""
  });

  alert("Signup successful. Please login.");
}

// LOGIN
async function login(){
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value
  });
  if(error) return alert(error.message);

  await loadApp();
}

// LOAD DASHBOARD
async function loadApp(){
  const { data:{user} } = await supabase.auth.getUser();
  currentUser = user;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  balance.innerText = data.balance;
  auth.classList.add("hidden");
  dashboard.classList.remove("hidden");
  header.classList.remove("hidden");

  if(data.avatar_url) avatar.src = data.avatar_url;
}

// Profile dropdown
function toggleMenu(){
  menu.style.display = menu.style.display==="block"?"none":"block";
}

// Referral
function copyReferral(){
  navigator.clipboard.writeText(location.origin+"?ref="+currentUser.id);
  alert("Referral link copied!");
}

// Logout
async function logout(){
  await supabase.auth.signOut();
  location.reload();
}

// Deposit Modal
function choosePlan(amount){
  selectedPlan=amount;
  planModal.style.display="flex";
}

async function confirmDeposit(){
  const newBalance = parseInt(balance.innerText)+selectedPlan;
  await supabase.from("profiles").update({ balance:newBalance }).eq("id", currentUser.id);
  balance.innerText = newBalance;
  closeModal();
}

function closeModal(){ planModal.style.display="none"; }

// Withdraw Modal
async function withdraw(){
  withdrawNote.innerText = "";

  // Check minimum 1 referral
  const { data } = await supabase.from("profiles").select("*").eq("referrer_id", currentUser.id);
  if(data.length < 1){
    withdrawNote.innerText = "You need at least 1 referral to unlock withdrawal!";
    withdrawBtn.disabled = true;
  } else {
    withdrawBtn.disabled = Number(balance.innerText) < 800;
  }

  withdrawModal.style.display = "flex";
}

function closeWithdraw(){ withdrawModal.style.display="none"; }

function checkWithdraw(){
  withdrawBtn.disabled = Number(withdrawAmount.value) < 800;
}

async function submitWithdraw(){
  const amount = Number(withdrawAmount.value);
  if(amount < 800) return alert("Minimum withdrawal is 800 PKR");
  const newBalance = Number(balance.innerText)-amount;
  if(newBalance < 0) return alert("Insufficient balance");
  await supabase.from("profiles").update({ balance:newBalance }).eq("id", currentUser.id);
  balance.innerText = newBalance;
  closeWithdraw();
  alert("Withdraw request submitted (demo)");
}

// Auto login on page load
supabase.auth.getSession().then(async ({ data })=>{
  if(data.session) await loadApp();
});
