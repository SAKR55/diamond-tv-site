/* DIAMOND HUB — القيود المحاسبية وخطوات التسجيل في نظام الشركة لأدوات /tools (سند القبض/الصرف، الرواتب، الإهلاك، الزكاة، القرض، الضريبة، نهاية الخدمة، الاستقطاع). */
(function () {
  'use strict';
  var slug = (location.pathname.match(/\/tools\/([^\/]+)/) || [])[1]; if (!slug) return;
  var $ = function (s) { return document.querySelector(s); };
  var N = function (x) { return (isFinite(x) ? x : 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var P = function (s) { return parseFloat(String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[٬,]/g, '')) || 0; };
  var V = function (id) { var e = document.getElementById(id); return e ? e.value : ''; };
  var E = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var D = function (a, v) { return [a, v, 0]; }, C = function (a, v) { return [a, 0, v]; };
  var GEN = ['افتح الحسابات العامة ← قيود اليومية ← «قيد جديد».', 'اختر نوع القيد وتاريخه والفترة المفتوحة، واربطه برقم المستند.', 'أدخل الأسطر كما في الجدول: الحساب ثم المبلغ في المدين أو الدائن مع مركز التكلفة والطرف عند الحاجة.', 'تأكد أن إجمالي المدين = إجمالي الدائن، وأرفق المستند واكتب البيان.', 'احفظ ثم اعتمد ثم رحّل القيد، وراجع ميزان المراجعة وكشف حساب الأستاذ.', 'لا تعدّل قيدًا مرحّلًا: اعكسه بقيد عكسي وأنشئ قيدًا صحيحًا.'];
  var B = {};

  /* ===== سند القبض / الصرف ===== */
  var PUR = { r: [['cust', 'تحصيل من عميل (سداد فاتورة)'], ['sale', 'إيراد / مبيعات نقدية'], ['adv', 'دفعة مقدمة من عميل'], ['cap', 'إيداع رأس مال من المالك'], ['loanin', 'استلام قرض / تمويل'], ['empret', 'سداد سلفة موظف']], p: [['sup', 'سداد مورد'], ['exp', 'مصروف'], ['sal', 'صرف رواتب'], ['emp', 'سلفة / عهدة موظف'], ['draw', 'مسحوبات المالك'], ['asset', 'شراء أصل ثابت'], ['loanp', 'سداد قسط قرض'], ['vatp', 'سداد ضريبة القيمة المضافة للهيئة']] };
  B['receipt-payment-voucher'] = function () {
    var t = V('vt') === 'p' ? 'p' : 'r', a = P(V('va')), x = V('vx'), m = V('vm') || 'نقدًا';
    var acct = /شيك/.test(m) ? (t === 'r' ? 'أوراق قبض (شيكات)' : 'أوراق دفع (شيكات)') : (/نقد/.test(m) ? 'الصندوق' : 'البنك');
    var purp = (document.getElementById('acxPur') || {}).value; var list = PUR[t]; if (!list.some(function (z) { return z[0] === purp; })) purp = list[0][0];
    var net = a, vat = 0; if (x === 'inc') { net = a / 1.15; vat = a - net; } else if (x === 'add') { vat = a * 0.15; a = net + vat; }
    var L, why, steps;
    var who = V('vw') ? ' — ' + V('vw') : '';
    if (t === 'r') {
      if (purp === 'cust') { L = [D(acct, a), C('العملاء (ذمم مدينة)' + who, a)]; why = 'تحصيل لدين سابق: نقدية تزيد (مدين) وذمة العميل تنقص (دائن)، دون إيراد جديد.'; steps = ['سجّل السند في وحدة الخزينة ← سند قبض واختر العميل.', 'اربط السند بالفاتورة المفتوحة ليقفلها النظام (Reconcile).', 'تأكد أن رصيد العميل في كشف حسابه انخفض بالمبلغ.']; }
      else if (purp === 'sale') { L = [D(acct, a), C('إيراد المبيعات', net)]; if (vat) L.push(C('ضريبة القيمة المضافة المستحقة', vat)); why = 'بيع نقدي: يُعترف بالإيراد عند القبض، وضريبة المخرجات التزام للهيئة.'; steps = ['الأفضل إصدار فاتورة ضريبية ثم سند قبض مرتبطًا بها بدل قيد مباشر.', 'تأكد من ربط الصنف بحساب الإيراد وتكلفة المبيعات.']; }
      else if (purp === 'adv') { L = [D(acct, a), C('دفعات مقدمة من العملاء (التزام عقد)', net)]; if (vat) L.push(C('ضريبة القيمة المضافة المستحقة', vat)); why = 'ما قُبض قبل التسليم التزام تجاه العميل لا إيراد (IFRS 15)؛ يُحوَّل إلى إيراد عند التنفيذ.'; steps = ['سجّل السند على حساب «دفعات مقدمة» مع اسم العميل.', 'عند إصدار الفاتورة النهائية قاصّ الدفعة المقدمة من مستحق العميل.']; }
      else if (purp === 'cap') { L = [D(acct, a), C('رأس المال / جاري الشريك', a)]; why = 'مساهمة المالك تزيد الأصول وحقوق الملكية معًا.'; steps = ['وثّق قرار الشركاء/عقد التأسيس قبل القيد.', 'سجّل على حساب جاري الشريك أو زيادة رأس المال حسب الحالة.']; }
      else if (purp === 'loanin') { L = [D(acct, a), C('قروض / تمويل', a)]; why = 'نقدية تدخل مقابل التزام بالسداد، لا إيراد.'; steps = ['أرفق عقد التمويل وجدول السداد.', 'أنشئ جدول أقساط في النظام لقيد الفوائد شهريًا.']; }
      else { L = [D(acct, a), C('سلف الموظفين', a)]; why = 'السلفة ذمة مدينة على الموظف تنقص بسدادها.'; steps = ['سجّل السند باسم الموظف وأغلق رصيد سلفته.']; }
    } else {
      if (purp === 'sup') { L = [D('الموردون (ذمم دائنة)' + who, a), C(acct, a)]; why = 'سداد التزام قائم: ينقص الالتزام (مدين) وتخرج النقدية (دائن) دون مصروف جديد.'; steps = ['من وحدة المدفوعات اختر المورد والفاتورة المفتوحة وحدد طريقة الدفع.', 'استوفِ اعتماد الصرف حسب مصفوفة الصلاحيات.', 'طابق كشف المورد مع رصيد الأستاذ.']; }
      else if (purp === 'exp') { L = [D('المصروف المعني', net)]; if (vat) L.push(D('ضريبة القيمة المضافة (مدخلات)', vat)); L.push(C(acct, a)); why = 'المصروف يقلل الأرباح (مدين)، وضريبة المدخلات أصل يُخصم من المخرجات إن توفرت فاتورة ضريبية.'; steps = ['اختر حساب المصروف الصحيح ومركز التكلفة.', 'أرفق الفاتورة الضريبية وسجّل ضريبة المدخلات.']; }
      else if (purp === 'sal') { L = [D('رواتب مستحقة الدفع', a), C(acct, a)]; why = 'تُسدَّد من الراتب المستحق الذي قُيِّد مصروفًا نهاية الشهر؛ لا مصروف جديد عند الدفع.'; steps = ['قيّد الاستحقاق من مسير الرواتب أولًا، ثم نفّذ الصرف عبر ملف حماية الأجور.']; }
      else if (purp === 'emp') { L = [D('سلف الموظفين (عهد)', a), C(acct, a)]; why = 'السلفة ذمة على الموظف وليست مصروفًا حتى تُسوّى بمستندات.'; steps = ['حدد موعد التسوية أو خطة الخصم من الراتب.']; }
      else if (purp === 'draw') { L = [D('مسحوبات المالك', a), C(acct, a)]; why = 'السحب الشخصي يخفض حقوق الملكية وليس مصروفًا تشغيليًا.'; steps = ['وقّع المالك على السند وسجله على جاري الشريك/المسحوبات.']; }
      else if (purp === 'asset') { L = [D('أصل ثابت (بالتكلفة)', net)]; if (vat) L.push(D('ضريبة القيمة المضافة (مدخلات)', vat)); L.push(C(acct, a)); why = 'الأصل يُرسمل بتكلفته ثم يُهلك على عمره (IAS 16).'; steps = ['أنشئ بطاقة أصل ثابت بالفئة والعمر وطريقة الإهلاك.', 'اربط البطاقة بالفاتورة.']; }
      else if (purp === 'loanp') { L = [D('قروض / تمويل (أصل القسط)', a), C(acct, a)]; why = 'مثال مبسط: القسط كله أصل؛ إن تضمّن فائدة فافصلها في سطر «مصروف فوائد».'; steps = ['راجع جدول الإطفاء لتفصيل الأصل والفائدة.']; }
      else { L = [D('ضريبة القيمة المضافة — صافي مستحق', a), C(acct, a)]; why = 'سداد صافي الضريبة بعد مقاصة المدخلات بالمخرجات.'; steps = ['سدّد عبر «سداد» ثم أرفق الإيصال بإقرار الفترة.']; }
    }
    return { title: 'قيد السند (' + (t === 'r' ? 'قبض' : 'صرف') + ')', pre: '<p><label>الغرض من السند: <select id="acxPur">' + list.map(function (z) { return '<option value="' + z[0] + '"' + (z[0] === purp ? ' selected' : '') + '>' + z[1] + '</option>'; }).join('') + '</select></label></p>', ent: [{ t: 'قيد السند — ' + m, l: L }], why: [why], steps: steps };
  };

  /* ===== رواتب ===== */
  B['payroll-calculator-saudi'] = function () {
    var Em = window.E || [], T = { t: 0, ins: 0, ded: 0, net: 0, er: 0 }; if (typeof window.calc !== 'function') return null;
    Em.forEach(function (e) { var c = window.calc(e); T.t += c.tot; T.ins += c.ded; T.ded += P(e.d); T.net += c.net; T.er += c.er; });
    var erIns = T.er - T.t;
    return { title: 'قيود مسير الرواتب لهذا الشهر', ent: [
      { t: 'قيد 1 — استحقاق الرواتب والتأمينات', l: [D('مصروف الرواتب والبدلات', T.t), D('مصروف تأمينات اجتماعية (حصة المنشأة)', erIns), C('تأمينات اجتماعية مستحقة (حصة العامل + المنشأة)', T.ins + erIns), C('سلف/خصومات الموظفين', T.ded), C('رواتب مستحقة الدفع (صافي)', T.net)] },
      { t: 'قيد 2 — صرف الرواتب عبر البنك', l: [D('رواتب مستحقة الدفع', T.net), C('البنك', T.net)] },
      { t: 'قيد 3 — سداد التأمينات للمؤسسة العامة', l: [D('تأمينات اجتماعية مستحقة', T.ins + erIns), C('البنك', T.ins + erIns)] }], why: ['الراتب يُستحق بنهاية الشهر فيُثبت مصروفًا والتزامًا ثم يُسدَّد (IAS 19).', 'حصة العامل في التأمينات تُستقطع من راتبه فتُسجَّل التزامًا لا مصروفًا؛ أما حصة المنشأة فمصروف.', 'خصومات السلف تقفل ذمم الموظفين.'], steps: ['اعتمد المسير من وحدة الرواتب بعد مراجعة الحضور والبدلات والخصومات.', 'أنشئ ملف حماية الأجور (WPS) وارفعه للبنك.', 'قيّد الصرف وأصدر سند راتب لكل موظف.', 'سدّد التأمينات خلال الشهر التالي وأرفق الإيصال.'] };
  };

  /* ===== استقطاع ===== */
  B['withholding-tax-calculator-saudi'] = function () {
    var o = $('#out'); if (!o) return null; var tx = o.innerText.replace(/\s+/g, ' '), g = P((tx.match(/المبلغ الإجمالي\s*([\d,\.]+)/) || [])[1]), w = P((tx.match(/ضريبة الاستقطاع\s*([\d,\.]+)/) || [])[1]);
    if (!g) return null; var n = g - w; return { title: 'قيد دفع مبلغ خاضع للاستقطاع', ent: [{ t: 'قيد 1 — إثبات الدفع والاستقطاع', l: [D('المصروف / الخدمة', g), C('ضريبة الاستقطاع المستحقة', w), C('البنك / المورد غير المقيم', n)] }, { t: 'قيد 2 — سداد الضريبة للهيئة', l: [D('ضريبة الاستقطاع المستحقة', w), C('البنك', w)] }], why: ['الضريبة تُحجز من المبلغ المدفوع للمستفيد غير المقيم وتُسدَّد للهيئة، فهي التزام على المنشأة لا مصروف إضافي (إلا عند الدفع الصافي «غروس أب»).'], steps: ['سجّل فاتورة المورد بكامل المبلغ ثم طبّق رمز ضريبة الاستقطاع على سطر الدفع.', 'سدّد الضريبة خلال 10 أيام من نهاية الشهر عبر نظام سداد.', 'قدّم نموذج الاستقطاع الشهري وأرفق الإيصال.'] };
  };

  /* ===== إهلاك ===== */
  B['depreciation-calculator'] = function () {
    var c = P(V('co')), s = P(V('sv')), y = P(V('lf')), md = V('md'); if (!c || !y) return null; var first = c - s; var o = $('#out'); var m = o && o.innerText.replace(/\s+/g, ' ').match(/إهلاك السنة الأولى\s*([\d,\.]+)/); var d1 = m ? P(m[1]) : (md === 'sl' ? first / y : 0);
    return { title: 'قيود الأصل (' + (V('nm') || 'الأصل') + ')', ent: [{ t: 'قيد 1 — شراء الأصل ورسملته', l: [D('أصل ثابت — ' + (V('nm') || 'الأصل'), c), C('البنك / الموردون', c)] }, { t: 'قيد 2 — إهلاك السنة الأولى (يتكرر كل سنة بالقسط في الجدول)', l: [D('مصروف الإهلاك', d1), C('مجمع الإهلاك', d1)] }, { t: 'قيد 3 — بيع/استبعاد الأصل في نهاية عمره بقيمة الخردة', l: [D('البنك', s), D('مجمع الإهلاك', c - s), C('أصل ثابت — ' + (V('nm') || 'الأصل'), c)] }], why: ['الأصل يُسجَّل بتكلفته ثم يُوزَّع الإهلاك على عمره فيُحمَّل مصروفًا سنويًا مقابل مجمع إهلاك (IAS 16).', 'المجمع حساب مقابل للأصل رصيده دائن فيُطرح من التكلفة في الميزانية.'], steps: ['افتح الأصول الثابتة ← أصل جديد: الفئة، التاريخ، التكلفة ' + N(c) + '، الخردة ' + N(s) + '، العمر ' + y + ' سنة، الطريقة.', 'شغّل احتساب الإهلاك الشهري ثم رحّل القيود الناتجة.', 'عند الاستبعاد استخدم «بيع/استبعاد أصل» ليحسب النظام الربح أو الخسارة.'] };
  };

  /* ===== زكاة ===== */
  B['zakat-calculator'] = function () {
    var gp = P(V('gp')), cash = P(V('cash')), g = P(V('gold')) * gp, tr = P(V('trade')), rc = P(V('recv')), lb = P(V('liab')), tot = cash + g + tr + rc - lb, due = gp > 0 && tot >= 85 * gp ? tot * 0.025 : 0; if (!due) return null;
    return { title: 'قيود الزكاة', ent: [{ t: 'قيد 1 — إثبات الزكاة المستحقة', l: [D('مصروف الزكاة', due), C('مخصص الزكاة المستحقة', due)] }, { t: 'قيد 2 — سداد الزكاة للهيئة', l: [D('مخصص الزكاة المستحقة', due), C('البنك', due)] }], why: ['للمنشآت الخاضعة للهيئة تُحسب الزكاة على الوعاء الزكوي في الإقرار وتُقيَّد مصروفًا بمخصص، وهذه حاسبة أفراد مبسطة.', 'للفرد الزكاة عبادة تُخرج من المال ولا قيد لها في دفاتر شركة.'], steps: ['قدّم إقرار الزكاة السنوي خلال 120 يومًا من نهاية السنة المالية.', 'سجّل المخصص قبل الإقرار ثم سدّد عبر سداد وأرفق الشهادة.'] };
  };

  /* ===== قرض ===== */
  B['loan-calculator'] = function () {
    var a = P(V('a')), r = P(V('r')), y = P(V('y')); if (!a || !y) return null; var n = Math.round(y * 12), flat = V('m') === 'flat', mp, i1, p1;
    if (flat) { var tot = a * (1 + r / 100 * y); mp = tot / n; p1 = a / n; i1 = mp - p1; } else { var i2 = r / 1200; mp = i2 ? a * i2 / (1 - Math.pow(1 + i2, -n)) : a / n; i1 = a * i2; p1 = mp - i1; }
    return { title: 'قيود التمويل / القرض', ent: [{ t: 'قيد 1 — استلام التمويل', l: [D('البنك', a), C('قروض / تمويل بنكي', a)] }, { t: 'قيد 2 — القسط الأول (أصل ' + N(p1) + ' + ربح/فائدة ' + N(i1) + ')', l: [D('قروض / تمويل بنكي', p1), D('مصروف فوائد / تكلفة تمويل', i1), C('البنك', mp)] }], why: ['استلام القرض لا يؤثر على الأرباح: نقدية مقابل التزام.', 'كل قسط يتكون من أصل ينقص الالتزام وربح يُحمَّل على الفترة، ويتغير التقسيم بحسب طريقة الحساب' + (flat ? ' (الثابتة: توزيع متساوٍ).' : ' (المتناقصة: الفائدة أعلى في البداية).')], steps: ['أنشئ عقد التمويل في وحدة القروض بالمبلغ والمعدل والمدة وتاريخ الاستحقاق.', 'ولّد جدول السداد، وصنّف الجزء المتداول (أقساط 12 شهرًا) عن غير المتداول.', 'عند كل قسط سجّل الدفع من البنك وفق الجدول، وراجع الفائدة المستحقة في الإقفال.'] };
  };

  /* ===== ضريبة مضافة ===== */
  B['vat-calculator'] = function () {
    var a = P(V('a')), r = P(V('r')) / 100; if (!a) return null; var net, vat, tot; if (V('m') === 'ext') { tot = a; net = a / (1 + r); vat = a - net; } else { net = a; vat = a * r; tot = a + vat; }
    return { title: 'قيود المبيعات والمشتريات الخاضعة للضريبة', ent: [{ t: 'مبيعات آجلة', l: [D('العملاء', tot), C('إيراد المبيعات', net), C('ضريبة القيمة المضافة المستحقة (مخرجات)', vat)] }, { t: 'مشتريات آجلة', l: [D('المخزون / المصروف', net), D('ضريبة القيمة المضافة (مدخلات)', vat), C('الموردون', tot)] }, { t: 'تسوية الإقرار — سداد صافي الضريبة', l: [D('ضريبة القيمة المضافة المستحقة (مخرجات)', vat), C('ضريبة القيمة المضافة (مدخلات)', vat * 0.4), C('البنك (صافي السداد، مثال)', vat * 0.6)] }], why: ['المخرجات التزام للهيئة والمدخلات أصل قابل للخصم، والفرق يُسدَّد أو يُستردّ.', 'القيد الثالث مثال بافتراض مدخلات 40% من المخرجات للتوضيح.'], steps: ['فعّل رموز الضريبة (15%، صفري، معفى) في دليل الحسابات.', 'تأكد من إصدار فواتير ضريبية متوافقة مع فاتورة (ZATCA).', 'في نهاية الفترة شغّل تقرير الضريبة، وقدّم الإقرار وسدّد الصافي.'] };
  };

  /* ===== نهاية الخدمة ===== */
  B['end-of-service-calculator-saudi'] = function () {
    var s = P(V('s')); if (!s) return null; var yrs = P(V('y')) + P(V('mo')) / 12 + P(V('d')) / 365, full = yrs <= 5 ? yrs * s / 2 : 5 * s / 2 + (yrs - 5) * s, f = 1;
    if (V('w') === 'r') f = yrs < 2 ? 0 : yrs < 5 ? 1 / 3 : yrs < 10 ? 2 / 3 : 1; var amt = full * f; if (!amt) return null; var m = amt / Math.max(yrs * 12, 1);
    return { title: 'قيود مكافأة نهاية الخدمة', ent: [{ t: 'قيد دوري شهري — تكوين المخصص (≈ ' + N(m) + ' شهريًا)', l: [D('مصروف مكافأة نهاية الخدمة', m), C('مخصص مكافأة نهاية الخدمة', m)] }, { t: 'قيد عند انتهاء الخدمة — صرف المكافأة', l: [D('مخصص مكافأة نهاية الخدمة', amt), C('البنك', amt)] }], why: ['المكافأة التزام يتراكم بالخدمة، فيُحمَّل كل شهر مصروفًا بدل تحميلها كلها عند الخروج (IAS 19).', 'عند الصرف يُسدَّد من المخصص، ويُحمَّل أي نقص على مصروف الفترة.'], steps: ['احسب المخصص لكل موظف شهريًا من وحدة الموارد البشرية (أو تقييم اكتواري عند الحاجة).', 'عند الاستقالة أو الإنهاء أصدر مخالصة نهائية تتضمن المكافأة والإجازات المستحقة.', 'اصرف عبر البنك وأقفل ذمة الموظف.'] };
  };

  /* ===== العرض ===== */
  var host = null, cache = '';
  function tbl(L) { var td = 0, tc = 0, rows = L.filter(function (x) { return x[1] > 0.0049 || x[2] > 0.0049; }).map(function (x) { td += x[1]; tc += x[2]; return '<tr><td' + (x[2] ? ' style="padding-inline-start:24px"' : '') + '>' + E(x[0]) + '</td><td>' + (x[1] > 0.0049 ? N(x[1]) : '') + '</td><td>' + (x[2] > 0.0049 ? N(x[2]) : '') + '</td></tr>'; }).join(''); return '<table class="acx-e"><tr><th>الحساب</th><th>مدين</th><th>دائن</th></tr>' + rows + '<tr class="acx-t"><td>الإجمالي ' + (Math.abs(td - tc) < 0.01 ? '✅ متوازن' : '⚠️ غير متوازن') + '</td><td>' + N(td) + '</td><td>' + N(tc) + '</td></tr></table>'; }
  function render() {
    var r; try { r = B[slug](); } catch (e) { r = null; }
    if (!host) { host = document.createElement('section'); host.className = 'acx'; host.id = 'acxPanel'; var a = $('#doc') ? ($('#doc').closest('.card') || $('#doc')) : ($('#out') || ($('#pb') && $('#pb').closest('.sc')) || $('#u-app') || $('main') || document.body); if (a.parentNode && a !== document.body) a.parentNode.insertBefore(host, a.nextSibling); else document.body.appendChild(host); }
    var h;
    if (!r) h = '<h3>📒 القيود المحاسبية وخطوات التسجيل</h3><p class="acx-m">أدخل القيم أعلاه لتظهر القيود الكاملة وخطوات تسجيلها في نظام شركتك.</p>';
    else {
      h = '<h3>📒 ' + E(r.title) + ' وخطوات تسجيلها في نظام الشركة</h3>' + (r.pre || '');
      r.ent.forEach(function (e) { h += '<div class="acx-b"><b>' + E(e.t) + '</b>' + tbl(e.l) + '</div>'; });
      h += '<h4>📘 لماذا هذه القيود؟</h4><ul class="acx-w">' + r.why.map(function (w) { return '<li>' + E(w) + '</li>'; }).join('') + '</ul>';
      var li = function (a) { return '<ol class="acx-s">' + a.map(function (s, i) { return '<li><i>' + (i + 1) + '</i><span>' + E(s) + '</span></li>'; }).join('') + '</ol>'; };
      h += '<h4>🧭 خطوات تنفيذ العملية في النظام</h4>' + li(r.steps) + '<h4>📒 إدخال القيد في دفتر اليومية</h4>' + li(GEN) + '<p class="acx-m">أسماء الحسابات توضيحية؛ استبدلها بحسابات دليل شركتك، ولا يغني هذا عن مراجعة محاسب قانوني.</p>';
    }
    if (h === cache) return; var sel = document.activeElement && document.activeElement.id === 'acxPur'; cache = h; host.innerHTML = h; if (sel) { var s = document.getElementById('acxPur'); if (s) s.focus(); }
  }
  var st = document.createElement('style'); st.textContent = '.acx{margin:18px auto;max-width:900px;background:#fff;border:1px solid #e4ddfb;border-radius:16px;padding:16px}.acx h3{margin:0 0 8px;font-size:1.05rem}.acx h4{margin:14px 0 6px}.acx-b{margin:10px 0}.acx-b>b{display:block;margin-bottom:4px;font-size:.92rem}.acx-e{width:100%;border-collapse:collapse;font-size:.9rem}.acx-e th,.acx-e td{border:1px solid #e5e7eb;padding:6px 8px;text-align:start}.acx-e th{background:#f5f3ff}.acx-e td:nth-child(n+2),.acx-e th:nth-child(n+2){text-align:center;white-space:nowrap}.acx-t td{font-weight:800;background:#f8fafc}.acx-w{padding-inline-start:18px;line-height:1.9}.acx-s{list-style:none;margin:0;padding:0;line-height:1.9}.acx-s li{display:flex;gap:10px;margin:6px 0}.acx-s i{flex:none;width:24px;height:24px;border-radius:50%;background:#ede9fe;color:#5b21b6;font:700 .8rem/24px Cairo,sans-serif;text-align:center;font-style:normal;margin-top:3px}.acx-m{color:#6b7280;font-size:.85rem}@media print{.acx{display:none}}';
  document.head.appendChild(st);
  var tm; function sched() { clearTimeout(tm); tm = setTimeout(render, 250); }
  ['input', 'change', 'click'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target && e.target.closest && e.target.closest('#acxPanel') && ev !== 'change') return; sched(); }); });
  var tgt = $('#doc') || $('#out') || $('.u-out') || document.body; try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
  window.addEventListener('load', function () { setTimeout(render, 600); }); setTimeout(render, 900);
})();
