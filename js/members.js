document.addEventListener('DOMContentLoaded', () => {
    const STATUS_LABELS = {
        pending: 'قيد المراجعة',
        approved: 'معتمد',
        rejected: 'مرفوض'
    };

    function showFormMessage(form, text, isError = true) {
        let msgEl = document.getElementById('registerStatusMsg');
        if (!msgEl) {
            msgEl = document.createElement('p');
            msgEl.id = 'registerStatusMsg';
            msgEl.style.fontWeight = '700';
            msgEl.style.marginTop = '12px';
            form.appendChild(msgEl);
        }
        msgEl.style.color = isError ? '#d91e26' : '#0f7a3d';
        msgEl.textContent = text;
    }

    function renderSearchMessage(container, text, isError = true) {
        container.textContent = '';
        const p = document.createElement('p');
        p.style.color = isError ? '#d91e26' : '#0f7a3d';
        p.style.fontWeight = '700';
        p.style.marginTop = '12px';
        p.textContent = text;
        container.appendChild(p);
    }

    function renderMemberCard(container, member) {
        container.textContent = '';

        const card = document.createElement('div');
        card.className = 'member-card-result active';

        const title = document.createElement('h4');
        title.textContent = 'تم العثور على المنخرط';
        card.appendChild(title);

        // عرض البيانات العامة الآمنة فقط دون رقم البطاقة الوطنية أو الهاتف
        const fields = [
            ['الرقم التسلسلي:', member.member_id],
            ['الاسم الكامل:', member.full_name],
            ['الفرع:', member.branch],
            ['الصفة والتكوين:', `${member.role} (${member.training})`],
            ['الحالة:', STATUS_LABELS[member.status] || member.status],
            ['تاريخ التسجيل:', member.created_at]
        ];

        fields.forEach(([label, value]) => {
            const p = document.createElement('p');
            const strong = document.createElement('strong');
            strong.textContent = label + ' ';
            p.appendChild(strong);
            p.appendChild(document.createTextNode(value || '—'));
            card.appendChild(p);
        });

        container.appendChild(card);
    }

    // 1. تسجيل المنخرطين في Supabase وتوليد QR بالرقم التسلسلي فقط
    const regForm = document.getElementById('memberRegisterForm');
    if (regForm) {
        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!window.omsaSupabase) {
                showFormMessage(regForm, 'الاتصال بقاعدة البيانات غير مهيأ بعد. تحقق من ملف supabase-config.js.');
                return;
            }

            const fullName = (document.getElementById('fullName')?.value || '').trim();
            const cin = (document.getElementById('cin')?.value || '').trim().toUpperCase();
            const phone = (document.getElementById('phone')?.value || '').trim();
            const branch = (document.getElementById('branch')?.value || '').trim();
            const role = (document.getElementById('memberRole')?.value || '').trim();
            const training = (document.getElementById('trainingType')?.value || '').trim();

            if (fullName.length < 3 || cin.length < 4 || phone.length < 8 || !branch || !role || !training) {
                showFormMessage(regForm, 'المرجو إدخال جميع البيانات بشكل صحيح.');
                return;
            }

            const submitBtn = regForm.querySelector('button[type="submit"], input[type="submit"]');
            const originalLabel = submitBtn
                ? (submitBtn.tagName === 'INPUT' ? submitBtn.value : submitBtn.textContent)
                : '';

            if (submitBtn) {
                submitBtn.disabled = true;
                if (submitBtn.tagName === 'INPUT') {
                    submitBtn.value = 'جاري التسجيل...';
                } else {
                    submitBtn.textContent = 'جاري التسجيل...';
                }
            }

            try {
                const { data, error } = await window.omsaSupabase.rpc('register_member', {
                    p_full_name: fullName,
                    p_cin: cin,
                    p_phone: phone,
                    p_branch: branch,
                    p_role: role,
                    p_training: training
                });

                if (error) {
                    const rawMsg = error.message || '';
                    const userMsg = (rawMsg.includes('مسجل مسبقاً') || rawMsg.includes('جميع الحقول'))
                        ? rawMsg
                        : 'حدث خطأ أثناء حفظ البيانات. تأكد من صحة المعلومات وحاول مجدداً.';
                    showFormMessage(regForm, userMsg);
                    return;
                }

                const resIdEl = document.getElementById('resId');
                const resNameEl = document.getElementById('resName');
                const resCinEl = document.getElementById('resCin');
                const resBranchEl = document.getElementById('resBranch');
                const resRoleEl = document.getElementById('resRole');

                if (resIdEl) resIdEl.textContent = data.member_id;
                if (resNameEl) resNameEl.textContent = data.full_name;
                if (resCinEl) resCinEl.textContent = cin;
                if (resBranchEl) resBranchEl.textContent = data.branch;
                if (resRoleEl) resRoleEl.textContent = `${data.role} - ${data.training}`;

                const qrBox = document.getElementById('qrcodeContainer');
                if (qrBox) {
                    qrBox.textContent = '';
                    if (typeof QRCode !== 'undefined') {
                        // يحتوي الرمز على الرقم التسلسلي فقط لحماية الخصوصية
                        new QRCode(qrBox, {
                            text: data.member_id,
                            width: 150,
                            height: 150
                        });
                    }
                }

                const resultBox = document.getElementById('registerResult');
                if (resultBox) resultBox.classList.add('active');

                showFormMessage(regForm, 'تم تسجيل طلبك بنجاح وهو الآن قيد المراجعة.', false);
                regForm.reset();
            } catch (err) {
                console.error('Registration error:', err);
                showFormMessage(regForm, 'تعذر الاتصال بالخادم. تأكد من الإنترنت وحاول مرة أخرى.');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    if (submitBtn.tagName === 'INPUT') {
                        submitBtn.value = originalLabel;
                    } else {
                        submitBtn.textContent = originalLabel;
                    }
                }
            }
        });
    }

    // 2. التحقق من المنخرط بالرقم التسلسلي الدقيق فقط
    const searchBtn = document.getElementById('searchMemberBtn');
    if (searchBtn) {
        searchBtn.addEventListener('click', async () => {
            const inputEl = document.getElementById('searchMemberInput');
            const out = document.getElementById('searchMemberOutput');
            if (!inputEl || !out) return;

            const q = inputEl.value.trim().toUpperCase();
            if (q.length < 4) {
                renderSearchMessage(out, 'أدخل الرقم التسلسلي الكامل (مثال: OMSA-2026-A1B2C3).');
                return;
            }

            if (!window.omsaSupabase) {
                renderSearchMessage(out, 'الاتصال بقاعدة البيانات غير مهيأ بعد.');
                return;
            }

            renderSearchMessage(out, 'جاري البحث...', false);

            try {
                const { data, error } = await window.omsaSupabase.rpc('verify_member', {
                    p_query: q
                });

                if (error) {
                    renderSearchMessage(out, 'تعذر تنفيذ البحث حالياً، حاول مرة أخرى.');
                    return;
                }

                if (data) {
                    renderMemberCard(out, data);
                } else {
                    renderSearchMessage(out, 'لم يتم العثور على سجل مطابق. تأكد من الرقم التسلسلي.');
                }
            } catch (err) {
                console.error('Search error:', err);
                renderSearchMessage(out, 'حدث خطأ في الاتصال بالخادم.');
            }
        });
    }
});
