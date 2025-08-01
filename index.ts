import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
  USERS_KV: KVNamespace
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS
app.use('/*', cors())

// HTML Template
const getHTMLPage = () => `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>نظام المستخدمين</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        
        .container {
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.1);
            padding: 40px;
            width: 100%;
            max-width: 400px;
        }
        
        h1 {
            text-align: center;
            color: #333;
            margin-bottom: 30px;
            font-size: 28px;
        }
        
        .tabs {
            display: flex;
            margin-bottom: 30px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        .tab {
            flex: 1;
            padding: 15px;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
            border-bottom: 3px solid transparent;
            color: #666;
            font-weight: 500;
        }
        
        .tab.active {
            color: #667eea;
            border-bottom-color: #667eea;
        }
        
        .form-group {
            margin-bottom: 20px;
        }
        
        label {
            display: block;
            margin-bottom: 8px;
            color: #555;
            font-weight: 500;
        }
        
        input {
            width: 100%;
            padding: 12px 16px;
            border: 2px solid #e0e0e0;
            border-radius: 10px;
            font-size: 16px;
            transition: all 0.3s;
            direction: ltr;
        }
        
        input:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        
        button {
            width: 100%;
            padding: 14px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 10px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
            margin-top: 10px;
        }
        
        button:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
        }
        
        button:active {
            transform: translateY(0);
        }
        
        .message {
            padding: 12px;
            border-radius: 8px;
            margin-top: 20px;
            text-align: center;
            display: none;
        }
        
        .message.success {
            background: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        
        .message.error {
            background: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
        }
        
        .welcome-message {
            text-align: center;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 10px;
            display: none;
        }
        
        .welcome-message h2 {
            color: #667eea;
            margin-bottom: 10px;
        }
        
        .logout-btn {
            background: #dc3545;
            margin-top: 20px;
        }
        
        .logout-btn:hover {
            box-shadow: 0 10px 20px rgba(220, 53, 69, 0.3);
        }
        
        .form-container {
            display: none;
        }
        
        .form-container.active {
            display: block;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>نظام المستخدمين</h1>
        
        <div id="authSection">
            <div class="tabs">
                <div class="tab active" onclick="switchTab('login')">تسجيل الدخول</div>
                <div class="tab" onclick="switchTab('signup')">إنشاء حساب</div>
            </div>
            
            <!-- Login Form -->
            <div id="loginForm" class="form-container active">
                <form onsubmit="handleLogin(event)">
                    <div class="form-group">
                        <label>البريد الإلكتروني</label>
                        <input type="email" id="loginEmail" required placeholder="example@email.com">
                    </div>
                    <div class="form-group">
                        <label>كلمة المرور</label>
                        <input type="password" id="loginPassword" required placeholder="••••••••">
                    </div>
                    <button type="submit">تسجيل الدخول</button>
                </form>
            </div>
            
            <!-- Signup Form -->
            <div id="signupForm" class="form-container">
                <form onsubmit="handleSignup(event)">
                    <div class="form-group">
                        <label>البريد الإلكتروني</label>
                        <input type="email" id="signupEmail" required placeholder="example@email.com">
                    </div>
                    <div class="form-group">
                        <label>كلمة المرور</label>
                        <input type="password" id="signupPassword" required placeholder="••••••••">
                    </div>
                    <button type="submit">إنشاء حساب</button>
                </form>
            </div>
            
            <div id="message" class="message"></div>
        </div>
        
        <!-- Welcome Section -->
        <div id="welcomeSection" class="welcome-message">
            <h2>مرحباً بك!</h2>
            <p id="userEmail"></p>
            <button class="logout-btn" onclick="logout()">تسجيل الخروج</button>
        </div>
    </div>
    
    <script>
        function switchTab(tab) {
            // Update tabs
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelector(\`.tab:nth-child(\${tab === 'login' ? '1' : '2'})\`).classList.add('active');
            
            // Update forms
            document.querySelectorAll('.form-container').forEach(f => f.classList.remove('active'));
            document.getElementById(tab + 'Form').classList.add('active');
            
            // Clear message
            hideMessage();
        }
        
        function showMessage(text, type) {
            const messageEl = document.getElementById('message');
            messageEl.textContent = text;
            messageEl.className = 'message ' + type;
            messageEl.style.display = 'block';
        }
        
        function hideMessage() {
            document.getElementById('message').style.display = 'none';
        }
        
        async function handleSignup(event) {
            event.preventDefault();
            
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            
            try {
                const response = await fetch('/signup', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email, password }),
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    showMessage('تم إنشاء الحساب بنجاح! يمكنك تسجيل الدخول الآن', 'success');
                    setTimeout(() => switchTab('login'), 2000);
                } else {
                    showMessage(data.error || 'حدث خطأ في إنشاء الحساب', 'error');
                }
            } catch (error) {
                showMessage('حدث خطأ في الاتصال', 'error');
            }
        }
        
        async function handleLogin(event) {
            event.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            try {
                const response = await fetch('/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email, password }),
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    // Show welcome message
                    document.getElementById('authSection').style.display = 'none';
                    document.getElementById('welcomeSection').style.display = 'block';
                    document.getElementById('userEmail').textContent = email;
                    
                    // Store in localStorage
                    localStorage.setItem('userEmail', email);
                } else {
                    showMessage(data.error || 'البريد الإلكتروني أو كلمة المرور غير صحيحة', 'error');
                }
            } catch (error) {
                showMessage('حدث خطأ في الاتصال', 'error');
            }
        }
        
        function logout() {
            localStorage.removeItem('userEmail');
            document.getElementById('authSection').style.display = 'block';
            document.getElementById('welcomeSection').style.display = 'none';
            
            // Clear forms
            document.getElementById('loginEmail').value = '';
            document.getElementById('loginPassword').value = '';
            document.getElementById('signupEmail').value = '';
            document.getElementById('signupPassword').value = '';
            
            hideMessage();
        }
        
        // Check if user is logged in
        window.onload = function() {
            const userEmail = localStorage.getItem('userEmail');
            if (userEmail) {
                document.getElementById('authSection').style.display = 'none';
                document.getElementById('welcomeSection').style.display = 'block';
                document.getElementById('userEmail').textContent = userEmail;
            }
        }
    </script>
</body>
</html>
`;

// Simple hash function for password (in production, use proper crypto library)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Routes
app.get('/', (c) => {
  return c.html(getHTMLPage())
})

app.post('/signup', async (c) => {
  try {
    const { email, password } = await c.req.json()
    
    if (!email || !password) {
      return c.json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' }, 400)
    }
    
    // Check if user already exists
    const existingUser = await c.env.USERS_KV.get(`user:${email}`)
    if (existingUser) {
      return c.json({ error: 'هذا البريد الإلكتروني مسجل بالفعل' }, 400)
    }
    
    // Hash password and store user
    const hashedPassword = await hashPassword(password)
    const user = {
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    }
    
    await c.env.USERS_KV.put(`user:${email}`, JSON.stringify(user))
    
    return c.json({ success: true, message: 'تم إنشاء الحساب بنجاح' })
  } catch (error) {
    return c.json({ error: 'حدث خطأ في إنشاء الحساب' }, 500)
  }
})

app.post('/login', async (c) => {
  try {
    const { email, password } = await c.req.json()
    
    if (!email || !password) {
      return c.json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' }, 400)
    }
    
    // Get user from KV
    const userData = await c.env.USERS_KV.get(`user:${email}`)
    if (!userData) {
      return c.json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' }, 401)
    }
    
    const user = JSON.parse(userData)
    const hashedPassword = await hashPassword(password)
    
    if (user.password !== hashedPassword) {
      return c.json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' }, 401)
    }
    
    return c.json({ success: true, email: user.email })
  } catch (error) {
    return c.json({ error: 'حدث خطأ في تسجيل الدخول' }, 500)
  }
})

app.get('/users', async (c) => {
  try {
    // Simple admin check - in production, use proper authentication
    const adminKey = c.req.header('X-Admin-Key')
    if (adminKey !== 'admin-secret-key') {
      return c.json({ error: 'غير مصرح' }, 403)
    }
    
    // List all users
    const list = await c.env.USERS_KV.list({ prefix: 'user:' })
    const users = []
    
    for (const key of list.keys) {
      const userData = await c.env.USERS_KV.get(key.name)
      if (userData) {
        const user = JSON.parse(userData)
        users.push({
          email: user.email,
          createdAt: user.createdAt
        })
      }
    }
    
    return c.json({ users })
  } catch (error) {
    return c.json({ error: 'حدث خطأ في جلب المستخدمين' }, 500)
  }
})

export default app