package com.diamondhub.app;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.TextView;

/** أدوات مساعدة لبناء الواجهة بالكود. */
public class UI {
    public static int dp(Context c, int v) { return (int) (v * c.getResources().getDisplayMetrics().density + .5f); }

    public static GradientDrawable bg(int color, int radiusDp, Context c) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(color);
        g.setCornerRadius(dp(c, radiusDp));
        return g;
    }

    public static TextView text(Context c, String t, int sp, int color, boolean bold) {
        TextView v = new TextView(c);
        v.setText(t);
        v.setTextSize(sp);
        v.setTextColor(color);
        if (bold) v.setTypeface(Typeface.DEFAULT_BOLD);
        return v;
    }

    public static LinearLayout.LayoutParams lp(int w, int h, float weight, int l, int t, int r, int b) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(w, h, weight);
        p.setMargins(l, t, r, b);
        return p;
    }

    public static View card(Context c, String emoji, String title, View.OnClickListener l) {
        LinearLayout box = new LinearLayout(c);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackground(bg(Color.parseColor("#f5f3ff"), 14, c));
        box.setPadding(dp(c, 8), dp(c, 14), dp(c, 8), dp(c, 14));
        TextView e = text(c, emoji, 28, Color.BLACK, false);
        e.setGravity(Gravity.CENTER);
        TextView t = text(c, title, 13, Color.parseColor("#1e1b4b"), true);
        t.setGravity(Gravity.CENTER);
        box.addView(e);
        box.addView(t);
        box.setOnClickListener(l);
        return box;
    }

    public static View rowItem(Context c, String title, String sub, View.OnClickListener l) {
        LinearLayout r = new LinearLayout(c);
        r.setOrientation(LinearLayout.VERTICAL);
        r.setBackground(bg(Color.WHITE, 10, c));
        r.setPadding(dp(c, 12), dp(c, 10), dp(c, 12), dp(c, 10));
        TextView t = text(c, title, 14, Color.parseColor("#0f172a"), true);
        t.setMaxLines(2);
        t.setEllipsize(android.text.TextUtils.TruncateAt.END);
        r.addView(t);
        if (sub != null && !sub.isEmpty()) {
            TextView s = text(c, sub, 12, Color.parseColor("#64748b"), false);
            s.setMaxLines(2);
            s.setEllipsize(android.text.TextUtils.TruncateAt.END);
            r.addView(s);
        }
        r.setOnClickListener(l);
        return r;
    }

    public static TextView heading(Context c, String t) {
        TextView h = text(c, t, 16, Color.parseColor("#4c1d95"), true);
        h.setPadding(0, dp(c, 18), 0, dp(c, 8));
        return h;
    }
}
