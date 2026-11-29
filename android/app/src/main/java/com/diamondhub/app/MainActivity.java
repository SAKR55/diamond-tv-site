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
    private ValueCallback<Uri[]> fileCb;
    private PermissionRequest pendingPerm;
    private String hookJs = "";

    // مستقبِل الحفظ المجزّأ للملفات التي تُنشأ داخل الصفحة (blob)
    private String dlName, dlMime;
    private ByteArrayOutputStream dlBuf;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout root = new FrameLayout(this);
        web = new WebView(this);
        bar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        bar.setMax(100);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 8);
        root.addView(bar, lp);
        setContentView(root);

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
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return route(r.getUrl());
            }

            @Override
            public void onPageStarted(WebView v, String url, Bitmap f) {
                bar.setVisibility(View.VISIBLE);
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                bar.setVisibility(View.GONE);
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
