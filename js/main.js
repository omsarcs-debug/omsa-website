document.addEventListener('DOMContentLoaded', () => {
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // قائمة الهاتف
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const mainNav = document.getElementById('mainNav');
    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => mainNav.classList.toggle('open'));
        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => mainNav.classList.remove('open'));
        });
    }

    // فلترة البطاقات (التدريبات، الأخبار، الإعلانات، الفروع)
    const filterButtons = document.querySelectorAll('.filter-btn');
    const filterCards = document.querySelectorAll('[data-category]');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-filter');
            filterCards.forEach(card => {
                card.style.display = (filter === 'all' || card.getAttribute('data-category') === filter) ? 'flex' : 'none';
            });
        });
    });

    // نظام تسجيل المنخرطين + توليد QR Code + الربط مع Google Sheets
    const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwQy2NShiq7UEvn47_jxejxGJHjDbuTysF8POce13sLQlt47LBepaqR8ZHcRnqlAbzD/exec';
    const regForm = document.getElementById('memberRegisterForm');
    if (regForm) {
        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fullName = document.getElementById('fullName').value.trim();
            const cin = document.getElementById('cin').value.trim().toUpperCase();
            const phone = document.getElementById('phone').value.trim();
            const branch = document.getElementById('branch').value;
            const role = document.getElementById('memberRole').value;
            const training = document.getElementById('trainingType').value;

            const memberId = 'OMSA-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
            const payload = { action: 'register', memberId, fullName, cin, phone, branch, role, training, date: new Date().toLocaleDateString('ar-MA') };

            const members = JSON.parse(localStorage.getItem('omsa_members') || '[]');
            members.push(payload);
            localStorage.setItem('omsa_members', JSON.stringify(members));

            if (!GOOGLE_SCRIPT_URL.includes('ضع_رابط')) {
                try {
                    await fetch(GOOGLE_SCRIPT_URL, {
                        method: 'POST',
                        mode: 'no-cors',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                } catch (err) {
                    console.warn('تم الحفظ محلياً فقط:', err);
                }
            }

            document.getElementById('resId').textContent = memberId;
            document.getElementById('resName').textContent = fullName;
            document.getElementById('resCin').textContent = cin;
            document.getElementById('resBranch').textContent = branch;
            document.getElementById('resRole').textContent = role + ' - ' + training;

            const qrBox = document.getElementById('qrcodeContainer');
            qrBox.innerHTML = '';
            if (typeof QRCode !== 'undefined') {
                new QRCode(qrBox, {
                    text: `OMSA|ID:${memberId}|NAME:${fullName}|CIN:${cin}|BRANCH:${branch}|ROLE:${role}`,
                    width: 150,
                    height: 150
                });
            }
            document.getElementById('registerResult').classList.add('active');
        });
    }

    // البحث عن منخرط مسجل
    const searchBtn = document.getElementById('searchMemberBtn');
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const q = document.getElementById('searchMemberInput').value.trim().toLowerCase();
            const out = document.getElementById('searchMemberOutput');
            const members = JSON.parse(localStorage.getItem('omsa_members') || '[]');
            const found = members.find(m =>
                m.memberId.toLowerCase() === q ||
                m.cin.toLowerCase() === q ||
                m.phone === q ||
                m.fullName.toLowerCase().includes(q)
            );
            if (found) {
                out.innerHTML = `
                    <div class="member-card-result active">
                        <h4>تم العثور على المنخرط</h4>
                        <p><strong>الرقم التسلسلي:</strong> ${found.memberId}</p>
                        <p><strong>الاسم:</strong> ${found.fullName}</p>
                        <p><strong>رقم البطاقة:</strong> ${found.cin}</p>
                        <p><strong>الفرع:</strong> ${found.branch}</p>
                        <p><strong>الصفة والتكوين:</strong> ${found.role} (${found.training})</p>
                    </div>`;
            } else {
                out.innerHTML = `<p style="color:#d91e26;font-weight:700;margin-top:12px;">لم يتم العثور على سجل مطابق محلياً. تأكد من رقم البطاقة أو الرقم التسلسلي.</p>`;
            }
        });
    }
});
