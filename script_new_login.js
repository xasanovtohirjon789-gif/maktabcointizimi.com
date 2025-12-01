document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    let isAdminLogin = (username === 'ToHa_012' && password === 'tox1c___');
    
    try {
        let response;
        let serverWorking = false;
        
        if (isAdminLogin) {
            try {
                response = await fetch('/api/auth/admin-login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password }),
                    timeout: 3000
                });
                serverWorking = response.ok;
            } catch (err) {
                serverWorking = false;
            }
        } else {
            try {
                response = await fetch('/api/auth/director-login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password }),
                    timeout: 3000
                });
                serverWorking = response.ok;
            } catch (err) {
                serverWorking = false;
            }
        }
        
        if (serverWorking && response.ok) {
            const result = await response.json();
            
            if (result.success) {
                authToken = result.token;
                localStorage.setItem('authToken', authToken);
                
                currentUser = {
                    role: result.role,
                    username: result.username,
                    school: result.school
                };
                
                document.getElementById('loginScreen').classList.remove('active');
                
                if (result.role === 'admin') {
                    document.getElementById('adminPanel').style.display = 'block';
                    document.getElementById('adminPanel').classList.add('active');
                    await loadDataFromServer();
                    showAdminDashboard();
                } else {
                    document.getElementById('directorPanel').classList.add('active');
                    await loadDataFromServer();
                    showDashboard();
                }
                return;
            }
        }
        
        if (isAdminLogin) {
            authToken = 'local_admin_token';
            localStorage.setItem('authToken', authToken);
            
            currentUser = {
                role: 'admin',
                username: 'ToHa_012'
            };
            
            loadData();
            
            document.getElementById('loginScreen').classList.remove('active');
            document.getElementById('adminPanel').style.display = 'block';
            document.getElementById('adminPanel').classList.add('active');
            showAdminDashboard();
        } else {
            document.getElementById('loginError').textContent = 'Login yoki parol noto\'g\'ri!';
            alert('Login yoki parol noto\'g\'ri!');
        }
    } catch (err) {
        console.error('Login error:', err);
        
        if (isAdminLogin) {
            authToken = 'local_admin_token';
            localStorage.setItem('authToken', authToken);
            
            currentUser = {
                role: 'admin',
                username: 'ToHa_012'
            };
            
            loadData();
            
            document.getElementById('loginScreen').classList.remove('active');
            document.getElementById('adminPanel').style.display = 'block';
            document.getElementById('adminPanel').classList.add('active');
            showAdminDashboard();
        } else {
            document.getElementById('loginError').textContent = 'Login yoki parol noto\'g\'ri!';
            alert('Login yoki parol noto\'g\'ri!');
        }
    }
});
