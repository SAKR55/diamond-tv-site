package com.diamondhub.app;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.ScrollView;
import android.widget.TextView;

import java.util.Locale;

/** حاسبات أصلية تعمل بدون إنترنت: الضريبة، الزكاة، القروض. */
public class CalcActivity extends Activity {
    private LinearLayout form;
    private TextView out;
    private String type;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        type = getIntent().getStringExtra("type");
        if (type == null) type = "vat";
        getWindow().setStatusBarColor(Color.parseColor("#4c1d95"));
        ScrollView sv = new ScrollView(this);
        sv.setBackgroundColor(Color.parseColor("#f8fafc"));
        sv.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        sv.addView(col);
        setContentView(sv);

        LinearLayout head = new LinearLayout(this);
        head.setBackgroundColor(Color.parseColor("#4c1d95"));
        head.setPadding(UI.dp(this, 16), UI.dp(this, 18), UI.dp(this, 16), UI.dp(this, 18));
        String title = type.equals("vat") ? "🧾 ضريبة القيمة المضافة" : type.equals("zakat") ? "🕌 حاسبة الزكاة" : "🏦 القروض والأقساط";
        head.addView(UI.text(this, title, 20, Color.WHITE, true));
        col.addView(head);

        form = new LinearLayout(this);
        form.setOrientation(LinearLayout.VERTICAL);
        form.setPadding(UI.dp(this, 16), UI.dp(this, 12), UI.dp(this, 16), UI.dp(this, 24));
        col.addView(form);

        if (type.equals("vat")) buildVat();
        else if (type.equals("zakat")) buildZakat();
        else buildLoan();

        out = UI.text(this, "", 16, Color.parseColor("#0f172a"), true);
        out.setBackground(UI.bg(Color.parseColor("#ede9fe"), 14, this));
        out.setPadding(UI.dp(this, 16), UI.dp(this, 14), UI.dp(this, 16), UI.dp(this, 14));
        form.addView(out, UI.lp(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, 0, 0, UI.dp(this, 16), 0, 0));
        recalc();
    }

    private EditText field(String label, String def) {
        TextView l = UI.text(this, label, 13, Color.parseColor("#475569"), false);
        l.setPadding(0, UI.dp(this, 12), 0, UI.dp(this, 4));
        form.addView(l);
        EditText e = new EditText(this);
        e.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL);
        e.setText(def);
        e.setTextSize(16);
        e.setBackground(UI.bg(Color.WHITE, 10, this));
        e.setPadding(UI.dp(this, 12), UI.dp(this, 10), UI.dp(this, 12), UI.dp(this, 10));
        e.addTextChangedListener(new TextWatcher() {
            public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
            public void onTextChanged(CharSequence s, int a, int b, int c) {}
            public void afterTextChanged(Editable ed) { recalc(); }
        });
        form.addView(e);
        return e;
    }

    private static double num(EditText e) {
        try { return Double.parseDouble(e.getText().toString().replace(',', '.')); } catch (Exception x) { return 0; }
    }

    private static String f(double v) { return String.format(Locale.US, "%,.2f", v); }

    private EditText a, b2, c2;
    private RadioGroup mode;

    private void buildVat() {
        a = field("المبلغ", "100");
        b2 = field("نسبة الضريبة %", "15");
        mode = new RadioGroup(this);
        mode.setOrientation(RadioGroup.VERTICAL);
        RadioButton r1 = new RadioButton(this); r1.setText("المبلغ بدون ضريبة (أضف الضريبة)"); r1.setId(1);
        RadioButton r2 = new RadioButton(this); r2.setText("المبلغ شامل الضريبة (استخرج الضريبة)"); r2.setId(2);
        mode.addView(r1); mode.addView(r2);
        mode.check(1);
        mode.setOnCheckedChangeListener((g, id) -> recalc());
        form.addView(mode);
    }

    private void buildZakat() {
        a = field("إجمالي المال الزكوي (نقد + ذهب + عروض تجارة − ديون حالّة) بالريال", "100000");
        b2 = field("سعر جرام الذهب (عيار 24) بالريال", "300");
        c2 = field("النصاب بالجرامات (الذهب 85 جرامًا)", "85");
    }

    private void buildLoan() {
        a = field("مبلغ القرض", "50000");
        b2 = field("نسبة الفائدة السنوية %", "6");
        c2 = field("المدة بالأشهر", "36");
    }

    private void recalc() {
        if (out == null) return;
        if (type.equals("vat")) {
            double amt = num(a), r = num(b2) / 100;
            if (mode.getCheckedRadioButtonId() == 1) {
                double tax = amt * r;
                out.setText("الضريبة: " + f(tax) + "\nالإجمالي شامل الضريبة: " + f(amt + tax));
            } else {
                double base = amt / (1 + r);
                out.setText("المبلغ قبل الضريبة: " + f(base) + "\nقيمة الضريبة: " + f(amt - base));
            }
        } else if (type.equals("zakat")) {
            double w = num(a), nisab = num(b2) * num(c2);
            if (w >= nisab && nisab > 0)
                out.setText("بلغ المال النصاب (" + f(nisab) + ").\nالزكاة الواجبة (2.5%): " + f(w * 0.025) + "\nتنبيه: يشترط مرور حول كامل. راجع أهل العلم عند الشك.");
            else
                out.setText("لم يبلغ المال النصاب (" + f(nisab) + ")، فلا زكاة واجبة عليه الآن.");
        } else {
            double p = num(a), n = num(c2), r = num(b2) / 100 / 12, m;
            if (n <= 0) { out.setText("أدخل المدة بالأشهر"); return; }
            m = r == 0 ? p / n : p * r / (1 - Math.pow(1 + r, -n));
            out.setText("القسط الشهري: " + f(m) + "\nإجمالي السداد: " + f(m * n) + "\nإجمالي الفائدة: " + f(m * n - p));
        }
    }
}
