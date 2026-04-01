// ============================================
// Courses — Browse & Enroll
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

  const container = document.getElementById('courses-container');
  const searchInput = document.getElementById('search-input');
  const filterDept = document.getElementById('filter-department');
  const toastContainer = document.getElementById('toast-container');

  let allCourses = [];
  let myEnrollments = new Set(); // Set of courseId strings the student is enrolled in

  // Debounce helper
  function debounce(fn, ms) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  // Toast notification
  function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-dot"></span><span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-exit');
      toast.addEventListener('animationend', () => toast.remove());
    }, 3000);
  }

  // Load data
  async function init() {
    try {
      const [coursesRes, enrollmentsRes] = await Promise.all([
        fetch('/api/courses'),
        fetch('/api/enrollments/my', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (enrollmentsRes.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('student');
        window.location.href = '/index.html';
        return;
      }

      allCourses = await coursesRes.json();
      const enrollments = await enrollmentsRes.json();

      enrollments.forEach((e) => {
        if (e.courseId) {
          myEnrollments.add(e.courseId._id || e.courseId);
        }
      });

      renderCourses(allCourses);
    } catch (err) {
      container.innerHTML =
        '<p class="text-secondary" style="text-align:center;padding:40px;">Unable to load courses. Please try again.</p>';
    }
  }

  function renderCourses(courses) {
    if (courses.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg class="empty-state-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <h3>No courses found</h3>
          <p>Try adjusting your search or filter criteria.</p>
        </div>`;
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'course-grid';

    courses.forEach((course) => {
      const isEnrolled = myEnrollments.has(course._id);
      const isFull = course.enrolled >= course.capacity;
      const available = course.capacity - course.enrolled;

      const card = document.createElement('div');
      card.className = 'course-card';
      card.innerHTML = `
        <div class="course-card-header">
          <span class="course-code">${escapeHtml(course.courseCode)}</span>
        </div>
        <h3>${escapeHtml(course.title)}</h3>
        <p class="course-desc">${escapeHtml(course.description || '')}</p>
        <div class="course-meta">
          <span class="course-meta-item">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
            ${escapeHtml(course.instructor)}
          </span>
          <span class="course-meta-item">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            ${escapeHtml(course.schedule || 'TBA')}
          </span>
          <span class="course-meta-item">
            ${course.credits} credit${course.credits > 1 ? 's' : ''}
          </span>
        </div>
        <div class="course-card-footer">
          <span class="seats-info ${isFull ? 'seats-full' : ''}">
            <strong>${available}</strong> / ${course.capacity} seats
          </span>
          ${
            isEnrolled
              ? '<button class="btn-enroll" disabled>Enrolled</button>'
              : isFull
              ? '<button class="btn-enroll" disabled>Full</button>'
              : `<button class="btn-enroll" data-course-id="${course._id}">Enroll</button>`
          }
        </div>
      `;

      grid.appendChild(card);
    });

    container.innerHTML = '';
    container.appendChild(grid);

    // Attach enroll handlers
    grid.querySelectorAll('.btn-enroll:not([disabled])').forEach((btn) => {
      btn.addEventListener('click', () => handleEnroll(btn));
    });
  }

  async function handleEnroll(btn) {
    const courseId = btn.dataset.courseId;
    btn.disabled = true;
    btn.textContent = 'Enrolling...';

    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ courseId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to enroll');
      }

      myEnrollments.add(courseId);
      btn.textContent = 'Enrolled';

      // Update the seat count in the card
      const card = btn.closest('.course-card');
      const course = allCourses.find((c) => c._id === courseId);
      if (course) {
        course.enrolled += 1;
        const available = course.capacity - course.enrolled;
        const seatsInfo = card.querySelector('.seats-info');
        seatsInfo.innerHTML = `<strong>${available}</strong> / ${course.capacity} seats`;
      }

      showToast('Successfully enrolled in the course.', 'success');
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Enroll';
      showToast(err.message, 'error');
    }
  }

  // Search and filter
  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    const dept = filterDept.value;

    let filtered = allCourses;

    if (dept) {
      filtered = filtered.filter((c) => c.department === dept);
    }

    if (query) {
      filtered = filtered.filter(
        (c) =>
          c.title.toLowerCase().includes(query) ||
          c.courseCode.toLowerCase().includes(query) ||
          c.instructor.toLowerCase().includes(query)
      );
    }

    renderCourses(filtered);
  }

  searchInput.addEventListener('input', debounce(applyFilters, 250));
  filterDept.addEventListener('change', applyFilters);

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  init();
})();
