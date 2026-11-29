package com.diamondhub.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.net.ConnectivityManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.view.Gravity;
import android.widget.LinearLayout;
import android.widget.PopupMenu;
import android.widget.TextView;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;
import android.widget.FrameLayout;
import android.widget.ProgressBar;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

public class MainActivity extends Activity {
    private static final String HOME = "https://diamond-tv.shop/?source=app";
    private static final String HOST = "diamond-tv.shop";
    private static final int REQ_FILE = 1001, REQ_AUDIO = 1002;

    private WebView web;
    private ProgressBar bar;
    private TextView starTv;
    private SwipeRefreshLayout swipe;
    private TextView titleTv;
    private LinearLayout nav;
    private LinearLayout rootCol;
    private View customView;
    private WebChromeClient.CustomViewCallback customCb;
    private final String[][] TABS = {{"🏠","الرئيسية","/"},{"🛠","الأدوات","/tools/"},{"🎨","الاستوديو","/studio/"},{"🧭","المسارات","/paths/"},{"🛍","المتجر","/store/"}};
    private final TextView[] navItems = new TextView[5];
    private ValueCallback<Uri[]> fileCb;
    private PermissionRequest pendingPerm;
    private String hookJs = "";

    // مستقبِل الحفظ المجزّأ للملفات التي تُنشأ داخل الصفحة (blob)
    private String dlName, dlMime;
    private ByteArrayOutputStream dlBuf;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        rootCol = new LinearLayout(this);
        rootCol.setOrientation(LinearLayout.VERTICAL);
        rootCol.setBackgroundColor(Color.WHITE);
        rootCol.addView(buildTopBar());
        FrameLayout body = new FrameLayout(this);
        web = new WebView(this);
        swipe = new SwipeRefreshLayout(this);
        swipe.setColorSchemeColors(Color.parseColor("#7c3aed"));
        swipe.addView(web, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        swipe.setOnRefreshListener(() -> web.reload());
        swipe.setOnChildScrollUpCallback((p, c) -> web.getScrollY() > 0);
        body.addView(swipe, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        bar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        bar.setMax(100);
        body.addView(bar, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(3)));
        rootCol.addView(body, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        rootCol.addView(buildNav());
        setContentView(rootCol);

        try (InputStream in = getAssets().open("hook.js")) {
            byte[] d = new byte[in.available()];
            int n = in.read(d);
            hookJs = new String(d, 0, Math.max(0, n), "UTF-8");
        } catch (Exception ignored) {}

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setBuiltInZoomControls(false);
        s.setUserAgentString(s.getUserAgentString() + " DiamondHubApp/1.0");
        s.setCacheMode(isOnline() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return route(r.getUrl());
            }

            @Override
            public void onPageStarted(WebView v, String url, Bitmap f) {
                bar.setVisibility(View.VISIBLE);
                updateChrome(url);
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                bar.setVisibility(View.GONE);
                swipe.setRefreshing(false);
                updateChrome(url);
                if (url != null && url.startsWith("https://")) Store.addRecent(MainActivity.this, v.getTitle() == null ? url : v.getTitle(), url);
                if (url != null && url.startsWith("https://")) v.evaluateJavascript(hookJs, null);
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadUrl("file:///android_asset/offline.html");
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView v, int p) {
                bar.setProgress(p);
                bar.setVisibility(p >= 100 ? View.GONE : View.VISIBLE);
            }

            @Override
            public void onReceivedTitle(WebView v, String t) {
                if (t != null) titleTv.setText(t.replace(" | DIAMOND HUB", "").replace("| DIAMOND HUB", "").trim());
            }

            @Override
            public void onShowCustomView(View view, CustomViewCallback cb) {
                if (customView != null) { cb.onCustomViewHidden(); return; }
                customView = view; customCb = cb;
                rootCol.setVisibility(View.GONE);
                ((ViewGroup) getWindow().getDecorView()).addView(view);
                getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            }

            @Override
            public void onHideCustomView() {
                if (customView == null) return;
                ((ViewGroup) getWindow().getDecorView()).removeView(customView);
                customView = null;
                rootCol.setVisibility(View.VISIBLE);
                getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
                if (customCb != null) customCb.onCustomViewHidden();
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try {
                    startActivityForResult(p.createIntent(), REQ_FILE);
                } catch (ActivityNotFoundException e) {
                    fileCb = null;
                    return false;
                }
                return true;
            }

            @Override
            public void onPermissionRequest(final PermissionRequest req) {
                boolean wantsAudio = false;
                for (String r : req.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) wantsAudio = true;
                if (!wantsAudio) { req.deny(); return; }
                if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    pendingPerm = req;
                    requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_AUDIO);
                } else {
                    req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                }
            }
        });

        web.setDownloadListener((url, ua, cd, mime, len) -> {
            Toast.makeText(this, "لا يمكن حفظ هذا الرابط مباشرة، افتحه من المتصفح", Toast.LENGTH_SHORT).show();
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {}
        });

        if (b != null) {
            web.restoreState(b);
        } else {
            Uri data = getIntent() != null ? getIntent().getData() : null;
            web.loadUrl(data != null && HOST.equals(data.getHost()) ? data.toString() : HOME);
        }
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        Uri d = i == null ? null : i.getData();
        if (d != null && HOST.equals(d.getHost())) web.loadUrl(d.toString());
    }

    private int dp(int v) {
        return (int) (v * getResources().getDisplayMetrics().density + .5f);
    }

    private boolean isOnline() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            android.net.NetworkInfo ni = cm.getActiveNetworkInfo();
            return ni != null && ni.isConnected();
        } catch (Exception e) { return true; }
    }

    private View buildTopBar() {
        LinearLayout top = new LinearLayout(this);
        top.setOrientation(LinearLayout.HORIZONTAL);
        top.setGravity(Gravity.CENTER_VERTICAL);
        top.setBackgroundColor(Color.parseColor("#7c3aed"));
        top.setPadding(dp(6), 0, dp(6), 0);
        top.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        TextView back = icon("→", v -> { if (web.canGoBack()) web.goBack(); else finish(); });
        titleTv = new TextView(this);
        titleTv.setText("DIAMOND HUB");
        titleTv.setTextColor(Color.WHITE);
        titleTv.setTextSize(16);
        titleTv.setTypeface(Typeface.DEFAULT_BOLD);
        titleTv.setSingleLine(true);
        titleTv.setEllipsize(android.text.TextUtils.TruncateAt.END);
        titleTv.setPadding(dp(8), 0, dp(8), 0);
        starTv = icon("☆", v -> {
            String u = web.getUrl();
            if (u == null || u.contains("android_asset")) return;
            boolean on = Store.toggleFav(this, web.getTitle() == null ? u : web.getTitle(), u);
            starTv.setText(on ? "★" : "☆");
            android.widget.Toast.makeText(this, on ? "أُضيفت للمفضلة" : "أُزيلت من المفضلة", android.widget.Toast.LENGTH_SHORT).show();
        });
        TextView share = icon("⤴", v -> shareCurrent());
        TextView menu = icon("⋮", v -> showMenu(v));
        top.addView(back, new LinearLayout.LayoutParams(dp(44), dp(52)));
        top.addView(titleTv, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
        top.addView(starTv, new LinearLayout.LayoutParams(dp(44), dp(52)));
        top.addView(share, new LinearLayout.LayoutParams(dp(44), dp(52)));
        top.addView(menu, new LinearLayout.LayoutParams(dp(44), dp(52)));
        top.setLayoutParams(new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(52)));
        return top;
    }

    private TextView icon(String t, View.OnClickListener l) {
        TextView v = new TextView(this);
        v.setText(t);
        v.setTextColor(Color.WHITE);
        v.setTextSize(22);
        v.setGravity(Gravity.CENTER);
        v.setOnClickListener(l);
        return v;
    }

    private View buildNav() {
        nav = new LinearLayout(this);
        nav.setOrientation(LinearLayout.HORIZONTAL);
        nav.setBackgroundColor(Color.WHITE);
        nav.setElevation(dp(8));
        nav.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        for (int i = 0; i < TABS.length; i++) {
            final String path = TABS[i][2];
            TextView t = new TextView(this);
            t.setText(TABS[i][0] + "\n" + TABS[i][1]);
            t.setGravity(Gravity.CENTER);
            t.setTextSize(11);
            t.setTextColor(Color.parseColor("#64748b"));
            t.setPadding(0, dp(6), 0, dp(6));
            final boolean isHome = path.equals("/");
            t.setOnClickListener(v -> {
                if (isHome) {
                    Intent h = new Intent(this, HomeActivity.class);
                    h.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    startActivity(h);
                } else web.loadUrl("https://" + HOST + path + "?source=app");
            });
            nav.addView(t, new LinearLayout.LayoutParams(0, dp(56), 1f));
            navItems[i] = t;
        }
        return nav;
    }

    private void updateChrome(String url) {
        if (url == null) return;
        if (starTv != null) starTv.setText(Store.isFav(this, url) ? "★" : "☆");
        Uri u = Uri.parse(url);
        String p = u.getPath() == null ? "/" : u.getPath();
        int active = -1;
        for (int i = 1; i < TABS.length; i++) if (p.startsWith(TABS[i][2])) active = i;
        if (p.equals("/") || p.isEmpty()) active = 0;
        for (int i = 0; i < navItems.length; i++) {
            boolean on = i == active;
            navItems[i].setTextColor(Color.parseColor(on ? "#7c3aed" : "#64748b"));
            navItems[i].setTypeface(null, on ? Typeface.BOLD : Typeface.NORMAL);
        }
        // سحب للتحديث يتعارض مع المحررات التفاعلية (السحب داخل اللوحة)
        boolean editor = p.startsWith("/studio/") && !p.equals("/studio/") || p.startsWith("/tools/landing-page-builder");
        swipe.setEnabled(!editor);
    }

    private void shareCurrent() {
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(Intent.EXTRA_SUBJECT, titleTv.getText().toString());
        i.putExtra(Intent.EXTRA_TEXT, titleTv.getText() + "\n" + web.getUrl());
        startActivity(Intent.createChooser(i, "مشاركة"));
    }

    private void showMenu(View anchor) {
        PopupMenu m = new PopupMenu(this, anchor);
        m.getMenu().add(0, 1, 0, "تحديث الصفحة");
        m.getMenu().add(0, 2, 1, "فتح في المتصفح");
        m.getMenu().add(0, 3, 2, "نسخ الرابط");
        m.getMenu().add(0, 4, 3, "مسح الذاكرة المؤقتة");
        m.getMenu().add(0, 5, 4, "عن التطبيق");
        m.setOnMenuItemClickListener(it -> {
            switch (it.getItemId()) {
                case 1: web.reload(); break;
                case 2:
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(web.getUrl()))); } catch (Exception ignored) {}
                    break;
                case 3:
                    ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("url", web.getUrl()));
                    Toast.makeText(this, "تم نسخ الرابط", Toast.LENGTH_SHORT).show();
                    break;
                case 4:
                    web.clearCache(true);
                    Toast.makeText(this, "تم مسح الذاكرة المؤقتة", Toast.LENGTH_SHORT).show();
                    break;
                case 5:
                    new AlertDialog.Builder(this).setTitle("DIAMOND HUB")
                            .setMessage("الإصدار 1.3.0\nأدوات واستوديو وتعلّم بالعربية.\nالموقع: diamond-tv.shop")
                            .setPositiveButton("حسنًا", null).show();
                    break;
            }
            return true;
        });
        m.show();
    }

    private boolean route(Uri u) {
        String scheme = u.getScheme() == null ? "" : u.getScheme();
        String host = u.getHost() == null ? "" : u.getHost();
        if ((scheme.equals("https") || scheme.equals("http")) && (host.equals(HOST) || host.endsWith("." + HOST))) return false;
        if (scheme.equals("file") || scheme.equals("about") || scheme.equals("blob") || scheme.equals("data")) return false;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (Exception e) {
            Toast.makeText(this, "تعذّر فتح الرابط", Toast.LENGTH_SHORT).show();
        }
        return true;
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_FILE && fileCb != null) {
            fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            fileCb = null;
        } else super.onActivityResult(req, res, data);
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] results) {
        if (req == REQ_AUDIO && pendingPerm != null) {
            if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED)
                pendingPerm.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else pendingPerm.deny();
            pendingPerm = null;
        } else super.onRequestPermissionsResult(req, perms, results);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (customView != null) { web.getWebChromeClient().onHideCustomView(); return; }
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (web != null) { web.removeJavascriptInterface("AndroidBridge"); web.destroy(); }
        super.onDestroy();
    }

    /** جسر JavaScript لحفظ الملفات التي تولّدها الأدوات (فيديو، صور، ZIP، PDF) في مجلد التنزيلات. */
    private class Bridge {
        @JavascriptInterface
        public void begin(String name, String mime) {
            dlName = name == null || name.isEmpty() ? "diamond-file" : name.replaceAll("[\\\\/:*?\"<>|]", "_");
            dlMime = mime == null || mime.isEmpty() ? "application/octet-stream" : mime;
            dlBuf = new ByteArrayOutputStream();
        }

        @JavascriptInterface
        public void chunk(String b64) {
            if (dlBuf == null) return;
            byte[] d = Base64.decode(b64, Base64.DEFAULT);
            dlBuf.write(d, 0, d.length);
        }

        @JavascriptInterface
        public void end() {
            final byte[] all = dlBuf == null ? new byte[0] : dlBuf.toByteArray();
            dlBuf = null;
            final String name = dlName, mime = dlMime;
            new Thread(() -> {
                boolean ok = false;
                try {
                    if (Build.VERSION.SDK_INT >= 29) {
                        ContentValues v = new ContentValues();
                        v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                        v.put(MediaStore.Downloads.MIME_TYPE, mime);
                        v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                        Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                        if (uri != null) {
                            try (OutputStream o = getContentResolver().openOutputStream(uri)) {
                                o.write(all);
                            }
                            ok = true;
                        }
                    } else {
                        java.io.File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                        dir.mkdirs();
                        try (OutputStream o = new java.io.FileOutputStream(new java.io.File(dir, name))) {
                            o.write(all);
                        }
                        ok = true;
                    }
                } catch (Exception ignored) {}
                final boolean fin = ok;
                runOnUiThread(() -> Toast.makeText(MainActivity.this,
                        fin ? "تم الحفظ في التنزيلات: " + name : "تعذّر حفظ الملف", Toast.LENGTH_LONG).show());
            }).start();
        }
    }
}
