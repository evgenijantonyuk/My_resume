document.addEventListener('DOMContentLoaded', () => {
  // 1. Печать / Сохранение в PDF
  const printBtn = document.getElementById('printBtn');
  printBtn.addEventListener('click', () => {
    window.print();
  });

  // 2. Переключение светлой и темной темы
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('resume_theme') || 'light';
  htmlEl.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = htmlEl.getAttribute('data-theme');
    const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
    htmlEl.setAttribute('data-theme', nextTheme);
    localStorage.setItem('resume_theme', nextTheme);
  });

  // 3. Копирование контактов в буфер обмена + Toast
  const toast = document.getElementById('toast');
  const copyButtons = document.querySelectorAll('.contacts__copy');
  let toastTimeout;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('toast--visible');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('toast--visible');
    }, 2200);
  };

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Скопировано: ${value}`);
      } catch {
        showToast('Не удалось скопировать');
      }
    });
  });

  // 4. Фильтрация проектов по стеку
  const filterButtons = document.querySelectorAll('.filters__btn');
  const projects = document.querySelectorAll('.project');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('filters__btn--active'));
      btn.classList.add('filters__btn--active');

      const filter = btn.dataset.filter;
      projects.forEach((project) => {
        const isMatch = filter === 'all' || project.dataset.category === filter;
        project.classList.toggle('project--hidden', !isMatch);
      });
    });
  });

  // 5. Модальное окно обратной связи
  const contactModal = document.getElementById('contactModal');
  const openModalBtn = document.getElementById('openContactModal');
  const closeModalEls = document.querySelectorAll('[data-modal-close]');
  const quickMessageForm = document.getElementById('quickMessageForm');

  const toggleModal = (isOpen) => {
    contactModal.classList.toggle('modal--open', isOpen);
    contactModal.setAttribute('aria-hidden', String(!isOpen));
  };

  openModalBtn.addEventListener('click', () => toggleModal(true));
  closeModalEls.forEach((el) => el.addEventListener('click', () => toggleModal(false)));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && contactModal.classList.contains('modal--open')) {
      toggleModal(false);
    }
  });

  quickMessageForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const sender = document.getElementById('senderName').value.trim();
    const message = document.getElementById('senderMessage').value.trim();

    const subject = encodeURIComponent(`Предложение о работе от ${sender}`);
    const body = encodeURIComponent(message);

    window.location.href = `mailto:evgenijantonyuk@gmail.com?subject=${subject}&body=${body}`;
    toggleModal(false);
    quickMessageForm.reset();
  });
});
