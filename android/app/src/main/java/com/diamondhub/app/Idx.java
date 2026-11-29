package com.diamondhub.app;

import android.content.Context;
import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

/** فهرس بحث الموقع: نسخة مضمّنة في التطبيق + تحديث من الإنترنت عند الإمكان. */
public class Idx {
    public static class Item { public String t, u, d, tn, dn; }

    private static List<Item> items = new ArrayList<>();

    public static String norm(String s) {
        if (s == null) return "";
        s = s.toLowerCase();
        StringBuilder b = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (c >= 0x064B && c <= 0x065F) continue; // التشكيل
            if (c == 'أ' || c == 'إ' || c == 'آ') c = 'ا';
            else if (c == 'ى') c = 'ي';
            else if (c == 'ة') c = 'ه';
            b.append(c);
        }
        return b.toString();
    }

    private static void parse(String json) throws Exception {
        JSONArray a = new JSONArray(json);
        List<Item> out = new ArrayList<>();
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.getJSONObject(i);
            Item it = new Item();
            it.t = o.optString("t"); it.u = o.optString("u"); it.d = o.optString("d");
            it.tn = norm(it.t); it.dn = norm(it.d);
            out.add(it);
        }
        items = out;
    }

    private static String read(InputStream in) throws Exception {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
        return bo.toString("UTF-8");
    }

    public static void load(final Context c) {
        try {
            File f = new File(c.getFilesDir(), "search-index.json");
            if (f.exists()) parse(read(new java.io.FileInputStream(f)));
            else parse(read(c.getAssets().open("search-index.json")));
        } catch (Exception e) {
            try { parse(read(c.getAssets().open("search-index.json"))); } catch (Exception ignored) {}
        }
        new Thread(() -> {
            try {
                HttpURLConnection h = (HttpURLConnection) new URL("https://diamond-tv.shop/search-index.json").openConnection();
                h.setConnectTimeout(6000); h.setReadTimeout(10000);
                if (h.getResponseCode() != 200) return;
                String s = read(h.getInputStream());
                parse(s);
                try (FileOutputStream o = new FileOutputStream(new File(c.getFilesDir(), "search-index.json"))) { o.write(s.getBytes("UTF-8")); }
            } catch (Exception ignored) {}
        }).start();
    }

    public static List<Item> search(String q, int max) {
        String n = norm(q).trim();
        List<Item> out = new ArrayList<>();
        if (n.isEmpty()) return out;
        String[] terms = n.split("\\s+");
        List<Item> second = new ArrayList<>();
        for (Item it : items) {
            boolean inT = true, inAll = true;
            for (String t : terms) {
                if (!it.tn.contains(t)) inT = false;
                if (!it.tn.contains(t) && !it.dn.contains(t)) inAll = false;
            }
            if (inT) out.add(it); else if (inAll) second.add(it);
            if (out.size() >= max) break;
        }
        for (Item it : second) { if (out.size() >= max) break; out.add(it); }
        return out;
    }
}
