document.addEventListener('DOMContentLoaded', () => {

    // ===== ELEMENTS =====
    const authScreen = document.getElementById('authScreen');
    const dashboard = document.getElementById('dashboard');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const emailInput = document.getElementById('email');
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const authMessage = document.getElementById('authMessage');
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');
    const sectionTitle = document.getElementById('sectionTitle');
    const courseList = document.getElementById('courseList');
    const noteCourse = document.getElementById('noteCourse');
    const notesArea = document.getElementById('notesArea');
    const saveNotes = document.getElementById('saveNotes');
    const savedNotes = document.getElementById('savedNotes');
    const quizQuestions = document.getElementById('quizQuestions');
    const submitQuiz = document.getElementById('submitQuiz');
    const quizScore = document.getElementById('quizScore');
    const timerDisplay = document.getElementById('timerDisplay');
    const startTimer = document.getElementById('startTimer');
    const pauseTimer = document.getElementById('pauseTimer');
    const resetTimer = document.getElementById('resetTimer');
    const timerStatus = document.getElementById('timerStatus');
    const quoteDisplay = document.getElementById('quoteDisplay');
    const previewImg = document.getElementById('previewImg');
    const imageUpload = document.getElementById('imageUpload');
    const uploadImgBtn = document.getElementById('uploadImgBtn');
    const profileEmail = document.getElementById('profileEmail');
    const updateEmail = document.getElementById('updateEmail');
    const currentUsername = document.getElementById('currentUsername');
    const notificationList = document.getElementById('notificationList');

    // ===== STORAGE =====
    let users = JSON.parse(localStorage.getItem('learnFlowUsers')) || {};
    let currentUser = null;

    // ===== TIMER =====
    let timerInterval = null;
    let timeLeft = 25 * 60;
    let isFocus = true;

    // ===== RANDOM COURSES (FIXED) =====
    const courses = [
        { id: 'c1', name: 'Web Development Basics', desc: 'HTML, CSS, JavaScript fundamentals' },
        { id: 'c2', name: 'Python Programming', desc: 'Core Python with logic building' },
        { id: 'c3', name: 'Data Structures', desc: 'Stacks, queues, linked lists' },
        { id: 'c4', name: 'Machine Learning Intro', desc: 'Basics of ML and data science' },
        { id: 'c5', name: 'UI/UX Design', desc: 'Design principles and tools' }
    ];

    // ===== QUIZ BANK =====
    const quizBank = [
        { q: "What is HTML?", options: ["Language", "Browser", "OS", "Server"], answer: 0 },
        { q: "CSS is used for?", options: ["Logic", "Styling", "Database", "Hosting"], answer: 1 },
        { q: "JS stands for?", options: ["Java Source", "JavaScript", "JSON", "JVM"], answer: 1 },
        { q: "Python is?", options: ["Compiled", "Interpreted", "Markup", "Binary"], answer: 1 },
        { q: "React is a?", options: ["Framework", "Library", "Database", "OS"], answer: 1 }
    ];

    // ===== NAVIGATION =====
    navItems.forEach(item => {
        item.onclick = () => {
            navItems.forEach(i => i.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            item.classList.add('active');
            document.getElementById(item.dataset.section).classList.add('active');
            sectionTitle.textContent = item.textContent.trim();
        };
    });

    // ===== AUTH =====
    loginBtn.onclick = () => {
        const u = usernameInput.value.trim();
        const p = passwordInput.value;
        if (users[u] && users[u].password === p) {
            currentUser = u;
            authScreen.classList.add('hidden');
            dashboard.classList.remove('hidden');
            currentUsername.textContent = u;
            loadUserData();
            fetchQuote();
            addNotification('Welcome back!');
        } else {
            authMessage.textContent = 'Invalid credentials';
        }
    };

    signupBtn.onclick = () => {
        const u = usernameInput.value.trim();
        const p = passwordInput.value;
        const e = emailInput.value.trim();
        if (!u || !p || !e || users[u]) {
            authMessage.textContent = 'Signup failed';
            return;
        }
        users[u] = { password: p, email: e, enrolledCourses: [], notes: {}, profileImg: '' };
        localStorage.setItem('learnFlowUsers', JSON.stringify(users));
        authMessage.textContent = 'Signup successful! Login now.';
    };

    document.getElementById('logoutBtn').onclick = () => location.reload();

    // ===== LOAD USER DATA =====
    function loadUserData() {
        const data = users[currentUser];

        // Courses
        courseList.innerHTML = '';
        courses.forEach(course => {
            const enrolled = data.enrolledCourses.includes(course.id);
            const li = document.createElement('li');
            li.className = 'course-item';
            li.innerHTML = `
                <div>
                    <strong>${course.name}</strong>
                    <p>${course.desc}</p>
                </div>
                <button ${enrolled ? 'disabled style="background:#10b981"' : ''} 
                    onclick="enroll('${course.id}')">
                    ${enrolled ? 'Enrolled ✓' : 'Enroll'}
                </button>
            `;
            courseList.appendChild(li);
        });

        // Notes Dropdown
        noteCourse.innerHTML = '<option value="">Select Course</option>';
        data.enrolledCourses.forEach(id => {
            const c = courses.find(x => x.id === id);
            if (c) {
                const opt = document.createElement('option');
                opt.value = id;
                opt.textContent = c.name;
                noteCourse.appendChild(opt);
            }
        });

        // Saved Notes (FIXED)
        savedNotes.innerHTML = '';
        Object.keys(data.notes).forEach(id => {
            if (data.notes[id]) {
                const c = courses.find(x => x.id === id);
                const div = document.createElement('div');
                div.className = 'saved-note';
                div.innerHTML = `<strong>${c.name}</strong><p>${data.notes[id]}</p>`;
                savedNotes.appendChild(div);
            }
        });

        previewImg.src = data.profileImg || 'https://via.placeholder.com/150';
        profileEmail.value = data.email;
    }

    // ===== ENROLL =====
    window.enroll = id => {
        const data = users[currentUser];
        if (!data.enrolledCourses.includes(id)) {
            data.enrolledCourses.push(id);
            localStorage.setItem('learnFlowUsers', JSON.stringify(users));
            loadUserData();
            addNotification('Course enrolled!');
        }
    };

    // ===== NOTES =====
    noteCourse.onchange = () => {
        notesArea.value = users[currentUser].notes[noteCourse.value] || '';
    };

    saveNotes.onclick = () => {
        const id = noteCourse.value;
        if (!id) return;
        users[currentUser].notes[id] = notesArea.value.trim();
        localStorage.setItem('learnFlowUsers', JSON.stringify(users));
        loadUserData();
        addNotification('Notes saved!');
    };

    // ===== QUIZ (FIXED SCORE) =====
    function loadQuiz() {
        quizQuestions.innerHTML = '';
        quizScore.textContent = '';
        const selected = [...quizBank].sort(() => 0.5 - Math.random()).slice(0, 3);
        selected.forEach((q, i) => {
            const div = document.createElement('div');
            div.className = 'quiz-question';
            div.dataset.answer = q.answer;
            div.innerHTML = `
                <p><strong>Q${i + 1}: ${q.q}</strong></p>
                ${q.options.map((o, j) =>
                    `<label><input type="radio" name="q${i}" value="${j}"> ${o}</label>`
                ).join('')}
            `;
            quizQuestions.appendChild(div);
        });
    }

    submitQuiz.onclick = () => {
        let score = 0;
        document.querySelectorAll('.quiz-question').forEach((q, i) => {
            const sel = q.querySelector(`input[name="q${i}"]:checked`);
            if (sel && Number(sel.value) === Number(q.dataset.answer)) score++;
        });
        quizScore.textContent = `Your Score: ${score} / 3`;
        addNotification(`Quiz completed: ${score}/3`);
    };

    loadQuiz();

    // ===== TIMER =====
    function updateTimer() {
        timerDisplay.textContent =
            String(Math.floor(timeLeft / 60)).padStart(2, '0') + ':' +
            String(timeLeft % 60).padStart(2, '0');
    }

    startTimer.onclick = () => {
        if (timerInterval) return;
        timerInterval = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateTimer();
            } else {
                clearInterval(timerInterval);
                timerInterval = null;
            }
        }, 1000);
    };

    pauseTimer.onclick = () => {
        clearInterval(timerInterval);
        timerInterval = null;
    };

    resetTimer.onclick = () => {
        clearInterval(timerInterval);
        timerInterval = null;
        timeLeft = 25 * 60;
        updateTimer();
    };

    updateTimer();

    // ===== PROFILE =====
    uploadImgBtn.onclick = () => {
        const file = imageUpload.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = e => {
            users[currentUser].profileImg = e.target.result;
            localStorage.setItem('learnFlowUsers', JSON.stringify(users));
            previewImg.src = e.target.result;
            addNotification('Profile photo updated!');
        };
        reader.readAsDataURL(file);
    };

    updateEmail.onclick = () => {
        users[currentUser].email = profileEmail.value;
        localStorage.setItem('learnFlowUsers', JSON.stringify(users));
        addNotification('Email updated!');
    };

    // ===== QUOTE =====
    async function fetchQuote() {
        try {
            const res = await fetch('https://api.quotable.io/random');
            const data = await res.json();
            quoteDisplay.innerHTML = `"${data.content}" — ${data.author}`;
        } catch {
            quoteDisplay.textContent = 'Keep learning!';
        }
    }

    // ===== NOTIFICATION =====
    function addNotification(msg) {
        const li = document.createElement('li');
        li.textContent = msg;
        notificationList.prepend(li);
    }

});
