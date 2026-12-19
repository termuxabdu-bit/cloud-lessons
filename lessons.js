/* =========================================================
   cloud-lessons | Progress Tracker, Interactive Quiz & Theme
   ========================================================= */

const PROGRESS_KEY = "cloud-lessons-progress";
const THEME_KEY = "cloud-lessons-theme";
const TOTAL_LESSONS = 2;

function getCompletedLessons() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCompletedLessons(list) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify([...new Set(list)]));
  syncProgressUI();
}

function toggleLessonComplete(lessonId) {
  const list = getCompletedLessons();
  if (list.includes(lessonId)) {
    saveCompletedLessons(list.filter(id => id !== lessonId));
  } else {
    list.push(lessonId);
    saveCompletedLessons(list);
  }
}

function syncProgressUI() {
  const completed = getCompletedLessons();
  const count = completed.length;
  const pct = Math.round((count / TOTAL_LESSONS) * 100);

  document.querySelectorAll(".progress-chip-val").forEach(el => {
    el.textContent = `${count}/${TOTAL_LESSONS} دروس`;
  });

  const bar = document.getElementById("courseProgressFill");
  if (bar) bar.style.width = `${pct}%`;

  const pctEl = document.getElementById("courseProgressPct");
  if (pctEl) pctEl.textContent = `${pct}%`;

  const countEl = document.getElementById("courseProgressCount");
  if (countEl) countEl.textContent = `أنجزت ${count} من ${TOTAL_LESSONS} دروس`;

  // Update lesson status badges on home page
  ["lesson1", "lesson2"].forEach(id => {
    const done = completed.includes(id);
    const badge = document.getElementById(`status-${id}`);
    if (badge) {
      badge.textContent = done ? "مكتمل ✓" : "غير مكتمل";
      badge.classList.toggle("done", done);
    }
    const checkItem = document.getElementById(`check-${id}`);
    if (checkItem) {
      checkItem.textContent = done ? "✅" : "⬜";
    }
  });

  // Update complete toggle button on lesson pages
  const completeBtn = document.getElementById("completeLessonBtn");
  if (completeBtn) {
    const lessonId = completeBtn.dataset.lessonId;
    const isDone = completed.includes(lessonId);
    completeBtn.textContent = isDone ? "تم إكمال الدرس ✓ (انقر للإلغاء)" : "تحديد الدرس كمكتمل ✓";
    completeBtn.className = isDone ? "btn btn-success" : "btn btn-primary";
  }
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  const syncIcon = () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    btn.textContent = isDark ? "☀️" : "🌙";
    btn.setAttribute("aria-label", isDark ? "التبديل للوضع الفاتح" : "التبديل للوضع الداكن");
  };
  syncIcon();
  btn.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    syncIcon();
  });
}

function initCopyButtons() {
  document.querySelectorAll(".copy-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const pre = btn.closest(".code-block").querySelector("pre");
      navigator.clipboard.writeText(pre.innerText).then(() => {
        const old = btn.textContent;
        btn.textContent = "تم النسخ ✓";
        setTimeout(() => (btn.textContent = old), 1800);
      });
    });
  });
}

function initQuizzes() {
  document.querySelectorAll(".quiz-item").forEach(item => {
    const options = item.querySelectorAll(".quiz-opt");
    const feedback = item.querySelector(".quiz-feedback");
    options.forEach(opt => {
      opt.addEventListener("click", () => {
        options.forEach(o => o.classList.remove("correct", "wrong"));
        const isCorrect = opt.dataset.correct === "true";
        opt.classList.add(isCorrect ? "correct" : "wrong");
        if (feedback) {
          feedback.style.color = isCorrect ? "var(--success)" : "var(--danger)";
          feedback.textContent = isCorrect
            ? "إجابة صحيحة! أحسنت ✓"
            : "إجابة غير دقيقة، جرّب خياراً آخر.";
        }
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  syncProgressUI();
  initCopyButtons();
  initQuizzes();

  const completeBtn = document.getElementById("completeLessonBtn");
  if (completeBtn) {
    completeBtn.addEventListener("click", () => {
      toggleLessonComplete(completeBtn.dataset.lessonId);
    });
  }
});
