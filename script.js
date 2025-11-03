// ====== DATA STORAGE ======
let users = JSON.parse(localStorage.getItem('users')) || [];
let election = JSON.parse(localStorage.getItem('election')) || { candidates: [], votes: {}, ended: false };
let votedUsers = JSON.parse(localStorage.getItem('votedUsers')) || [];
let currentUser = null;

// ====== SECTION CONTROLS ======
function showLogin() { hideAllSections(); document.getElementById('loginSection').style.display = 'block'; }
function showSignup() { hideAllSections(); document.getElementById('signupSection').style.display = 'block'; }
function hideAllSections(){
    document.getElementById('signupSection').style.display='none';
    document.getElementById('loginSection').style.display='none';
    document.getElementById('adminSection').style.display='none';
    document.getElementById('voterSection').style.display='none';
    document.getElementById('logoutBtn').style.display='none';
    document.getElementById('voterLogoutBtn').style.display='none';
    document.getElementById('voteResult').style.display='none';
}

// ====== SIGNUP ======
function signup(){
    let name=document.getElementById('signupName').value.trim();
    let aadhar=document.getElementById('signupAadhar').value.trim();
    if(!name || !aadhar){ alert('All fields required'); return; }
    if(users.find(u=>u.aadhar===aadhar)){ alert('Aadhar already registered'); return; }
    users.push({name,aadhar});
    localStorage.setItem('users', JSON.stringify(users));
    alert('Registered Successfully!');
    showLogin();
}

// ====== LOGIN ======
function login(){
    let name=document.getElementById('loginName').value.trim();
    let aadhar=document.getElementById('loginAadhar').value.trim();
    
    // Admin login
    if(name==='THEAD' && aadhar==='&ad'){ currentUser='admin'; showAdmin(); return; }

    // Voter login
    let user=users.find(u=>u.name===name && u.aadhar===aadhar);
    if(!user){ alert('User not registered'); return; }
    currentUser=user; showVoter();
}

// ====== ADMIN DASHBOARD ======
function showAdmin(){
    hideAllSections();
    document.getElementById('adminSection').style.display='block';
    document.getElementById('logoutBtn').style.display='inline-block';
    document.getElementById('numCandidates').addEventListener('input', renderCandidateInputs);
    updateAdminDashboard();
}

function updateAdminDashboard(){
    document.getElementById('totalUsers').textContent = users.length;
    let userListDiv=document.getElementById('userList'); userListDiv.innerHTML='';
    users.forEach(u=>userListDiv.innerHTML+=`<p>${u.name} - ${u.aadhar}</p>`);
    renderCandidateInputs();
}

function renderCandidateInputs(){
    let num=parseInt(document.getElementById('numCandidates').value)||0;
    let container=document.getElementById('candidateInputs'); container.innerHTML='';
    for(let i=0;i<num;i++){ container.innerHTML+=`<input type="text" class="candidateName" placeholder="Candidate ${i+1}">`; }
}

function createElection(){
    let candidates=[]; 
    document.querySelectorAll('.candidateName').forEach(c=>{ if(c.value.trim()) candidates.push(c.value.trim()); });
    if(candidates.length===0){ alert('Enter candidates'); return; }
    election={candidates, votes:{}, ended:false}; 
    candidates.forEach(c=>election.votes[c]=0);
    votedUsers=[];
    localStorage.setItem('election', JSON.stringify(election));
    localStorage.setItem('votedUsers', JSON.stringify(votedUsers));
    alert('Election Created Successfully!');
}

function endElection(){
    if(election.candidates.length===0){ alert("No election to end"); return; }
    election.ended=true; 
    localStorage.setItem('election', JSON.stringify(election));
    alert('Election Ended. Results Published.');
}

function clearData(){
    if(confirm('Clear all data?')) {
        users=[]; election={candidates:[],votes:{},ended:false}; votedUsers=[]; currentUser='admin';
        localStorage.clear();
        updateAdminDashboard();
        alert('All Data Cleared. Admin can create new election.');
    }
}

// ====== VOTER DASHBOARD ======
function showVoter(){
    hideAllSections();
    document.getElementById('voterSection').style.display='block';
    document.getElementById('voterLogoutBtn').style.display='inline-block';
    renderVoteButtons();
}

function renderVoteButtons(){
    let container=document.getElementById('voteButtons'); container.innerHTML='';
    if(election.candidates.length===0){ container.innerHTML='<p>No active election. Please wait for admin.</p>'; return; }

    if(election.ended){ showResults(); return; }

    if(votedUsers.includes(currentUser.aadhar)){
        container.innerHTML='<p>You already voted. Results will be published soon.</p>'; 
        return; 
    }

    election.candidates.forEach(c=>container.innerHTML+=`<button onclick="vote('${c}')">Vote for ${c}</button`);
}

function vote(candidate){
    election.votes[candidate]++; 
    votedUsers.push(currentUser.aadhar);
    localStorage.setItem('election', JSON.stringify(election));
    localStorage.setItem('votedUsers', JSON.stringify(votedUsers));
    alert(`You voted for ${candidate}`);
    renderVoteButtons();
}

function showResults(){
    document.getElementById('voteResult').style.display='block';
    let resDiv=document.getElementById('results'); resDiv.innerHTML='';
    for(let c in election.votes){ resDiv.innerHTML+=`<p>${c}: ${election.votes[c]} votes</p>`; }
    let winner='';
    let maxVotes=-1;
    for(let c in election.votes){
        if(election.votes[c]>maxVotes){ maxVotes=election.votes[c]; winner=c; }
    }
    document.getElementById('winnerText').textContent = winner ? `Winner: ${winner}` : 'No votes cast';
}

// ====== LOGOUT ======
function logout(){ 
    currentUser=null; 
    hideAllSections(); 
    showLogin();
}
