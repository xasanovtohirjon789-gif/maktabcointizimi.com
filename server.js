const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const port = process.env.PORT || 8000;
const dataDir = path.join(__dirname, 'data');
const JWT_SECRET = 'maktab_secret_key_2025';

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

app.use(cors());
app.use(express.json());

// Admin credentials
const ADMIN = {
    username: 'ToHa_012',
    password: 'tox1c___',
    role: 'admin'
};

function getDirectorDataFile(directorUsername) {
    return path.join(dataDir, `director_${directorUsername}.json`);
}

function getDirectorData(directorUsername) {
    const file = getDirectorDataFile(directorUsername);
    if (fs.existsSync(file)) {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
    return {
        directors: [],
        teachers: [],
        students: [],
        classes: [],
        classTeachers: {},
        classStudents: {},
        studentCoins: {},
        schoolImages: {},
        classImages: {},
        classHomeroom: {},
        attendance: {},
        coinHistory: [],
        schoolExpiry: {},
        schoolStats: {},
        userActivity: []
    };
}

function saveDirectorData(directorUsername, data) {
    const file = getDirectorDataFile(directorUsername);
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function generateToken(username, role) {
    return jwt.sign({ username, role }, JWT_SECRET, { expiresIn: '7d' });
}

function verifyToken(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Token talab qilinadi' });
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ error: 'Token yaroqsiz' });
    }
}

// AUTH ENDPOINTS
app.post('/api/auth/admin-login', (req, res) => {
    const { username, password } = req.body;
    if (username === ADMIN.username && password === ADMIN.password) {
        const token = generateToken(username, 'admin');
        return res.json({
            success: true,
            token,
            role: 'admin',
            username
        });
    }
    res.status(401).json({ error: 'Admin login yaroqsiz' });
});

app.post('/api/auth/director-login', (req, res) => {
    const { username, password } = req.body;
    
    // Check all director data files
    const dataPath = path.join(dataDir, `director_${username}.json`);
    if (!fs.existsSync(dataPath)) {
        return res.status(401).json({ error: 'Login yoki parol noto\'g\'ri' });
    }
    
    try {
        const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        const director = data.directors?.find(d => d.username === username && d.password === password);
        
        if (!director) {
            return res.status(401).json({ error: 'Login yoki parol noto\'g\'ri' });
        }
        
        const token = generateToken(username, 'director');
        res.json({
            success: true,
            token,
            role: 'director',
            username,
            school: director.school
        });
    } catch (err) {
        res.status(500).json({ error: 'Server xatosi' });
    }
});

// ADD DIRECTOR (Admin only)
app.post('/api/admin/add-director', verifyToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Faqat admin qo\'shishi mumkin' });
    }
    
    const { username, password, school, expiryDays } = req.body;
    
    // Check if director already exists
    const dataPath = path.join(dataDir, `director_${username}.json`);
    let data;
    
    if (fs.existsSync(dataPath)) {
        data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        if (data.directors?.some(d => d.username === username)) {
            return res.status(400).json({ error: 'Bu director allaqachon mavjud' });
        }
    } else {
        data = {
            directors: [],
            teachers: [],
            students: [],
            classes: [],
            classTeachers: {},
            classStudents: {},
            studentCoins: {},
            schoolImages: {},
            classImages: {},
            classHomeroom: {},
            attendance: {},
            coinHistory: [],
            schoolExpiry: {},
            schoolStats: {},
            userActivity: []
        };
    }
    
    // Add director
    data.directors.push({
        username,
        password,
        school,
        created: new Date().toISOString()
    });
    
    // Set expiry
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + parseInt(expiryDays));
    data.schoolExpiry[school] = expiryDate.toISOString().slice(0, 10);
    
    // Save
    saveDirectorData(username, data);
    
    res.json({
        success: true,
        message: 'Direktor qo\'shildi',
        username,
        school
    });
});

// GET DIRECTOR DATA
app.get('/api/data', verifyToken, (req, res) => {
    const data = getDirectorData(req.user.username);
    res.json(data);
});

// UPDATE DIRECTOR DATA
app.put('/api/data', verifyToken, (req, res) => {
    const data = req.body;
    saveDirectorData(req.user.username, data);
    res.json({ success: true, message: 'Ma\'lumot saqlandi' });
});

// STATIC FILES
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
    console.log(`🚀 Server ishlamoqda: http://localhost:${port}`);
    console.log(`Admin: ToHa_012 / tox1c___`);
});
