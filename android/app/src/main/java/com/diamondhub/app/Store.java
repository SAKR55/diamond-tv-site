package com.diamondhub.app;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;

/** تخزين محلي للمفضلة وآخر الصفحات المفتوحة. */
public class Store {
    private static SharedPreferences sp(Context c) { return c.getSharedPreferences("dh", Context.MODE_PRIVATE); }

    public static JSONArray list(Context c, String key) {
        try { return new JSONArray(sp(c).getString(key, "[]")); } catch (Exception e) { return new JSONArray(); }
    }

    private static void save(Context c, String key, JSONArray a) { sp(c).edit().putString(key, a.toString()).apply(); }

    public static boolean isFav(Context c, String url) {
        JSONArray a = list(c, "fav");
        for (int i = 0; i < a.length(); i++) if (url.equals(a.optJSONObject(i).optString("u"))) return true;
        return false;
    }

    /** يبدّل المفضلة ويعيد الحالة الجديدة. */
    public static boolean toggleFav(Context c, String title, String url) {
        JSONArray a = list(c, "fav"), out = new JSONArray();
        boolean had = false;
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (url.equals(o.optString("u"))) had = true; else out.put(o);
        }
        if (!had) {
            try { out.put(new JSONObject().put("t", title).put("u", url)); } catch (Exception ignored) {}
        }
        save(c, "fav", out);
        return !had;
    }

    public static void addRecent(Context c, String title, String url) {
        if (url == null || url.contains("android_asset")) return;
        JSONArray a = list(c, "rec"), out = new JSONArray();
        try { out.put(new JSONObject().put("t", title).put("u", url)); } catch (Exception ignored) {}
        for (int i = 0; i < a.length() && out.length() < 12; i++) {
            JSONObject o = a.optJSONObject(i);
            if (!url.equals(o.optString("u"))) out.put(o);
        }
        save(c, "rec", out);
    }
}
