// auth.js — client-side auth helpers for Sundering demo
// Put this file in the same folder and include it in all pages that need auth.

async function hashPassword(password) {
    const enc = new TextEncoder();
    const data = enc.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  
  function getUsers() {
    const raw = localStorage.getItem('sundering_users');
    return raw ? JSON.parse(raw) : [];
  }
  
  function saveUsers(users) {
    localStorage.setItem('sundering_users', JSON.stringify(users));
  }
  
  function getCurrentSession() {
    const raw = sessionStorage.getItem('sundering_session');
    return raw ? JSON.parse(raw) : null;
  }
  
  async function signup(name, email, password) {
    if (!email || !password) throw new Error('Email and password are required.');
    const users = getUsers();
    const lower = email.toLowerCase();
    if (users.some(u => u.email === lower)) {
      throw new Error('This email is already registered.');
    }
    const passwordHash = await hashPassword(password);
    const user = {
      id: String(Date.now()),
      name: name || 'Traveler',
      email: lower,
      passwordHash,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    saveUsers(users);
    // create session (auto-login)
    sessionStorage.setItem('sundering_session', JSON.stringify({ id: user.id, name: user.name, email: user.email }));
    return user;
  }
  
  async function login(email, password) {
    if (!email || !password) throw new Error('Email and password are required.');
    const users = getUsers();
    const lower = email.toLowerCase();
    const passwordHash = await hashPassword(password);
    const user = users.find(u => u.email === lower && u.passwordHash === passwordHash);
    if (!user) throw new Error('Invalid email or password.');
    sessionStorage.setItem('sundering_session', JSON.stringify({ id: user.id, name: user.name, email: user.email }));
    return user;
  }
  
  function logout() {
    sessionStorage.removeItem('sundering_session');
    // redirect to homepage
    location.href = 'index.html';
  }
  
  function ensureAuth() {
    if (!getCurrentSession()) {
      // redirect to login if not authenticated
      location.href = 'login.html';
      throw new Error('Redirecting to login');
    }
  }
  
  /* ========== Simple "plans" storage for dashboard ========== */
  /* Plans are stored in localStorage under key 'sundering_plans' as array:
     { id, userId, title, destination, date, notes, createdAt }
  */
  function getAllPlans() {
    const raw = localStorage.getItem('sundering_plans');
    return raw ? JSON.parse(raw) : [];
  }
  function saveAllPlans(plans) {
    localStorage.setItem('sundering_plans', JSON.stringify(plans));
  }
  
  function getPlansForUser(userId) {
    return getAllPlans().filter(p => p.userId === String(userId)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  }
  function addPlanForUser(userId, payload) {
    const plans = getAllPlans();
    const plan = {
      id: String(Date.now()) + Math.random().toString(36).slice(2,6),
      userId: String(userId),
      title: payload.title,
      destination: payload.destination || '',
      date: payload.date || '',
      notes: payload.notes || '',
      createdAt: new Date().toISOString()
    };
    plans.push(plan);
    saveAllPlans(plans);
    return plan;
  }
  function deletePlan(planId) {
    const plans = getAllPlans().filter(p => p.id !== planId);
    saveAllPlans(plans);
  }
  
  /* expose functions to pages */
  window.getCurrentSession = getCurrentSession;
  window.signup = signup;
  window.login = login;
  window.logout = logout;
  window.ensureAuth = ensureAuth;
  window.getPlansForUser = getPlansForUser;
  window.addPlanForUser = addPlanForUser;
  window.deletePlan = deletePlan;
  