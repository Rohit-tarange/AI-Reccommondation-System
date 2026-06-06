
const State = {
    user: null,
    isAdmin: false,
    currentView: 'home', 
    academicData: null,
    recommendations: null
};

// API Base URL
const API_BASE = 'http://127.0.0.1:5000/api';

// Persistence helpers (using session storage for the current user)
const Storage = {
    saveUserSession: (user) => {
        sessionStorage.setItem('edu_current_user', JSON.stringify(user));
    },
    getUserSession: () => {
        return JSON.parse(sessionStorage.getItem('edu_current_user'));
    },
    clearSession: () => {
        sessionStorage.removeItem('edu_current_user');
    }
};

const UI = {
    render: (view) => {
        State.currentView = view;
        const root = document.getElementById('app-root');
        root.innerHTML = ''; // Clear current view
        
        switch(view) {
            case 'home':
                UI.renderHome();
                break;
            case 'login':
                UI.renderLogin();
                break;
            case 'register':
                UI.renderRegister();
                break;
            case 'profile':
                UI.renderProfile();
                break;
            case 'results':
                UI.renderResults();
                break;
            case 'admin':
                UI.renderAdmin();
                break;
        }
        UI.updateNav();
        lucide.createIcons();
    },

    updateNav: () => {
        const navLinks = document.getElementById('nav-links');
        if (!State.user) {
            navLinks.innerHTML = `
                <a href="#" onclick="UI.render('login')" style="color: var(--text); text-decoration: none;">Login</a>
                <button class="btn btn-primary" onclick="UI.render('register')">Get Started</button>
            `;
        } else {
            navLinks.innerHTML = `
                <span style="color: var(--text-muted)">Welcome, ${State.user.name}</span>
                <a href="#" onclick="UI.logout()" style="color: var(--text-muted); text-decoration: none;">Logout</a>
            `;
        }
    },

    renderHome: () => {
        const root = document.getElementById('app-root');
        root.innerHTML = `
            <div style="text-align: center; padding: 4rem 1rem;">
                <h1 style="font-size: 3.5rem; margin-bottom: 1.5rem;">Shape Your <span style="color: var(--primary)">Future</span> with AI</h1>
                <p class="muted" style="font-size: 1.2rem; max-width: 600px; margin: 0 auto 2.5rem auto;">
                    EduPath AI analyzes your academic performance and interests to recommend the perfect courses and career paths tailored just for you.
                </p>
                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button class="btn btn-primary" onclick="UI.render('register')">Start Your Journey</button>
                    <button class="btn btn-secondary" onclick="UI.render('login')">View Recommendations</button>
                </div>
                
                <div style="margin-top: 5rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 2rem;">
                    <div class="glass" style="padding: 2rem; text-align: left;">
                        <i data-lucide="brain-circuit" style="color: var(--primary); margin-bottom: 1rem;"></i>
                        <h3>AI Analysis</h3>
                        <p class="muted">Precision mapping of your skills to industry demands.</p>
                    </div>
                    <div class="glass" style="padding: 2rem; text-align: left;">
                        <i data-lucide="trending-up" style="color: var(--secondary); margin-bottom: 1rem;"></i>
                        <h3>Career Growth</h3>
                        <p class="muted">Discover paths with high growth potential and stability.</p>
                    </div>
                    <div class="glass" style="padding: 2rem; text-align: left;">
                        <i data-lucide="book-open" style="color: var(--accent); margin-bottom: 1rem;"></i>
                        <h3>Course Discovery</h3>
                        <p class="muted">Top-tier course suggestions from global institutions.</p>
                    </div>
                </div>
            </div>
        `;
    },

    renderLogin: () => {
        const root = document.getElementById('app-root');
        root.innerHTML = `
            <div class="glass fade-in" style="max-width: 450px; margin: 4rem auto; padding: 3rem;">
                <h2 style="text-align: center; margin-bottom: 2rem;">Welcome Back</h2>
                <form id="login-form" onsubmit="UI.handleLogin(event)">
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" id="login-email" required placeholder="john@example.com">
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="login-pass" required placeholder="••••••••">
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 1rem;">
                        Login <i data-lucide="arrow-right"></i>
                    </button>
                    <p style="text-align: center; margin-top: 1.5rem; color: var(--text-muted); font-size: 0.9rem;">
                        Don't have an account? <a href="#" onclick="UI.render('register')" style="color: var(--primary);">Register here</a>
                    </p>
                </form>
            </div>
        `;
    },

    renderRegister: () => {
        const root = document.getElementById('app-root');
        root.innerHTML = `
            <div class="glass fade-in" style="max-width: 500px; margin: 2rem auto; padding: 3rem;">
                <h2 style="text-align: center; margin-bottom: 2rem;">Create Account</h2>
                <form id="register-form" onsubmit="UI.handleRegister(event)">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="reg-name" required placeholder="John Doe">
                    </div>
                    <div class="form-group">
                        <label>Age</label>
                        <input type="number" id="reg-age" required placeholder="18">
                    </div>
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" id="reg-email" required placeholder="john@example.com">
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="reg-pass" required placeholder="••••••••">
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 1rem;">
                        Register <i data-lucide="user-plus"></i>
                    </button>
                    <p style="text-align: center; margin-top: 1.5rem; color: var(--text-muted); font-size: 0.9rem;">
                        Already have an account? <a href="#" onclick="UI.render('login')" style="color: var(--primary);">Login here</a>
                    </p>
                </form>
            </div>
        `;
    },

    handleRegister: async (e) => {
        e.preventDefault();
        const user = {
            name: document.getElementById('reg-name').value,
            age: document.getElementById('reg-age').value,
            email: document.getElementById('reg-email').value,
            password: document.getElementById('reg-pass').value,
            academic: null
        };

        try {
            const response = await fetch(`${API_BASE}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(user)
            });
            const data = await response.json();
            
            if (response.ok) {
                alert('Registration successful! Please login.');
                UI.render('login');
            } else {
                alert(data.error || 'Registration failed');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Server error. Make sure the backend is running.');
        }
    },

    renderProfile: () => {
        const root = document.getElementById('app-root');
        root.innerHTML = `
            <div class="fade-in" style="max-width: 800px; margin: 0 auto;">
                <h2 style="margin-bottom: 2rem;">Student Profile & Academic Details</h2>
                <div class="glass" style="padding: 2.5rem; margin-bottom: 2rem;">
                    <h3 style="margin-bottom: 1.5rem; font-size: 1.2rem; background: none; -webkit-text-fill-color: var(--text);">
                        <i data-lucide="book-open" style="vertical-align: middle; margin-right: 0.5rem; color: var(--primary);"></i>
                        Academic Performance (Marks Out of 100)
                    </h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
                        <div class="form-group">
                            <label>Mathematics</label>
                            <input type="number" id="marks-math" min="0" max="100" placeholder="e.g. 85">
                        </div>
                        <div class="form-group">
                            <label>Physics / Science</label>
                            <input type="number" id="marks-science" min="0" max="100" placeholder="e.g. 80">
                        </div>
                        <div class="form-group">
                            <label>Computer Science / IT</label>
                            <input type="number" id="marks-cs" min="0" max="100" placeholder="e.g. 90">
                        </div>
                        <div class="form-group">
                            <label>English / Languages</label>
                            <input type="number" id="marks-lang" min="0" max="100" placeholder="e.g. 75">
                        </div>
                        <div class="form-group">
                            <label>Biology / Medical Science</label>
                            <input type="number" id="marks-bio" min="0" max="100" placeholder="e.g. 88">
                        </div>
                    </div>
                </div>

                <div class="glass" style="padding: 2.5rem; margin-bottom: 2rem;">
                    <h3 style="margin-bottom: 1.5rem; font-size: 1.2rem; background: none; -webkit-text-fill-color: var(--text);">
                        <i data-lucide="heart" style="vertical-align: middle; margin-right: 0.5rem; color: var(--secondary);"></i>
                        Areas of Interest
                    </h3>
                    <p class="muted" style="margin-bottom: 1.5rem;">Select all that apply to you:</p>
                    <div id="interests-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem;">
                        ${['Programming', 'Design', 'Networking', 'Artificial Intelligence', 'Data Science', 'Cyber Security', 'Robotics', 'Management', 'Medical Science'].map(interest => `
                            <div class="interest-card" onclick="this.classList.toggle('selected')" data-value="${interest}" style="padding: 1rem; border-radius: 12px; background: rgba(255,255,255,0.05); border: 1px solid var(--border); cursor: pointer; transition: var(--transition); display: flex; align-items: center; gap: 0.5rem;">
                                <div class="checkbox" style="width: 20px; height: 20px; border: 2px solid var(--border); border-radius: 4px; display: flex; align-items: center; justify-content: center;">
                                    <i data-lucide="check" style="width: 14px; height: 14px; display: none;"></i>
                                </div>
                                <span>${interest}</span>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="form-group" style="margin-top: 1.5rem;">
                        <label>Other Interest (Type it here)</label>
                        <input type="text" id="custom-interest" placeholder="e.g. Astrophysics, Creative Writing">
                    </div>
                </div>

                <div style="display: flex; justify-content: flex-end; gap: 1rem; margin-bottom: 4rem;">
                    <button class="btn btn-secondary" onclick="UI.render('home')">Cancel</button>
                    <button class="btn btn-primary" onclick="UI.handleProfileSubmit()">
                        Generate Recommendations <i data-lucide="sparkles"></i>
                    </button>
                </div>
            </div>
            <style>
                .interest-card.selected {
                    background: rgba(99, 102, 241, 0.15) !important;
                    border-color: var(--primary) !important;
                }
                .interest-card.selected .checkbox {
                    background: var(--primary);
                    border-color: var(--primary);
                }
                .interest-card.selected i {
                    display: block !important;
                }
            </style>
        `;
    },

    handleProfileSubmit: async () => {
        const mathInput = document.getElementById('marks-math').value;
        const scienceInput = document.getElementById('marks-science').value;
        const csInput = document.getElementById('marks-cs').value;
        const langInput = document.getElementById('marks-lang').value;
        const bioInput = document.getElementById('marks-bio').value;

        if (mathInput === '' && scienceInput === '' && csInput === '' && langInput === '' && bioInput === '') {
            alert('Please enter your marks before generating recommendations. Academic performance is required.');
            return;
        }

        const marks = {
            math: parseInt(mathInput) || 0,
            science: parseInt(scienceInput) || 0,
            cs: parseInt(csInput) || 0,
            lang: parseInt(langInput) || 0,
            bio: parseInt(bioInput) || 0,
        };

        // Form Validation for Marks
        for (const [subject, mark] of Object.entries(marks)) {
            if (mark > 100) {
                alert(`Please enter marks out of 100. You entered ${mark}.`);
                return;
            }
        }

        let selectedInterests = Array.from(document.querySelectorAll('.interest-card.selected'))
            .map(card => card.dataset.value);
            
        const customInterest = document.getElementById('custom-interest').value.trim();
        if (customInterest) {
            // Split by comma in case they entered multiple, then clean them up
            const customArray = customInterest.split(',').map(item => item.trim()).filter(item => item);
            selectedInterests = [...selectedInterests, ...customArray];
        }

        if (selectedInterests.length === 0) {
            alert('Please select or type at least one interest area.');
            return;
        }

        const academicData = { marks, interests: selectedInterests };

        try {
            const response = await fetch(`${API_BASE}/profile/update`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: State.user.email,
                    academic: academicData
                })
            });
            const data = await response.json();

            if (response.ok) {
                State.academicData = academicData;
                State.recommendations = data.recommendations;
                State.user.academic = academicData;
                Storage.saveUserSession(State.user);
                UI.render('results');
            } else {
                alert(data.error || 'Failed to update profile');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Server error');
        }
    },

    generateRecommendations: () => {
        const { marks, interests } = State.academicData;
        const recs = [];
        const careers = [];

        // Logic based on marks
        if (marks.math > 75 || marks.cs > 80) {
            recs.push({ title: 'Computer Science & Engineering', provider: 'MIT / Stanford via Coursera', icon: 'code' });
            recs.push({ title: 'Data Science Specialization', provider: 'IBM / Google', icon: 'bar-chart' });
            careers.push('Software Engineer', 'Data Scientist', 'AI Researcher');
        }

        if (marks.science > 75) {
            recs.push({ title: 'Biotechnology & Research', provider: 'Johns Hopkins University', icon: 'microscope' });
            careers.push('Research Scientist', 'Lab Technician');
        }

        // Logic based on interests
        if (interests.includes('Artificial Intelligence')) {
            recs.push({ title: 'AI & Machine Learning Boot Camp', provider: 'DeepLearning.AI', icon: 'brain' });
            careers.push('AI Engineer', 'ML Specialist');
        }

        if (interests.includes('Design')) {
            recs.push({ title: 'UI/UX Design Masterclass', provider: 'Google Design', icon: 'palette' });
            careers.push('Product Designer', 'UX Researcher');
        }

        if (interests.includes('Networking') || interests.includes('Cyber Security')) {
            recs.push({ title: 'Cybersecurity Analyst Professional Certificate', provider: 'IBM', icon: 'shield' });
            careers.push('Security Analyst', 'Network Administrator');
        }

        if (interests.includes('Management')) {
            recs.push({ title: 'Project Management Professional (PMP)', provider: 'Google', icon: 'briefcase' });
            careers.push('Project Manager', 'Product Manager');
        }

        // Default suggestions if needed
        if (recs.length === 0) {
            recs.push({ title: 'General Business Administration', provider: 'Wharton School', icon: 'trending-up' });
            careers.push('Business Consultant');
        }

        // Deduplicate
        State.recommendations = {
            courses: Array.from(new Set(recs.map(JSON.stringify))).map(JSON.parse),
            careers: Array.from(new Set(careers))
        };

        UI.render('results');
    },

    renderResults: () => {
        const root = document.getElementById('app-root');
        const { courses, careers } = State.recommendations;

        root.innerHTML = `
            <div class="fade-in">
                <div style="text-align: center; margin-bottom: 3rem;">
                    <h2 style="font-size: 2.5rem;">Your Personalized <span style="color: var(--primary);">Roadmap</span></h2>
                    <p class="muted">Based on your performance in Math (${State.academicData.marks.math}) and CS (${State.academicData.marks.cs})</p>
                </div>

                <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; margin-bottom: 4rem;">
                    <div>
                        <h3 style="margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; background: none; -webkit-text-fill-color: var(--text);">
                            <i data-lucide="book-open" style="color: var(--primary);"></i> Recommended Courses
                        </h3>
                        <div style="display: grid; gap: 1rem;">
                            ${courses.map(course => `
                                <div class="glass" style="padding: 1.5rem; display: flex; align-items: center; gap: 1.5rem; transition: var(--transition); cursor: pointer;" onmouseover="this.style.transform='scale(1.02)'" onmouseout="this.style.transform='scale(1)'">
                                    <div style="padding: 1rem; border-radius: 12px; background: rgba(99, 102, 241, 0.1); color: var(--primary);">
                                        <i data-lucide="${course.icon}"></i>
                                    </div>
                                    <div style="flex: 1;">
                                        <div style="display: flex; align-items: center; justify-content: space-between;">
                                            <h4 style="margin-bottom: 0.2rem;">${course.title}</h4>
                                            ${course.priority ? `<span style="font-size: 0.7rem; padding: 0.2rem 0.6rem; border-radius: 20px; border: 1px solid currentColor; color: ${course.priority.includes('High') ? '#4ade80' : course.priority.includes('Medium') ? '#facc15' : '#f87171'}; background: ${course.priority.includes('High') ? 'rgba(74, 222, 128, 0.1)' : course.priority.includes('Medium') ? 'rgba(250, 204, 21, 0.1)' : 'rgba(248, 113, 113, 0.1)'};">${course.priority}</span>` : ''}
                                        </div>
                                        <p class="muted" style="font-size: 0.85rem; margin-bottom: 0.4rem;">Offered by ${course.provider}</p>
                                        ${course.roadmap ? `<div style="background: rgba(255,255,255,0.05); padding: 0.5rem 0.8rem; border-radius: 6px; font-size: 0.8rem; font-family: monospace; color: var(--text-muted); border-left: 2px solid var(--primary);"><i data-lucide="git-branch" style="width: 14px; height: 14px; display: inline; vertical-align: middle; margin-right: 4px;"></i> ${course.roadmap}</div>` : ''}
                                    </div>
                                    <i data-lucide="external-link" style="color: var(--text-muted); width: 18px;"></i>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div>
                        <h3 style="margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; background: none; -webkit-text-fill-color: var(--text);">
                            <i data-lucide="compass" style="color: var(--secondary);"></i> Suggested Careers
                        </h3>
                        <div class="glass" style="padding: 1.5rem;">
                            <ul style="list-style: none; display: flex; flex-direction: column; gap: 1rem;">
                                ${careers.map(career => `
                                    <li style="display: flex; align-items: center; gap: 0.8rem;">
                                        <i data-lucide="check-circle" style="color: var(--secondary); width: 18px;"></i>
                                        <span>${career}</span>
                                    </li>
                                `).join('')}
                            </ul>
                            <button class="btn btn-secondary" style="width: 100%; margin-top: 1.5rem; font-size: 0.9rem;" onclick="UI.downloadRoadmap()">
                                Download Roadmap <i data-lucide="download"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div style="text-align: center; margin-bottom: 4rem;">
                    <button class="btn btn-primary" style="margin: 0 auto;" onclick="UI.render('profile')">Refine Details</button>
                </div>
            </div>
        `;
    },

    downloadRoadmap: () => {
        const { courses, careers } = State.recommendations;
        
        const content = document.createElement('div');
        content.style.padding = '20px';
        content.style.fontFamily = 'Inter, sans-serif';
        content.style.color = '#000';
        content.style.background = '#fff';
        content.style.fontSize = '12px';
        // Force a wider layout so html2pdf scales it down, ensuring it fits easily on a single A4 page
        content.style.width = '850px'; 
        
        content.innerHTML = `
            <div style="text-align: center; margin-bottom: 15px; border-bottom: 2px solid #0284c7; padding-bottom: 10px;">
                <div style="color: #0284c7; margin: 0; font-size: 24px; font-family: Outfit, sans-serif; font-weight: 700;">EduPath AI</div>
                <div style="margin: 3px 0 0 0; color: #333; font-size: 15px; font-weight: 700;">Personalized Career Roadmap</div>
            </div>
            
            <div style="margin-bottom: 15px; background: #f8fafc; padding: 10px 15px; border-radius: 6px; border: 1px solid #e2e8f0;">
                <p style="margin: 3px 0; color: #000;"><strong>Student Name:</strong> ${State.user.name}</p>
                <p style="margin: 3px 0; color: #000;"><strong>Email:</strong> ${State.user.email}</p>
                <p style="margin: 3px 0; color: #000;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div>
                <div style="color: #0284c7; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin-bottom: 8px; font-size: 13px; font-weight: 700;">Academic Profile</div>
                <table style="width: 100%; margin-bottom: 15px; border-collapse: collapse; color: #000;">
                    <tr style="background: #e2e8f0; color: #000; font-weight: bold;"><td style="padding: 6px; text-align: left; border: 1px solid #cbd5e1;">Subject</td><td style="padding: 6px; text-align: left; border: 1px solid #cbd5e1;">Marks</td></tr>
                    <tr><td style="padding: 6px; border: 1px solid #cbd5e1;">Mathematics</td><td style="padding: 6px; border: 1px solid #cbd5e1;">${State.academicData.marks.math}</td></tr>
                    <tr><td style="padding: 6px; border: 1px solid #cbd5e1;">Science/Physics</td><td style="padding: 6px; border: 1px solid #cbd5e1;">${State.academicData.marks.science}</td></tr>
                    <tr><td style="padding: 6px; border: 1px solid #cbd5e1;">Computer Science</td><td style="padding: 6px; border: 1px solid #cbd5e1;">${State.academicData.marks.cs}</td></tr>
                    <tr><td style="padding: 6px; border: 1px solid #cbd5e1;">Languages/English</td><td style="padding: 6px; border: 1px solid #cbd5e1;">${State.academicData.marks.lang}</td></tr>
                    <tr><td style="padding: 6px; border: 1px solid #cbd5e1;">Biology/Medical</td><td style="padding: 6px; border: 1px solid #cbd5e1;">${State.academicData.marks.bio}</td></tr>
                </table>
            </div>

            <div>
                <div style="color: #0284c7; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin-bottom: 8px; font-size: 13px; font-weight: 700;">Key Interests</div>
                <p style="margin-bottom: 15px; padding: 8px; background: #f8fafc; border-radius: 6px; border: 1px solid #cbd5e1; color: #000;">${State.academicData.interests.join(' | ')}</p>
            </div>

            <div>
                <div style="color: #0284c7; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin-bottom: 8px; font-size: 13px; font-weight: 700;">Recommended Degree Paths</div>
                <table style="width: 100%; margin-bottom: 15px; border-collapse: collapse; color: #000; table-layout: fixed; word-wrap: break-word;">
                    <tr style="background: #e2e8f0; color: #000; font-weight: bold;"><td style="padding: 6px; text-align: left; border: 1px solid #cbd5e1; width: 22%;">Preference</td><td style="padding: 6px; text-align: left; border: 1px solid #cbd5e1; width: 33%;">Degree Title</td><td style="padding: 6px; text-align: left; border: 1px solid #cbd5e1; width: 45%;">Progression Path</td></tr>
                    ${courses.map(c => `<tr><td style="padding: 6px; border: 1px solid #cbd5e1; font-weight: bold; color: ${c.priority === 'High Preference' ? '#15803d' : '#854d0e'};">${c.priority || '-'}</td><td style="padding: 6px; border: 1px solid #cbd5e1; word-wrap: break-word; white-space: normal;">${c.title}</td><td style="padding: 6px; border: 1px solid #cbd5e1; word-wrap: break-word; white-space: normal; line-height: 1.5;">${(c.roadmap || 'N/A').split('->').map(s => s.trim()).join('<br>➔ ')}</td></tr>`).join('')}
                </table>
            </div>

            <div>
                <div style="color: #0d9488; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin-bottom: 8px; font-size: 13px; font-weight: 700;">Suggested Final Careers</div>
                <ul style="margin-bottom: 15px; padding-left: 20px; margin-top: 4px; color: #000;">
                    ${careers.map(c => `<li style="padding: 3px 0;">${c}</li>`).join('')}
                </ul>
            </div>
            
            <div style="text-align: center; margin-top: 15px; font-size: 10px; color: #666; border-top: 1px solid #ccc; padding-top: 8px;">
                Generated by EduPath AI &copy; ${new Date().getFullYear()} - Shape Your Future
            </div>
        `;

        const opt = {
            margin:       0.3, 
            filename:     `EduPath_Roadmap_${State.user.name.replace(/\s+/g, '_')}.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, scrollY: 0 },
            jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
        };

        const btn = document.querySelector('button[onclick="UI.downloadRoadmap()"]');
        let originalText = '';
        if (btn) {
            originalText = btn.innerHTML;
            btn.innerHTML = 'Generating PDF...';
        }
        
        html2pdf().set(opt).from(content).save().then(() => {
            if (btn) btn.innerHTML = originalText;
        });
    },

    renderAdmin: () => {
        const root = document.getElementById('app-root');
        root.innerHTML = `
            <div class="fade-in" style="max-width: 900px; margin: 0 auto;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <h2>Admin Dashboard</h2>
                    <button class="btn btn-secondary" onclick="UI.logout()">Logout</button>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 2rem;">
                    <div class="glass" style="padding: 1.5rem;">
                        <h3 style="font-size: 1.1rem; margin-bottom: 1rem; background: none; -webkit-text-fill-color: var(--text);">Add New Course</h3>
                        <div class="form-group">
                            <label>Course Title</label>
                            <input type="text" id="admin-course-title" placeholder="e.g. Advanced AI">
                        </div>
                        <div class="form-group">
                            <label>Provider</label>
                            <input type="text" id="admin-course-provider" placeholder="e.g. Coursera">
                        </div>
                        <div class="form-group">
                            <label>Trigger Interest</label>
                            <select id="admin-course-interest">
                                <option>Programming</option>
                                <option>Design</option>
                                <option>AI</option>
                                <option>Data Science</option>
                            </select>
                        </div>
                        <button class="btn btn-primary" style="width: 100%;" onclick="alert('Rule added successfully (Simulated)')">
                            Add Course <i data-lucide="plus"></i>
                        </button>
                    </div>

                    <div class="glass" style="padding: 1.5rem;">
                        <h3 style="font-size: 1.1rem; margin-bottom: 1rem; background: none; -webkit-text-fill-color: var(--text);">Manage Rules</h3>
                        <table style="width: 100%; border-collapse: collapse; color: var(--text-muted); font-size: 0.9rem;">
                            <thead>
                                <tr style="border-bottom: 1px solid var(--border); text-align: left;">
                                    <th style="padding: 1rem 0;">Condition</th>
                                    <th style="padding: 1rem 0;">Recommendation</th>
                                    <th style="padding: 1rem 0;">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr style="border-bottom: 1px solid var(--border);">
                                    <td style="padding: 1rem 0;">Math > 80</td>
                                    <td style="padding: 1rem 0;">Data Science</td>
                                    <td style="padding: 1rem 0;"><i data-lucide="trash-2" style="cursor: pointer; width: 16px;"></i></td>
                                </tr>
                                <tr style="border-bottom: 1px solid var(--border);">
                                    <td style="padding: 1rem 0;">Interest: Design</td>
                                    <td style="padding: 1rem 0;">UI/UX Design</td>
                                    <td style="padding: 1rem 0;"><i data-lucide="trash-2" style="cursor: pointer; width: 16px;"></i></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="glass" style="margin-top: 2rem; padding: 2rem;">
                    <h3 style="font-size: 1.1rem; margin-bottom: 1rem; background: none; -webkit-text-fill-color: var(--text);">System Status</h3>
                    <div style="display: flex; gap: 2rem;">
                        <div style="text-align: center;">
                            <div style="font-size: 1.5rem; font-weight: 700; color: var(--primary);">24</div>
                            <div class="muted">Total Users</div>
                        </div>
                        <div style="text-align: center;">
                            <div style="font-size: 1.5rem; font-weight: 700; color: var(--secondary);">156</div>
                            <div class="muted">Recommendations</div>
                        </div>
                        <div style="text-align: center;">
                            <div style="font-size: 1.5rem; font-weight: 700; color: var(--accent);">98%</div>
                            <div class="muted">Accuracy</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        lucide.createIcons();
    },

    handleLogin: async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-pass').value;

        try {
            const response = await fetch(`${API_BASE}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email, password: pass })
            });
            const data = await response.json();

            if (response.ok) {
                State.user = data.user;
                Storage.saveUserSession(data.user);
                
                // Check if user is an admin
                if (data.user.isAdmin) {
                    State.isAdmin = true;
                    UI.render('admin');
                    return;
                }
                
                // If they already have academic data, go straight to results or profile
                if (data.user.academic) {
                    State.academicData = data.user.academic;
                    // We need to re-generate recommendations or fetch the saved ones
                    // For simplicity, we trigger the update endpoint logic or just go to profile
                    UI.render('profile'); 
                } else {
                    UI.render('profile');
                }
            } else {
                alert(data.error || 'Invalid credentials');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Server error');
        }
    },

    logout: () => {
        State.user = null;
        State.isAdmin = false;
        Storage.clearSession();
        UI.render('home');
    },

    toggleTheme: () => {
        const body = document.body;
        const icon = document.getElementById('theme-icon');
        const isLight = body.classList.toggle('light-mode');
        
        // Save preference
        localStorage.setItem('edu_theme', isLight ? 'light' : 'dark');
        
        // Update icon
        if (isLight) {
            icon.setAttribute('data-lucide', 'moon');
        } else {
            icon.setAttribute('data-lucide', 'sun');
        }
        lucide.createIcons();
    },

    initTheme: () => {
        const savedTheme = localStorage.getItem('edu_theme');
        const icon = document.getElementById('theme-icon');
        
        if (savedTheme === 'light') {
            document.body.classList.add('light-mode');
            if (icon) icon.setAttribute('data-lucide', 'moon');
        } else {
            document.body.classList.remove('light-mode');
            if (icon) icon.setAttribute('data-lucide', 'sun');
        }
        lucide.createIcons();
    }
};

// Initial Render
window.onload = () => {
    const savedUser = Storage.getUserSession();
    if (savedUser) {
        State.user = savedUser;
        if (savedUser.academic) State.academicData = savedUser.academic;
    }
    UI.initTheme();
    UI.render('home');
};
