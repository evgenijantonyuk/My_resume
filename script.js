const YM_COUNTER_ID = 114857671

const reachMetrikaGoal = (goalName, params = {}) => {
    if (typeof window.ym === 'function') {
        window.ym(YM_COUNTER_ID, 'reachGoal', goalName, params)
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Печать / Сохранение в PDF
    const printBtn = document.getElementById('printBtn')
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            reachMetrikaGoal('save_pdf')
            window.print()
        })
    }

    // 2. Переключение светлой и темной темы
    const htmlEl = document.documentElement
    const themeToggle = document.getElementById('themeToggle')
    const savedTheme = localStorage.getItem('resume_theme') || 'light'
    htmlEl.setAttribute('data-theme', savedTheme)

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = htmlEl.getAttribute('data-theme')
            const nextTheme = currentTheme === 'light' ? 'dark' : 'light'
            htmlEl.setAttribute('data-theme', nextTheme)
            localStorage.setItem('resume_theme', nextTheme)
            reachMetrikaGoal('toggle_theme', { theme: nextTheme })
        })
    }

    // 3. Копирование контактов в буфер обмена + Toast
    const toast = document.getElementById('toast')
    const copyButtons = document.querySelectorAll('.contacts__copy')
    let toastTimeout

    const showToast = (message) => {
        if (!toast) return
        toast.textContent = message
        toast.classList.add('toast--visible')
        clearTimeout(toastTimeout)
        toastTimeout = setTimeout(() => {
            toast.classList.remove('toast--visible')
        }, 2200)
    }

    copyButtons.forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.dataset.copy
            try {
                await navigator.clipboard.writeText(value)
                showToast(`Скопировано: ${value}`)
                reachMetrikaGoal('copy_contact', { contact: value })
            } catch {
                showToast('Не удалось скопировать')
            }
        })
    })

    // 4. Фильтрация проектов по стеку
    const filterButtons = document.querySelectorAll('.filters__btn')
    const projects = document.querySelectorAll('.project')

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterButtons.forEach((b) => b.classList.remove('filters__btn--active'))
            btn.classList.add('filters__btn--active')

            const filter = btn.dataset.filter
            projects.forEach((project) => {
                const isMatch = filter === 'all' || project.dataset.category === filter
                project.classList.toggle('project--hidden', !isMatch)
            })

            reachMetrikaGoal('filter_projects', { category: filter })
        })
    })

    // 5. Модальное окно обратной связи
    const contactModal = document.getElementById('contactModal')
    const openModalBtn = document.getElementById('openContactModal')
    const closeModalEls = document.querySelectorAll('[data-modal-close]')
    const quickMessageForm = document.getElementById('quickMessageForm')

    const toggleModal = (isOpen) => {
        if (!contactModal) return
        contactModal.classList.toggle('modal--open', isOpen)
        contactModal.setAttribute('aria-hidden', String(!isOpen))
    }

    if (openModalBtn) {
        openModalBtn.addEventListener('click', () => {
            toggleModal(true)
            reachMetrikaGoal('open_contact_modal')
        })
    }

    closeModalEls.forEach((el) => el.addEventListener('click', () => toggleModal(false)))

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && contactModal && contactModal.classList.contains('modal--open')) {
            toggleModal(false)
        }
    })

    if (quickMessageForm) {
        quickMessageForm.addEventListener('submit', (e) => {
            e.preventDefault()
            const sender = document.getElementById('senderName').value.trim()
            const message = document.getElementById('senderMessage').value.trim()

            reachMetrikaGoal('submit_contact_form', { sender })

            const subject = encodeURIComponent(`Предложение о работе от ${sender}`)
            const body = encodeURIComponent(message)

            window.location.href = `mailto:evgenijantonyuk@gmail.com?subject=${subject}&body=${body}`
            toggleModal(false)
            quickMessageForm.reset()
        })
    }

    // 6. Отслеживание переходов по внешним ссылкам (контакты, репозитории, проекты)
    document.querySelectorAll('[data-goal]').forEach((link) => {
        link.addEventListener('click', () => {
            reachMetrikaGoal(link.dataset.goal, { href: link.href })
        })
    })
})
