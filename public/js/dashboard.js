// ============================================
// Dashboard Logic
// ============================================

(function () {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = '/index.html';
    return;
  }

  // Nav toggle
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // Logout
  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('student');
    window.location.href = '/index.html';
  });

  // Load student info
  const student = JSON.parse(localStorage.getItem('student') || '{}');
  const heading = document.getElementById('welcome-heading');
  const idDisplay = document.getElementById('student-id-display');

  if (student.name) {
    const firstName = student.name.split(' ')[0];
    heading.textContent = `Welcome back, ${firstName}`;
  }

  if (student.studentId) {
    idDisplay.textContent = `${student.studentId} — ${student.email}`;
  }

  // Department
  const deptEl = document.getElementById('stat-dept');
  if (student.department) {
    deptEl.textContent = student.department;
  }

  // Fetch enrollments for stats
  loadStats();

  async function loadStats() {
    try {
      const res = await fetch('/api/enrollments/my', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('student');
        window.location.href = '/index.html';
        return;
      }

      const enrollments = await res.json();

      document.getElementById('stat-enrolled').textContent = enrollments.length;

      // Calculate total credits
      let totalCredits = 0;
      enrollments.forEach((e) => {
        if (e.courseId && e.courseId.credits) {
          totalCredits += e.courseId.credits;
        }
      });
      document.getElementById('stat-credits').textContent = totalCredits;
    } catch (err) {
      document.getElementById('stat-enrolled').textContent = '0';
      document.getElementById('stat-credits').textContent = '0';
    }
  }
})();
