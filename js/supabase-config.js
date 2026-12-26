// إعدادات الاتصال العامة بـ Supabase
// تحذير: ضع هنا رابط المشروع والمفتاح العام فقط (anon أو publishable).
// لا تضع المفتاح السري (service_role أو secret) في هذا الملف أبداً.
(function () {
    const SUPABASE_URL = 'ضع_رابط_المشروع_هنا';
    const SUPABASE_PUBLIC_KEY = 'ضع_المفتاح_العام_هنا';

    if (
        window.supabase &&
        typeof window.supabase.createClient === 'function' &&
        SUPABASE_URL.startsWith('https://') &&
        !SUPABASE_PUBLIC_KEY.includes('ضع_المفتاح')
    ) {
        window.omsaSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);
    } else {
        window.omsaSupabase = null;
    }
})();
