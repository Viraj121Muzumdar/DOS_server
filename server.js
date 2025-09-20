const express = require('express');
const app = express();
const port = 3002;

// Middleware to parse form data
app.use(express.urlencoded({ extended: true }));

// Global variables
let requestCount = 0;
const CRASH_AT = 10;
let currentUser = null;

// Simple user database
const users = {
    "admin": "password123",
    "user1": "pass1",
    "test": "test"
};

// Request counter middleware
app.use((req, res, next) => {
    requestCount++;
    console.log(`Request #${requestCount}: ${req.method} ${req.path}`);
    
    // Crash on flood
    if (requestCount >= CRASH_AT) {
        console.log("💥 CRASHING! HTTP Flood detected");
        process.exit(1); // Immediate hard crash
    }
    
    next();
});

// Routes
app.get('/', (req, res) => {
    if (currentUser) {
        res.redirect('/dashboard');
    } else {
        res.send(loginPage());
    }
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    if (users[username] && users[username] === password) {
        currentUser = username;
        res.redirect('/dashboard');
    } else {
        res.send(loginPage('Invalid credentials'));
    }
});

app.get('/dashboard', (req, res) => {
    if (!currentUser) {
        res.redirect('/');
        return;
    }
    
    res.send(dashboardPage());
});

app.get('/logout', (req, res) => {
    currentUser = null;
    res.redirect('/');
});

app.get('/api/health', (req, res) => {
    res.send('OK');
});

// HTML templates
function loginPage(error = '') {
    const errorHtml = error ? `<div style="color: red; padding: 10px; background: #ffeeee; border-radius: 5px; margin: 10px 0;">${error}</div>` : '';
    
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Fakebook Login</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                background: linear-gradient(135deg, #74ebd5 0%, #9face6 100%);
                margin: 0;
                padding: 0;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
            }
            .login-container {
                background: white;
                padding: 30px;
                border-radius: 15px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                width: 350px;
                text-align: center;
            }
            .logo {
                color: #1877f2;
                font-size: 36px;
                font-weight: bold;
                margin-bottom: 20px;
            }
            input {
                width: 100%;
                padding: 12px;
                margin: 8px 0;
                border: 1px solid #ddd;
                border-radius: 5px;
                box-sizing: border-box;
                font-size: 16px;
            }
            button {
                background: #1877f2;
                color: white;
                border: none;
                padding: 12px;
                width: 100%;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                font-weight: bold;
                margin-top: 10px;
            }
            button:hover {
                background: #166fe5;
            }
            .demo {
                margin-top: 20px;
                padding: 15px;
                background: #f0f2f5;
                border-radius: 5px;
                font-size: 14px;
                color: #65676b;
            }
        </style>
    </head>
    <body>
        <div class="login-container">
            <div class="logo">fakebook</div>
            <h2>Welcome to Fakebook</h2>
            <form method="POST" action="/login">
                <input type="text" name="username" placeholder="Username" required>
                <input type="password" name="password" placeholder="Password" required>
                <button type="submit">Log In</button>
            </form>
            ${errorHtml}
            <div class="demo">
                <p><strong>Demo Accounts:</strong></p>
                <p>admin / password123</p>
                <p>user1 / pass1</p>
                <p>test / test</p>
                <p>Requests: ${requestCount}/${CRASH_AT}</p>
            </div>
        </div>
    </body>
    </html>
    `;
}

function dashboardPage() {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Fakebook Dashboard</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
                background: #f0f2f5;
            }
            .header {
                background: #1877f2;
                color: white;
                padding: 15px 30px;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            .logo {
                font-size: 28px;
                font-weight: bold;
            }
            .user-info {
                display: flex;
                align-items: center;
                gap: 15px;
            }
            .logout {
                color: white;
                text-decoration: none;
                padding: 8px 15px;
                background: rgba(255,255,255,0.2);
                border-radius: 5px;
            }
            .container {
                max-width: 1000px;
                margin: 20px auto;
                padding: 0 20px;
            }
            .welcome {
                background: white;
                padding: 25px;
                border-radius: 10px;
                box-shadow: 0 2px 5px rgba(0,0,0,0.1);
                margin-bottom: 20px;
            }
            .stats {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 20px;
                margin-bottom: 20px;
            }
            .stat-box {
                background: white;
                padding: 20px;
                border-radius: 10px;
                box-shadow: 0 2px 5px rgba(0,0,0,0.1);
                text-align: center;
            }
            .stat-number {
                font-size: 24px;
                font-weight: bold;
                color: #1877f2;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <div class="logo">fakebook</div>
            <div class="user-info">
                <span>Welcome, ${currentUser}!</span>
                <a href="/logout" class="logout">Logout</a>
            </div>
        </div>
        
        <div class="container">
            <div class="welcome">
                <h1>Welcome to Your Fakebook Dashboard</h1>
                <p>This is a vulnerable server for testing HTTP flood attacks.</p>
            </div>
            
            <div class="stats">
                <div class="stat-box">
                    <div class="stat-number">${requestCount}</div>
                    <div>Total Requests</div>
                </div>
                <div class="stat-box">
                    <div class="stat-number">${CRASH_AT - requestCount}</div>
                    <div>Requests Until Crash</div>
                </div>
            </div>
            
            <div class="welcome">
                <h2>About This Server</h2>
                <p>This server will crash after ${CRASH_AT} HTTP requests.</p>
                <p>Use this for educational purposes only to understand DoS vulnerabilities.</p>
            </div>
        </div>
    </body>
    </html>
    `;
}

// Start server
app.listen(port, '0.0.0.0', () => {
    console.log(`🚀 Vulnerable Fakebook server running on http://localhost:${port}`);
    console.log(`💥 Will crash after ${CRASH_AT} requests`);
    console.log('📊 Open in browser: http://localhost:8080');
});