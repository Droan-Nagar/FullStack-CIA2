// ============================================
// My Courses — Enrolled Courses & Drop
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

  const container = document.getElementById('enrollments-container');
  const toastContainer = document.getElementById('toast-container');
  const modal = document.getElementById('drop-modal');
  const modalText = document.getElementById('drop-modal-text');
  const confirmBtn = document.getElementById('drop-confirm-btn');
  const cancelBtn = document.getElementById('drop-cancel-btn');

  let pendingDropId = null;
  let pendingDropName = '';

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

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  async function loadEnrollments() {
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
      renderEnrollments(enrollments);
    } catch (err) {
      container.innerHTML =
        '<p class="text-secondary" style="text-align:center;padding:40px;">Unable to load enrollments. Please try again.</p>';
    }
  }

  function renderEnrollments(enrollments) {
    if (enrollments.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg class="empty-state-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342" />
          </svg>
          <h3>No courses yet</h3>
          <p>You haven't enrolled in any courses. Browse the catalog to get started.</p>
          <a href="/courses.html" class="btn btn-primary" style="width:auto;display:inline-flex;">Browse Courses</a>
        </div>`;
      return;
    }

    const list = document.createElement('div');
    list.className = 'enrollment-list';

    // Also show summary
    let totalCredits = 0;
    enrollments.forEach((e) => {
      if (e.courseId && e.courseId.credits) totalCredits += e.courseId.credits;
    });

    const summary = document.createElement('div');
    summary.style.cssText =
      'display:flex;gap:24px;margin-bottom:24px;font-size:0.875rem;color:var(--color-text-secondary);';
    summary.innerHTML = `
      <span>${enrollments.length} course${enrollments.length !== 1 ? 's' : ''} enrolled</span>
      <span>${totalCredits} total credits</span>
    `;

    enrollments.forEach((enrollment) => {
      const course = enrollment.courseId;
      if (!course) return;

      const date = new Date(enrollment.enrollmentDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

      const item = document.createElement('div');
      item.className = 'enrollment-item';
      item.dataset.enrollmentId = enrollment._id;
      item.innerHTML = `
        <div class="enrollment-info">
          <h3>
            <span class="course-code" style="font-size:0.7rem;margin-right:8px;vertical-align:middle;">${escapeHtml(course.courseCode)}</span>
            ${escapeHtml(course.title)}
          </h3>
          <div class="enrollment-detail">
            <span>${escapeHtml(course.instructor)}</span>
            <span>${course.credits} credits</span>
            <span>${escapeHtml(course.schedule || 'TBA')}</span>
            <span>Enrolled ${date}</span>
          </div>
        </div>
        <div class="enrollment-actions">
          <button class="btn btn-danger" data-id="${enrollment._id}" data-name="${escapeHtml(course.title)}">Drop</button>
        </div>
      `;

      list.appendChild(item);
    });

    container.innerHTML = '';
    container.appendChild(summary);
    container.appendChild(list);

    // Attach drop handlers
    list.querySelectorAll('.btn-danger').forEach((btn) => {
      btn.addEventListener('click', () => {
        pendingDropId = btn.dataset.id;
        pendingDropName = btn.dataset.name;
        modalText.textContent = `You will be unenrolled from "${pendingDropName}" and the seat will be released.`;
        modal.classList.add('visible');
      });
    });
  }

  // Modal handlers
  cancelBtn.addEventListener('click', () => {
    modal.classList.remove('visible');
    pendingDropId = null;
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('visible');
      pendingDropId = null;
    }
  });

  confirmBtn.addEventListener('click', async () => {
    if (!pendingDropId) return;

    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Dropping...';

    try {
      const res = await fetch(`/api/enrollments/${pendingDropId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to drop course');
      }

      // Remove the item from DOM
      const item = container.querySelector(`[data-enrollment-id="${pendingDropId}"]`);
      if (item) {
        item.style.opacity = '0';
        item.style.transform = 'translateX(20px)';
        item.style.transition = 'opacity 200ms ease, transform 200ms ease';
        setTimeout(() => {
          item.remove();
          // Check if list is now empty
          const remaining = container.querySelectorAll('.enrollment-item');
          if (remaining.length === 0) {
            loadEnrollments(); // Re-render to show empty state
          }
        }, 220);
      }

      showToast(`Dropped "${pendingDropName}" successfully.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      modal.classList.remove('visible');
      confirmBtn.disabled = false;
      confirmBtn.textContent = 'Drop Course';
      pendingDropId = null;
    }
  });

  loadEnrollments();
})();
