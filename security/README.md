# دليل تقوية الأمان (خطوات تحتاج حسابك)

1. **Cloudflare أمام الموقع (مجاني):** أضف الدومين في Cloudflare ← غيّر الـNameservers ← SSL/TLS = Full (strict) ← Always Use HTTPS ← HSTS (6 أشهر). ثم Rules → Transform Rules → Modify Response Header وانسخ الترويسات من ملف `_headers` في جذر المستودع (GitHub Pages نفسه لا يقرأ هذا الملف).
2. **Firestore:** الصق `security/firestore.rules` في Firebase Console ← Firestore ← Rules بعد مراجعة أسماء المجموعات، واضبط claim `admin` لحسابك فقط. قيّد مفتاح الـAPI في Google Cloud Console على نطاقات `diamond-tv.shop`.
3. **GitHub:** فعّل 2FA، وSettings → Code security: Dependabot + Secret scanning + Push protection، وBranch protection على main.
4. **كلمة سر الإدارة:** طويلة وفريدة، وغيّرها دوريًا (دالة admin_* في Supabase تتحقق منها من الخادم).
5. **مفتاح Anthropic في لوحة مغرد:** لا تستخدمها من جهاز مشترك.
