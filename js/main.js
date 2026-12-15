document.addEventListener('DOMContentLoaded', () => {
    // 1. تحديث السنة تلقائياً
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // 2. قائمة الهاتف (Mobile Menu)
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const mainNav = document.getElementById('mainNav');

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            mainNav.classList.toggle('open');
        });

        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('open');
            });
        });
    }

    // 3. فلترة أنواع التدريبات (من الأزرار أو من القائمة المنسدلة في الهيدر)
    const filterButtons = document.querySelectorAll('.filter-btn');
    const programCards = document.querySelectorAll('.program-card');
    const dropdownFilterLinks = document.querySelectorAll('[data-select-filter]');

    function applyTrainingFilter(filterValue) {
        filterButtons.forEach(btn => {
            if (btn.getAttribute('data-filter') === filterValue) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        programCards.forEach(card => {
            const category = card.getAttribute('data-category');
            if (filterValue === 'all' || category === filterValue) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    }

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            applyTrainingFilter(btn.getAttribute('data-filter'));
        });
    });

    dropdownFilterLinks.forEach(link => {
        link.addEventListener('click', () => {
            const filterVal = link.getAttribute('data-select-filter');
            applyTrainingFilter(filterVal);
        });
    });

    // 4. البحث الشامل في التدريبات، المؤطرين، والجمعيات الشريكة
    const searchInput = document.getElementById('resourceSearchInput');
    const searchBtn = document.getElementById('resourceSearchBtn');
    const instructorCards = document.querySelectorAll('.instructor-card');
    const partnerCards = document.querySelectorAll('.partner-card');

    function performGlobalSearch() {
        const query = searchInput.value.trim().toLowerCase();
        
        // إعادة عرض كل التبويبات
        filterButtons.forEach(b => b.classList.remove('active'));
        if (filterButtons[0]) filterButtons[0].classList.add('active');

        let firstMatchSection = null;

        // فلترة التدريبات
        programCards.forEach(card => {
            const match = query === '' || card.textContent.toLowerCase().includes(query);
            card.style.display = match ? 'flex' : 'none';
            if (match && query !== '' && !firstMatchSection) {
                firstMatchSection = document.getElementById('trainings');
            }
        });

        // فلترة المؤطرين
        instructorCards.forEach(card => {
            const match = query === '' || card.textContent.toLowerCase().includes(query);
            card.style.display = match ? 'flex' : 'none';
            if (match && query !== '' && !firstMatchSection) {
                firstMatchSection = document.getElementById('instructors');
            }
        });

        // فلترة الجمعيات الشريكة
        partnerCards.forEach(card => {
            const match = query === '' || card.textContent.toLowerCase().includes(query);
            card.style.display = match ? 'block' : 'none';
            if (match && query !== '' && !firstMatchSection) {
                firstMatchSection = document.getElementById('partners');
            }
        });

        if (firstMatchSection) {
            firstMatchSection.scrollIntoView({ behavior: 'smooth' });
        } else if (query === '') {
            document.getElementById('trainings').scrollIntoView({ behavior: 'smooth' });
        }
    }

    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', performGlobalSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performGlobalSearch();
        });
    }

    // 5. نافذة تسجيل الدخول (Login Modal)
    const loginModal = document.getElementById('loginModal');
    const openLoginBtn = document.getElementById('openLoginBtn');
    const openLoginTriggers = document.querySelectorAll('.open-login-trigger');
    const closeLoginBtn = document.getElementById('closeLoginBtn');
    const roleBtns = document.querySelectorAll('.role-btn');
    const loginForm = document.getElementById('loginForm');
    const loginFeedback = document.getElementById('loginFeedback');

    let selectedRole = 'instructor';

    function openModal() {
        if (loginModal) {
            loginModal.classList.add('active');
            loginFeedback.textContent = '';
        }
    }

    function closeModal() {
        if (loginModal) {
            loginModal.classList.remove('active');
        }
    }

    if (openLoginBtn) openLoginBtn.addEventListener('click', openModal);
    openLoginTriggers.forEach(trigger => trigger.addEventListener('click', openModal));
    if (closeLoginBtn) closeLoginBtn.addEventListener('click', closeModal);

    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) closeModal();
        });
    }

    roleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            roleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedRole = btn.getAttribute('data-role');
        });
    });

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const roleNames = {
                instructor: 'فضاء المؤطرين والمدربين',
                member: 'فضاء المنخرطين والمتدربين',
                admin: 'لوحة الإدارة الجهوية'
            };
            loginFeedback.style.color = '#d91e26';
            loginFeedback.textContent = `جاري التحقق من بيانات الدخول إلى (${roleNames[selectedRole]})... يمكنك ربط هذا النموذج بقاعدة بيانات Supabase مباشرة.`;
        });
    }

    // 6. أزرار تبديل اللغة
    const langBtns = document.querySelectorAll('.lang-btn');
    langBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            langBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const selectedLang = btn.getAttribute('data-lang');
            if (selectedLang !== 'ar') {
                alert('يمكننا تجهيز نسختي الفرنسية (fr.html) والأمازيغية (zgh.html) وربطهما مباشرة بهذه الأزرار.');
            }
        });
    });
});
