(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const source = $('source');
  const file = $('file');
  let fileText = '';
  let lastReport = null;
  const example = source.value;

  function useTab(which) {
    const paste = which === 'paste';
    $('pasteTab').setAttribute('aria-selected', String(paste));
    $('fileTab').setAttribute('aria-selected', String(!paste));
    $('pastePane').classList.toggle('hide', !paste);
    $('filePane').classList.toggle('hide', paste);
  }
  $('pasteTab').addEventListener('click', () => useTab('paste'));
  $('fileTab').addEventListener('click', () => useTab('file'));
  file.addEventListener('change', async () => {
    fileText = '';
    const f = file.files && file.files[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
      file.value = '';
      $('status').textContent = 'الملف أكبر من 2 ميغابايت. اختر ملفًا أصغر.';
      return;
    }
    try {
      fileText = await f.text();
      $('status').textContent = 'تم تحميل ' + f.name + ' محليًا. اضغط «ابدأ الفحص». لم يُرفع الملف.';
    } catch (_) {
      $('status').textContent = 'تعذرت قراءة الملف؛ جرّب حفظه بترميز UTF-8.';
    }
  });
  $('clear').addEventListener('click', () => {
    source.value = example;
    file.value = '';
    fileText = '';
    $('status').textContent = 'أُعيد مثال الصفحة.';
    $('empty').classList.remove('hide');
    $('results').classList.add('hide');
    $('report').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function cleanText(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function nodeLabel(el) {
    const tag = (el.tagName || 'node').toLowerCase();
    const id = el.id ? '#' + el.id : '';
    const cls = el.classList && el.classList.length ? '.' + Array.from(el.classList).slice(0, 2).join('.') : '';
    return '<' + tag + id + cls + '>';
  }
  function accessibleName(el, doc) {
    const aria = cleanText(el.getAttribute('aria-label'));
    if (aria) return aria;
    const labelled = cleanText(el.getAttribute('aria-labelledby'));
    if (labelled) {
      const text = labelled.split(/\s+/).map(id => doc.getElementById(id)).filter(Boolean).map(n => cleanText(n.textContent)).join(' ');
      if (text) return text;
    }
    if (el.labels && el.labels.length) {
      const text = Array.from(el.labels).map(x => cleanText(x.textContent)).join(' ');
      if (text) return text;
    }
    const title = cleanText(el.getAttribute('title'));
    if (title) return title;
    const alt = cleanText(el.getAttribute('alt'));
    if (alt) return alt;
    const value = cleanText(el.getAttribute('value'));
    if (value && /^(input|button)$/i.test(el.tagName)) return value;
    return cleanText(el.textContent);
  }
  function scan(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const out = [];
    const add = (status, title, why, wcag, fix, elements) => out.push({
      status, title, why, wcag, fix,
      examples: (elements || []).slice(0, 8).map(nodeLabel),
      affected: (elements || []).length
    });
    const root = doc.documentElement;
    const lang = cleanText(root.getAttribute('lang'));
    if (!lang) add('fail', 'لغة الصفحة غير محددة', 'غياب lang يجعل قارئ الشاشة يخمن لغة النطق.', 'WCAG 3.1.1 · مستوى A', 'أضف lang="ar" أو رمز اللغة الرئيسية المناسب إلى عنصر <html>.');
    else add('pass', 'لغة الصفحة محددة', 'وجدنا رمز لغة على عنصر الصفحة.', 'WCAG 3.1.1 · مستوى A');

    const title = cleanText(doc.querySelector('title') && doc.querySelector('title').textContent);
    if (!title) add('fail', 'عنوان الصفحة مفقود', 'عنوان الصفحة يساعد المستخدمين على تمييز التبويب وفهم وجهته.', 'WCAG 2.4.2 · مستوى A', 'أضف عنوانًا موجزًا داخل <title> يصف محتوى الصفحة.');
    else add('pass', 'عنوان الصفحة موجود', 'يوجد نص داخل عنصر title.', 'WCAG 2.4.2 · مستوى A');

    const h1 = Array.from(doc.querySelectorAll('h1'));
    if (!h1.length) add('fail', 'لا يوجد عنوان رئيسي H1', 'العنوان الرئيسي يوضح موضوع الصفحة ويساعد التنقل بالعناوين.', 'إرشاد بنيوي', 'أضف عنوانًا رئيسيًا واضحًا باستخدام <h1>.');
    else if (h1.length > 1) add('warn', 'يوجد أكثر من H1', 'قد يكون ذلك صحيحًا في بعض البنى، لكن تحقق من وجود عنوان رئيسي واضح واحد وتسلسل منطقي.', 'إرشاد بنيوي', 'راجع ترتيب العناوين يدويًا.', h1);
    else add('pass', 'يوجد عنوان H1 واحد', 'وجدنا عنوانًا رئيسيًا واحدًا.', 'إرشاد بنيوي');

    const headings = Array.from(doc.querySelectorAll('h1,h2,h3,h4,h5,h6'));
    const skipped = [];
    let previous = 0;
    headings.forEach(h => {
      const level = Number(h.tagName.slice(1));
      if (previous && level > previous + 1) skipped.push(h);
      previous = level;
    });
    if (skipped.length) add('warn', 'تسلسل العناوين يتجاوز مستوى', 'الانتقال من H1 إلى H3 مثلًا قد يربك استعراض الصفحة بحسب العناوين.', 'WCAG 1.3.1 · مستوى A', 'رتّب مستويات العناوين دون تخطّي المستوى، ولا تستخدمها للتنسيق فقط.', skipped);
    else if (headings.length) add('pass', 'تسلسل العناوين بلا قفزات واضحة', 'لم نرصد تخطيًا لمستوى عنوان في ترتيب HTML.', 'WCAG 1.3.1 · مستوى A');

    const imgs = Array.from(doc.querySelectorAll('img:not([alt])'));
    if (imgs.length) add('fail', 'صور بلا خاصية alt', 'قارئ الشاشة لا يملك اسمًا بديلًا للصورة. الصورة الزخرفية تحتاج alt="" بدل حذف الخاصية.', 'WCAG 1.1.1 · مستوى A', 'أضف وصفًا موجزًا للصورة المفيدة أو alt="" للصورة الزخرفية.', imgs);
    else if (doc.querySelector('img')) add('pass', 'كل الصور تتضمن alt', 'وجود alt لا يثبت جودة الوصف؛ راجع أن النص يعبّر عن وظيفة الصورة.', 'WCAG 1.1.1 · مستوى A');

    const controls = Array.from(doc.querySelectorAll('input,select,textarea')).filter(el => !/^(hidden|submit|reset|button|image)$/i.test(el.getAttribute('type') || ''));
    const imageButtons = Array.from(doc.querySelectorAll('input[type="image"]'));
    imageButtons.forEach(el => controls.push(el));
    const unlabeled = controls.filter(el => !accessibleName(el, doc));
    if (unlabeled.length) add('fail', 'حقول نموذج بلا اسم واضح', 'placeholder وحده لا يغني عادةً عن اسم ثابت ومتاح لقارئ الشاشة.', 'WCAG 3.3.2 · مستوى A', 'اربط <label for> بمعرّف الحقل، أو أضف aria-label مناسبًا.', unlabeled);
    else if (controls.length) add('pass', 'حقول النماذج لها أسماء', 'وجدنا اسمًا قابلًا للقراءة لكل حقل مفحوص.', 'WCAG 4.1.2 · مستوى A');

    const nameless = Array.from(doc.querySelectorAll('a[href],button,[role="button"]')).filter(el => !accessibleName(el, doc));
    if (nameless.length) add('fail', 'روابط أو أزرار بلا اسم مفهوم', 'العنصر التفاعلي يحتاج نصًا أو تسمية برمجية تصف وجهته أو فعله.', 'WCAG 4.1.2 · مستوى A', 'أضف نصًا ظاهرًا أو aria-label وصفيًا؛ لا تعتمد على الأيقونة وحدها.', nameless);
    else if (doc.querySelector('a[href],button,[role="button"]')) add('pass', 'عناصر التفاعل تحمل أسماء', 'لم يُعثر على رابط أو زر بلا اسم ظاهر أو برمجي.', 'WCAG 4.1.2 · مستوى A');

    const duplicateIds = [];
    const ids = new Map();
    Array.from(doc.querySelectorAll('[id]')).forEach(el => {
      const id = el.id;
      if (!id) return;
      if (ids.has(id)) { duplicateIds.push(ids.get(id), el); }
      else ids.set(id, el);
    });
    if (duplicateIds.length) add('fail', 'معرّفات id مكررة', 'المعرّفات المكررة قد تربط التسميات أو الأزرار بالعنصر الخطأ.', 'سلامة بنية HTML · مراجعة المعرّفات الفريدة', 'اجعل كل id فريدًا في الصفحة وحدّث المراجع المرتبطة به.', duplicateIds);
    else add('pass', 'لا توجد معرّفات مكررة', 'كل معرّفات id التي عثرنا عليها فريدة.', 'فحص سلامة HTML');

    const noMain = !doc.querySelector('main,[role="main"]');
    if (noMain) add('warn', 'معلم main غير موجود', 'معلم المحتوى الرئيسي يسهّل تخطي قوائم التنقل المتكررة.', 'WCAG 1.3.1 · مستوى A', 'لفّ المحتوى الأساسي في <main>، واستخدمه مرة واحدة عادةً.');
    else add('pass', 'معلم المحتوى الرئيسي موجود', 'وجدنا main أو role="main".', 'WCAG 1.3.1 · مستوى A');

    const iframes = Array.from(doc.querySelectorAll('iframe:not([title]),iframe[title=""]'));
    if (iframes.length) add('fail', 'إطارات iframe بلا عنوان', 'يحتاج المستخدم إلى معرفة محتوى الإطار قبل الدخول إليه.', 'WCAG 4.1.2 · مستوى A', 'أضف title موجزًا يصف محتوى كل إطار.', iframes);
    const videos = Array.from(doc.querySelectorAll('video')).filter(v => !v.querySelector('track[kind="captions"],track[kind="subtitles"]'));
    if (videos.length) add('warn', 'فيديو بلا مسار ترجمة/تعليقات', 'لا يمكن للكود وحده معرفة ما إذا كانت هناك ترجمة مدمجة أو وصف بديل.', 'WCAG 1.2.2 · مستوى A', 'أضف captions متزامنة وراجع الصوت والصورة يدويًا.', videos);

    const emptyLinks = Array.from(doc.querySelectorAll('a[href="#"],a[href=""],a[href^="javascript:"]'));
    if (emptyLinks.length) add('warn', 'روابط بلا وجهة فعلية', 'الرابط الفارغ أو # قد يسبب انتقالًا مربكًا أو لا يؤدي إلى شيء.', 'إرشاد تنقل', 'استخدم زرًا للأفعال، أو ضع وجهة حقيقية للرابط.', emptyLinks);
    const blankLinks = Array.from(doc.querySelectorAll('a[target="_blank"]')).filter(a => !/\bnoopener\b/i.test(a.getAttribute('rel') || ''));
    if (blankLinks.length) add('warn', 'روابط تبويب جديد بلا noopener', 'أضف حماية للروابط التي تفتح نافذة جديدة، ووضّح ذلك للمستخدم عند الحاجة.', 'أمان وتجربة استخدام', 'أضف rel="noopener"، وأخبر المستخدم أن الرابط يفتح تبويبًا جديدًا.', blankLinks);

    const positiveTab = Array.from(doc.querySelectorAll('[tabindex]')).filter(el => Number(el.getAttribute('tabindex')) > 0);
    if (positiveTab.length) add('warn', 'ترتيب tabindex موجب', 'الأرقام الموجبة قد تجعل ترتيب لوحة المفاتيح غير متوقع.', 'WCAG 2.4.3 · مستوى A', 'احذف tabindex الموجب واعتمد ترتيب DOM الطبيعي.', positiveTab);
    const mouseOnly = Array.from(doc.querySelectorAll('[onclick],[onmousedown]')).filter(el => !/^(a|button|input|select|textarea|summary)$/i.test(el.tagName) && !el.hasAttribute('role') && !el.hasAttribute('tabindex'));
    if (mouseOnly.length) add('warn', 'تفاعل محتمل يعتمد على الفأرة', 'العناصر غير الدلالية التي تحمل حدث نقر قد لا تعمل بلوحة المفاتيح.', 'WCAG 2.1.1 · مستوى A', 'استخدم button أو رابطًا دلاليًا، أو أضف سلوك لوحة مفاتيح مكافئًا بعد المراجعة.', mouseOnly);

    const navs = Array.from(doc.querySelectorAll('nav')).filter(n => !accessibleName(n, doc));
    if (navs.length > 1) add('warn', 'معالم تنقل متعددة بلا أسماء مميزة', 'عند وجود أكثر من nav، سمِّ كل معلم لتمييزه في قارئ الشاشة.', 'WCAG 1.3.1 · مستوى A', 'أضف aria-label مختلفًا لكل منطقة تنقل.', navs);
    const tables = Array.from(doc.querySelectorAll('table')).filter(t => t.querySelector('td') && !t.querySelector('th'));
    if (tables.length) add('warn', 'جداول بيانات بلا رؤوس أعمدة', 'قد لا يفهم مستخدم قارئ الشاشة علاقة الخلايا بعناوينها.', 'WCAG 1.3.1 · مستوى A', 'أضف th مع scope مناسبًا، أو استخدم تخطيطًا لا يعتمد على جدول.', tables);

    const viewport = doc.querySelector('meta[name="viewport"]');
    if (!viewport) add('warn', 'وسم viewport غير موجود', 'قد تظهر الصفحة بمقياس غير مناسب على الهاتف.', 'توافق الأجهزة', 'أضف meta viewport قياسيًا، ثم راجع إعادة التدفق عند التكبير.');
    else add('pass', 'وسم viewport موجود', 'وجدنا إعداد عرض متوافقًا مع الأجهزة.', 'توافق الأجهزة');
    const description = doc.querySelector('meta[name="description"]');
    if (!description || !cleanText(description.getAttribute('content'))) add('info', 'وصف الصفحة لمحركات البحث غير موجود', 'هذا تنبيه لتحسين ظهور الصفحة، وليس حكمًا على إمكانية الوصول.', 'SEO', 'اكتب وصفًا فريدًا يلخص الصفحة في meta description.');

    const css = Array.from(doc.querySelectorAll('style')).map(s => s.textContent || '').join('\n');
    if (/outline\s*:\s*(none|0(?:\s*;|\s*!))/i.test(css) && !/:focus(?:-visible)?\b/i.test(css)) add('warn', 'قد يكون مؤشر التركيز مخفيًا', 'رصدنا إزالة outline في CSS دون نمط تركيز واضح ضمن الأنماط المضمنة. قد توجد أنماط خارجية لا يراها هذا الفحص.', 'WCAG 2.4.7 / 2.4.11 · مستوى AA', 'وفّر مؤشر تركيز مرئيًا عالي الوضوح، وراجع الصفحة مباشرة بلوحة المفاتيح.');
    else add('info', 'تحقق يدويًا من مؤشر التركيز', 'لا يمكن فحص ألوان وتأثيرات ملفات CSS الخارجية من مقتطف HTML وحده.', 'WCAG 2.4.7 / 2.4.11 · مستوى AA', 'جرّب Tab على الصفحة الحية وتأكد أن التركيز مرئي وغير محجوب.');

    return { title: title || 'صفحة بلا عنوان', language: lang || 'غير محددة', findings: out };
  }

  function render(report) {
    lastReport = report;
    $('empty').classList.add('hide');
    $('results').classList.remove('hide');
    const counts = { fail: 0, warn: 0, pass: 0, info: 0 };
    report.findings.forEach(x => counts[x.status]++);
    const score = Math.max(0, Math.min(100, 100 - counts.fail * 9 - counts.warn * 4 - counts.info));
    $('score').textContent = score;
    $('fails').textContent = counts.fail;
    $('warns').textContent = counts.warn;
    $('passes').textContent = counts.pass;
    $('total').textContent = report.findings.length;
    $('summary').textContent = 'الصفحة: ' + report.title + ' · اللغة: ' + report.language;
    const host = $('issues');
    host.replaceChildren();
    report.findings.forEach(item => {
      const article = document.createElement('article');
      article.className = 'a11y-issue ' + item.status;
      article.dataset.status = item.status;
      const label = item.status === 'fail' ? 'مشكلة' : item.status === 'warn' ? 'تنبيه' : item.status === 'pass' ? 'اجتاز' : 'معلومة';
      const h = document.createElement('h3'); h.textContent = label + ' · ' + item.title; article.appendChild(h);
      const p = document.createElement('p'); p.textContent = item.why; article.appendChild(p);
      const meta = document.createElement('div'); meta.className = 'meta'; meta.textContent = item.wcag + (item.affected ? ' · عناصر متأثرة: ' + item.affected : ''); article.appendChild(meta);
      if (item.fix) { const fix = document.createElement('p'); fix.textContent = 'طريقة المعالجة: ' + item.fix; article.appendChild(fix); }
      if (item.examples && item.examples.length) { const code = document.createElement('code'); code.textContent = item.examples.join('\n') + (item.affected > 8 ? '\n…' : ''); article.appendChild(code); }
      host.appendChild(article);
    });
    applyFilter('all');
    $('report').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function applyFilter(filter) {
    document.querySelectorAll('.a11y-filter').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    document.querySelectorAll('.a11y-issue').forEach(card => {
      card.classList.toggle('hide', filter !== 'all' && card.dataset.status !== filter);
    });
  }
  document.querySelectorAll('.a11y-filter').forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));

  $('scan').addEventListener('click', () => {
    const html = fileText || source.value;
    if (!cleanText(html)) { $('status').textContent = 'أدخل كود HTML أو ارفع ملفًا أولًا.'; return; }
    if (html.length > 2 * 1024 * 1024) { $('status').textContent = 'المحتوى أكبر من 2 ميغابايت.'; return; }
    try {
      const report = scan(html);
      report.checkedAt = new Date().toISOString();
      $('status').textContent = 'انتهى الفحص داخل المتصفح؛ لم يتم إرسال الكود.';
      render(report);
    } catch (err) {
      $('status').textContent = 'تعذر تحليل HTML. تحقق من النص ثم أعد المحاولة.';
    }
  });
  $('download').addEventListener('click', () => {
    if (!lastReport) return;
    const blob = new Blob([JSON.stringify(lastReport, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'website-accessibility-report.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('print').addEventListener('click', () => window.print());
})();
