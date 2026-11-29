# تطبيق DIAMOND HUB لأندرويد

تطبيق WebView احترافي يفتح https://diamond-tv.shop داخل تطبيق مستقل.

## المزايا
- شريط تقدّم، زر الرجوع يتنقّل داخل الموقع، والروابط الخارجية تُفتح في المتصفح.
- رفع الملفات والصور من الجهاز إلى الأدوات.
- **حفظ الملفات المولَّدة** (فيديو MP4، صور، ZIP، PDF) في مجلد «التنزيلات» تلقائيًا.
- إذن الميكروفون عند استخدام التسجيل الصوتي.
- صفحة «لا يوجد اتصال» مع إعادة المحاولة.

## بناء ملف APK (بدون تثبيت أي أدوات)
1. ادخل مستودع GitHub ← تبويب **Actions** ← **Build Android app** ← **Run workflow**.
2. بعد دقائق افتح التشغيل ونزّل **diamond-hub-debug-apk** ثم ثبّت الملف على الهاتف (يلزم السماح بالتثبيت من مصادر غير معروفة).

## النشر في Google Play
1. أنشئ مفتاح توقيع مرة واحدة: `keytool -genkey -v -keystore release.jks -alias diamond -keyalg RSA -keysize 2048 -validity 10000`
2. أضف في GitHub ← Settings ← Secrets ← Actions: `KEYSTORE_BASE64` (محتوى الملف بصيغة base64) و`KEYSTORE_PASSWORD` و`KEY_ALIAS` و`KEY_PASSWORD`.
3. شغّل الـ workflow فيُنتج **diamond-hub-release** (APK موقّع + AAB) لرفعه إلى Play Console.
4. احتفظ بملف المفتاح وكلمات المرور في مكان آمن؛ فقدانها يمنع تحديث التطبيق.
أيقونة المتجر 512×512 في `android/store-icon-512.png`.

## تغيير الرابط أو الاسم
- الرابط: `HOME` و`HOST` في `MainActivity.java`. الاسم: `AndroidManifest.xml`. الإصدار: `versionCode/versionName` في `app/build.gradle`.
