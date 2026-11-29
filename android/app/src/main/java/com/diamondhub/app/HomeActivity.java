package com.diamondhub.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.List;

/** الشاشة الرئيسية الأصلية: بحث + أقسام + حاسبات + مفضلة + آخر المفتوح. */
public class HomeActivity extends Activity {
    private static final String BASE = "https://diamond-tv.shop";
    private LinearLayout content, results, resultsList;
    private LinearLayout favBox, recBox;

    private static final String[][] SECTIONS = {
            {"🛠", "كل الأدوات", "/tools/"}, {"📗", "إكسل ذكي", "/tools/smart-excel/"}, {"📘", "وورد ذكي", "/tools/smart-word/"}, {"🗓", "الاجتماعات والمواعيد", "/tools/meetings-pro/"}, {"🎭", "أنيميشن", "/studio/animation/"},
            {"🎬", "صانع الفيديو", "/studio/video/"}, {"🖼", "أدوات الصور", "/studio/photos/"},
            {"🎨", "محرر التصميم", "/studio/design/"}, {"🏪", "مصمم المتاجر", "/tools/landing-page-builder/"},
            {"💼", "السيرة الذاتية", "/cv/builder/"}, {"🧭", "المسارات", "/paths/"},
            {"🚀", "كورس Claude", "/claude/course/"}, {"📖", "المكتبة", "/library/"},
            {"🧮", "المحاسبة", "/accounting/"}, {"🛒", "التجارة الإلكترونية", "/ecommerce/"},
            {"🛍", "المتجر", "/store/"}, {"🐦", "مغرّد للإنجليزية", "/mugharrid/"}
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(Color.parseColor("#4c1d95"));
        Idx.load(this);

        ScrollView sv = new ScrollView(this);
        sv.setBackgroundColor(Color.parseColor("#f8fafc"));
        sv.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        sv.addView(col, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        setContentView(sv);

        // رأس
        LinearLayout head = new LinearLayout(this);
        head.setOrientation(LinearLayout.VERTICAL);
        head.setBackground(UI.bg(Color.parseColor("#4c1d95"), 0, this));
        head.setPadding(UI.dp(this, 18), UI.dp(this, 22), UI.dp(this, 18), UI.dp(this, 20));
        head.addView(UI.text(this, "💎 DIAMOND HUB", 24, Color.WHITE, true));
        TextView sub = UI.text(this, "أدوات واستوديو وتعلّم بالعربية — مجانًا", 13, Color.parseColor("#ddd6fe"), false);
        sub.setPadding(0, UI.dp(this, 4), 0, UI.dp(this, 12));
        head.addView(sub);
        final EditText q = new EditText(this);
        q.setHint("🔍 ابحث في أكثر من 1000 صفحة وأداة");
        q.setSingleLine(true);
        q.setTextSize(15);
        q.setTextColor(Color.parseColor("#0f172a"));
        q.setHintTextColor(Color.parseColor("#94a3b8"));
        q.setBackground(UI.bg(Color.WHITE, 12, this));
        q.setPadding(UI.dp(this, 14), UI.dp(this, 12), UI.dp(this, 14), UI.dp(this, 12));
        head.addView(q, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        col.addView(head);

        LinearLayout body = new LinearLayout(this);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setPadding(UI.dp(this, 14), 0, UI.dp(this, 14), UI.dp(this, 28));
        col.addView(body);

        // نتائج البحث
        results = new LinearLayout(this);
        results.setOrientation(LinearLayout.VERTICAL);
        results.setVisibility(View.GONE);
        resultsList = new LinearLayout(this);
        resultsList.setOrientation(LinearLayout.VERTICAL);
        results.addView(UI.heading(this, "نتائج البحث"));
        results.addView(resultsList);
        body.addView(results);

        content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        body.addView(content);

        content.addView(UI.heading(this, "الأقسام"));
        for (int i = 0; i < SECTIONS.length; i += 2) {
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            for (int k = 0; k < 2; k++) {
                if (i + k < SECTIONS.length) {
                    final String[] s = SECTIONS[i + k];
                    row.addView(UI.card(this, s[0], s[1], v -> openUrl(BASE + s[2])), UI.lp(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f, UI.dp(this, 4), UI.dp(this, 4), UI.dp(this, 4), UI.dp(this, 4)));
                } else {
                    row.addView(new View(this), UI.lp(0, 1, 1f, 0, 0, 0, 0));
                }
            }
            content.addView(row);
        }

        content.addView(UI.heading(this, "حاسبات أصلية (بدون إنترنت)"));
        LinearLayout calcRow = new LinearLayout(this);
        calcRow.setOrientation(LinearLayout.HORIZONTAL);
        String[][] calcs = {{"🧾", "ضريبة القيمة المضافة", "vat"}, {"🕌", "الزكاة", "zakat"}, {"🏦", "القروض والأقساط", "loan"}};
        for (final String[] c : calcs) {
            calcRow.addView(UI.card(this, c[0], c[1], v -> {
                Intent i = new Intent(this, CalcActivity.class);
                i.putExtra("type", c[2]);
                startActivity(i);
            }), UI.lp(0, ViewGroup.LayoutParams.MATCH_PARENT, 1f, UI.dp(this, 4), UI.dp(this, 4), UI.dp(this, 4), UI.dp(this, 4)));
        }
        content.addView(calcRow);

        favBox = new LinearLayout(this);
        favBox.setOrientation(LinearLayout.VERTICAL);
        recBox = new LinearLayout(this);
        recBox.setOrientation(LinearLayout.VERTICAL);
        content.addView(favBox);
        content.addView(recBox);

        q.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
            public void onTextChanged(CharSequence s, int a, int b, int c) {}
            public void afterTextChanged(Editable e) { doSearch(e.toString()); }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        fill(favBox, "⭐ المفضلة", Store.list(this, "fav"), "لم تضف شيئًا بعد. اضغط ☆ في أي صفحة داخل التطبيق.");
        fill(recBox, "🕘 آخر ما فتحته", Store.list(this, "rec"), null);
    }

    private void fill(LinearLayout box, String title, JSONArray a, String emptyMsg) {
        box.removeAllViews();
        if (a.length() == 0 && emptyMsg == null) return;
        box.addView(UI.heading(this, title));
        if (a.length() == 0) {
            box.addView(UI.text(this, emptyMsg, 13, Color.parseColor("#64748b"), false));
            return;
        }
        for (int i = 0; i < a.length() && i < 8; i++) {
            JSONObject o = a.optJSONObject(i);
            final String url = o.optString("u");
            box.addView(UI.rowItem(this, o.optString("t"), url.replace("https://diamond-tv.shop", ""), v -> openUrl(url)),
                    UI.lp(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, 0, 0, UI.dp(this, 3), 0, UI.dp(this, 3)));
        }
    }

    private void doSearch(String q) {
        resultsList.removeAllViews();
        if (q.trim().length() < 2) {
            results.setVisibility(View.GONE);
            content.setVisibility(View.VISIBLE);
            return;
        }
        content.setVisibility(View.GONE);
        results.setVisibility(View.VISIBLE);
        List<Idx.Item> r = Idx.search(q, 25);
        if (r.isEmpty()) {
            resultsList.addView(UI.text(this, "لا نتائج. جرّب كلمة أخرى.", 14, Color.parseColor("#64748b"), false));
            return;
        }
        for (final Idx.Item it : r) {
            resultsList.addView(UI.rowItem(this, it.t, it.d, v -> openUrl(BASE + it.u)),
                    UI.lp(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, 0, 0, UI.dp(this, 3), 0, UI.dp(this, 3)));
        }
    }

    private void openUrl(String url) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        i.setClass(this, MainActivity.class);
        startActivity(i);
    }
}
