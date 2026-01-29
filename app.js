const express = require('express');
const fs = require('fs');
const app = express();
const port = 3000;

app.use(express.json());
const DB_FILE = './database.json';

// --- DATABASE HELPERS ---
function loadDB() {
    if (!fs.existsSync(DB_FILE)) return {};
    return JSON.parse(fs.readFileSync(DB_FILE));
}
function saveDB(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

const challengeText = "Security is not just about passwords and firewalls; it is about the unique way humans interact with their devices every single day. By capturing the rhythm of your fingers and the flow of your cursor, we create a digital signature that is nearly impossible to forge.";

// --- HTML & FRONTEND ---
const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>IGRES Authentication System</title>
    <style>
        body { font-family: 'Segoe UI', sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #0f172a; color: #f8fafc; }
        .card { background: #1e293b; padding: 2rem; border-radius: 20px; box-shadow: 0 20px 50px rgba(0,0,0,0.3); width: 600px; text-align: center; border: 1px solid #334155; position: relative; }
        .hidden { display: none !important; } /* Added !important to ensure hiding works */
        .logout-btn { position: absolute; top: 15px; right: 15px; background: #ef4444; color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer; font-size: 0.7rem; font-weight: bold; }
        .admin-link { position: absolute; bottom: 10px; right: 15px; color: #475569; font-size: 0.7rem; cursor: pointer; text-decoration: underline; }
        
        table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 0.8rem; }
        th, td { border: 1px solid #334155; padding: 10px; text-align: left; }
        th { background: #0f172a; color: #3b82f6; }
        .del-btn { background: #ef4444; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; }

        .meter-container { margin: 20px 0; background: #334155; border-radius: 10px; height: 20px; overflow: hidden; position: relative; }
        #meter-fill { height: 100%; width: 0%; background: #22c55e; transition: width 0.3s ease; }
        #meter-text { font-size: 0.8rem; margin-top: 5px; color: #94a3b8; font-weight: bold; }
        .challenge-box { background: #0f172a; padding: 15px; border-radius: 8px; border-left: 5px solid #3b82f6; text-align: left; font-size: 0.9rem; margin-bottom: 10px; color: #cbd5e1; }
        textarea { width: 100%; height: 80px; padding: 10px; border: 1px solid #334155; border-radius: 8px; background: #1e293b; color: white; }
        
        /* Fixed Mouse Area */
        #mouse-area { width: 100%; height: 250px; background: #0f172a; border: 2px solid #334155; border-radius: 8px; position: relative; margin-top: 10px; overflow: hidden; }
        .target-dot { width: 30px; height: 30px; background: #3b82f6; border-radius: 50%; position: absolute; cursor: pointer; border: 2px solid white; box-shadow: 0 0 10px #3b82f6; z-index: 10; }
        
        input { width: 90%; padding: 12px; margin: 8px 0; background: #0f172a; border: 1px solid #334155; color: white; border-radius: 8px; }
        button { width: 100%; padding: 14px; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; margin-top: 15px; }
    </style>
</head>
<body>
    <div class="card">
        <button id="global-logout" class="logout-btn hidden" onclick="logout()">LOGOUT</button>
        <h2 style="color: #3b82f6; margin-bottom: 5px;">IGRES</h2>
        <p style="margin-top: 0; color: #64748b; font-size: 0.8rem;">Elite Behavioral Security</p>

        <div id="start-node">
            <button onclick="showStage('reg-creds')">Register New Identity</button>
            <button onclick="showStage('login-creds')" style="background:#475569">Access Vault</button>
            <span class="admin-link" onclick="openAdmin()">Admin Login</span>
        </div>

        <div id="reg-creds" class="hidden"><input type="text" id="r-user" placeholder="Username"><input type="password" id="r-pass" placeholder="Password"><button onclick="showStage('reg-typing')">Proceed</button></div>
        <div id="reg-typing" class="hidden"><h2>Enroll Rhythm</h2><div class="challenge-box">${challengeText}</div><textarea id="r-type-area"></textarea><button onclick="showStage('reg-mouse')">Next: Clicks</button></div>
        
        <div id="reg-mouse" class="hidden">
            <p>Click the Blue Dots (<span id="reg-count">0</span>/5)</p>
            <div id="mouse-area">
                <div id="reg-dot" class="target-dot" onclick="handleTargetClick(this, 'reg')"></div>
            </div>
            <button id="reg-final-btn" class="hidden" onclick="submitData('register')">Finalize Registration</button>
        </div>

        <div id="login-creds" class="hidden"><input type="text" id="l-user" placeholder="User"><input type="password" id="l-pass" placeholder="Pass"><button onclick="showStage('login-typing')">Verify</button></div>
        <div id="login-typing" class="hidden"><div class="meter-container"><div id="meter-fill"></div></div><div id="meter-text">Identity Confidence: 0%</div><div class="challenge-box">${challengeText}</div><textarea id="l-type-area" oninput="liveCheck()"></textarea><button onclick="showStage('login-mouse')">Verify Movement</button></div>
        
        <div id="login-mouse" class="hidden">
            <h2>Verification</h2>
            <div id="mouse-area">
                <div id="login-dot" class="target-dot" onclick="handleTargetClick(this, 'login')"></div>
            </div>
            <button id="login-final-btn" class="hidden" onclick="submitData('login')">Verify & Enter</button>
        </div>

        <div id="admin-panel" class="hidden">
            <h3 style="color:#22c55e">User Registry</h3>
            <table id="user-table">
                <thead><tr><th>User</th><th>Dwell</th><th>Velocity</th><th>Action</th></tr></thead>
                <tbody id="user-body"></tbody>
            </table>
            <button onclick="logout()" style="background:#475569">Exit</button>
        </div>
    </div>

    <script>
        let keyEvents = []; let mouseEvents = []; let clickCount = 0; let currentUsername = "";

        function logout() {
            keyEvents = []; mouseEvents = []; clickCount = 0;
            document.getElementById('global-logout').classList.add('hidden');
            document.querySelectorAll('.card > div').forEach(c => c.classList.add('hidden'));
            document.getElementById('start-node').classList.remove('hidden');
            document.querySelectorAll('input, textarea').forEach(i => i.value = "");
        }

        function showStage(id) {
            document.querySelectorAll('.card > div').forEach(c => c.classList.add('hidden'));
            document.getElementById(id).classList.remove('hidden');
            if(id !== 'start-node') document.getElementById('global-logout').classList.remove('hidden');
            
            // --- THE FIX: RESET THE DOT VISIBILITY ---
            if(id.includes('mouse')) { 
                clickCount = 0;
                const dotId = id.includes('reg') ? 'reg-dot' : 'login-dot';
                const finalBtnId = id.includes('reg') ? 'reg-final-btn' : 'login-final-btn';
                
                // Force the dot to be visible and reset the button
                document.getElementById(dotId).classList.remove('hidden');
                document.getElementById(finalBtnId).classList.add('hidden');
                document.getElementById(id.includes('reg') ? 'reg-count' : 'start-node').innerText = "0"; // Reset counter display

                moveTarget(dotId); 
            }
            // -----------------------------------------

            if(id === 'login-typing') currentUsername = document.getElementById('l-user').value;
        }

        function moveTarget(dotId) {
            const dot = document.getElementById(dotId);
            // Adjusted boundaries so dots don't spawn off-screen
            dot.style.left = (Math.random() * 500 + 20) + 'px'; // Max width 600 - padding
            dot.style.top = (Math.random() * 200 + 20) + 'px';  // Max height 250 - padding
        }

        function handleTargetClick(dot, mode) {
            clickCount++;
            if(document.getElementById(mode + '-count')) document.getElementById(mode + '-count').innerText = clickCount;
            
            if(clickCount >= 5) { 
                dot.classList.add('hidden'); 
                document.getElementById(mode + '-final-btn').classList.remove('hidden'); 
            } else {
                moveTarget(mode + '-dot');
            }
        }

        document.addEventListener('keydown', (e) => { if(e.target.tagName == 'TEXTAREA') keyEvents.push({type:'down', t:Date.now()}); });
        document.addEventListener('keyup', (e) => { if(e.target.tagName == 'TEXTAREA') keyEvents.push({type:'up', t:Date.now()}); });

        // Mouse tracking for background data
        document.addEventListener('mousemove', (e) => {
             // Only track if we are in a mouse stage to save memory
             if(!document.getElementById('reg-mouse').classList.contains('hidden') || !document.getElementById('login-mouse').classList.contains('hidden')) {
                 mouseEvents.push({ x: e.clientX, y: e.clientY, t: Date.now() });
             }
        });

        async function liveCheck() {
            if (keyEvents.length < 10) return;
            const res = await fetch('/live-score', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ username: currentUsername, keyEvents }) });
            const result = await res.json();
            document.getElementById('meter-fill').style.width = (result.score || 0) + "%";
            document.getElementById('meter-text').innerText = "Identity Confidence: " + (result.score || 0) + "%";
        }

        async function openAdmin() {
            const pass = prompt("Enter Admin Password:");
            if(pass === "admin123") {
                refreshAdminTable();
                showStage('admin-panel');
            } else { alert("Access Denied"); }
        }

        async function refreshAdminTable() {
            const res = await fetch('/admin-users');
            const users = await res.json();
            const body = document.getElementById('user-body');
            body.innerHTML = "";
            for(let u in users) {
                body.innerHTML += \`<tr>
                    <td>\${u}</td>
                    <td>\${users[u].metrics.dAvg.toFixed(1)}ms</td>
                    <td>\${users[u].metrics.vAvg.toFixed(2)}</td>
                    <td><button class="del-btn" onclick="deleteUser('\${u}')">Delete</button></td>
                </tr>\`;
            }
        }

        async function deleteUser(user) {
            if(confirm("Delete " + user + "?")) {
                await fetch('/delete-user', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ username: user }) });
                refreshAdminTable();
            }
        }

        async function submitData(type) {
            const isReg = type === 'register';
            const payload = {
                username: document.getElementById(isReg ? 'r-user' : 'l-user').value,
                password: document.getElementById(isReg ? 'r-pass' : 'l-pass').value,
                keyEvents, mouseEvents
            };
            const res = await fetch('/' + type, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload) });
            const result = await res.json();
            alert(result.message + (result.score ? "\\nScore: " + result.score + "%" : ""));
            if(result.success || isReg) logout();
        }
    </script>
</body>
</html>
`;

// --- BACKEND LOGIC ---
function analyze(keys, mouse) {
    let dwells = [];
    for(let i=0; i<keys.length-1; i++) if(keys[i].type==='down' && keys[i+1].type==='up') dwells.push(keys[i+1].t - keys[i].t);
    const dAvg = dwells.length ? dwells.reduce((a,b)=>a+b)/dwells.length : 0;
    let speeds = [];
    if(mouse && mouse.length > 1) {
        for(let i=1; i<mouse.length; i++) {
            const dist = Math.sqrt(Math.pow(mouse[i].x-mouse[i-1].x,2) + Math.pow(mouse[i].y-mouse[i-1].y,2));
            const dt = mouse[i].t - mouse[i-1].t;
            if(dt > 0) speeds.push(dist/dt);
        }
    }
    const vAvg = speeds.length ? speeds.reduce((a,b)=>a+b)/speeds.length : 0;
    return { dAvg, vAvg };
}

app.get('/', (req, res) => res.send(htmlContent));

app.post('/register', (req, res) => {
    const db = loadDB();
    const { username, password, keyEvents, mouseEvents } = req.body;
    db[username] = { password, metrics: analyze(keyEvents, mouseEvents) };
    saveDB(db);
    res.json({ message: "IGRES Profile Registered!" });
});

app.get('/admin-users', (req, res) => res.json(loadDB()));

app.post('/delete-user', (req, res) => {
    const db = loadDB();
    delete db[req.body.username];
    saveDB(db);
    res.json({ success: true });
});

app.post('/live-score', (req, res) => {
    const db = loadDB();
    const user = db[req.body.username];
    if(!user) return res.json({ score: 0 });
    const current = analyze(req.body.keyEvents, []);
    let score = 100 - (Math.abs(user.metrics.dAvg - current.dAvg) / 1.1);
    res.json({ score: Math.max(0, Math.min(100, score.toFixed(0))) });
});

app.post('/login', (req, res) => {
    const db = loadDB();
    const { username, password, keyEvents, mouseEvents } = req.body;
    const user = db[username];
    if(!user || user.password !== password) return res.json({ message: "Invalid Credentials!", success: false });
    const current = analyze(keyEvents, mouseEvents);
    const dDiff = Math.abs(user.metrics.dAvg - current.dAvg);
    const vDiff = Math.abs(user.metrics.vAvg - current.vAvg);
    let score = 100 - (dDiff / 1.1) - (vDiff * 20);
    if(score > 70) res.json({ message: "IGRES Verified", success: true, score: score.toFixed(1) });
    else res.json({ message: "Verification Failed", success: false, score: score.toFixed(1) });
});

app.listen(port, () => console.log(`IGRES Elite: http://localhost:${port}`));