package com.magdy.hisnalmuslim;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.util.Calendar;
import java.util.GregorianCalendar;
import java.util.TimeZone;

/**
 * ودجت 4×2: آية اليوم وذكر اليوم.
 *
 * الآية بتتختار بـ dayNo % عدد الآيات — نفس معادلة dayNo في www/js/daily-verse.js بالحرف،
 * فأي تعديل في واحدة لازم يتعمل في التانية.
 *
 * الآيات بتيجي من daily-verses.json (نص عثماني + اسم السورة + رقم الآية)، والمصدر الواحد
 * بتاعها هو tools/gen_daily_verses.py اللي بيقرأ نص القرآن من www/index.html.
 */
public class DailyWidgetProvider extends AppWidgetProvider {
    static final String TICK = "com.magdy.hisnalmuslim.WIDGET_TICK";

    /** نافذة تسليم إعادة الرسم حول منتصف الليل (نفس فكرة ودجتات أندرويد اليومية). */
    private static final long WINDOW_MILLIS = 5L * 60L * 1000L;

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(c));
        scheduleNext(c);
    }

    @Override public void onReceive(Context c, Intent i) {
        super.onReceive(c, i);
        String a = i == null ? null : i.getAction();
        if (TICK.equals(a) || Intent.ACTION_DATE_CHANGED.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a) || Intent.ACTION_BOOT_COMPLETED.equals(a)) {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, DailyWidgetProvider.class));
            if (ids.length > 0) { for (int id : ids) m.updateAppWidget(id, build(c)); scheduleNext(c); }
        }
    }

    @Override public void onEnabled(Context c) { scheduleNext(c); }

    @Override public void onDisabled(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(tickIntent(c));
    }

    static PendingIntent tickIntent(Context c) {
        Intent i = new Intent(c, DailyWidgetProvider.class).setAction(TICK);
        return PendingIntent.getBroadcast(c, 9, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /**
     * منبّه واحد للمرة الجاية بس (بعد منتصف الليل بخمس دقايق)، واللي بعده بيتجدول عند وصوله.
     *
     * setWindow مش دقيق بقصد: مش محتاج صلاحية منبّه دقيق، بيتجمّع مع Doze، ومش بيوقّظ الموبايل
     * النايم — مفيش حد بيبص على الشاشة الرئيسية الساعة ١٢. updatePeriodMillis في daily_widget_info.xml
     * شبكة أمان تحته لو المنبّه ضاع.
     */
    static void scheduleNext(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Calendar t = Calendar.getInstance();
        t.add(Calendar.DAY_OF_YEAR, 1);
        t.set(Calendar.HOUR_OF_DAY, 0); t.set(Calendar.MINUTE, 5); t.set(Calendar.SECOND, 0); t.set(Calendar.MILLISECOND, 0);
        PendingIntent pi = tickIntent(c);
        try {
            am.setWindow(AlarmManager.RTC, t.getTimeInMillis(), WINDOW_MILLIS, pi);
        } catch (Exception e) {
            try { am.setAndAllowWhileIdle(AlarmManager.RTC, t.getTimeInMillis(), pi); } catch (Exception ignored) { }
        }
    }

    /** نفس dayNo في daily-verse.js: أيام منذ 1970 لتاريخ اليوم المحلي. */
    static long dayNo() {
        Calendar l = Calendar.getInstance();
        GregorianCalendar u = new GregorianCalendar(TimeZone.getTimeZone("UTC"));
        u.clear(); u.set(l.get(Calendar.YEAR), l.get(Calendar.MONTH), l.get(Calendar.DAY_OF_MONTH));
        return u.getTimeInMillis() / 86400000L;
    }

    /** أرقام عربية-هندية لرقم الآية. */
    static String ar(long n) {
        String s = Long.toString(n);
        StringBuilder b = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char ch = s.charAt(i);
            b.append(ch >= '0' && ch <= '9' ? (char) ('٠' + (ch - '0')) : ch);
        }
        return b.toString();
    }

    static String read(Context c, String name) {
        try (InputStream in = c.getAssets().open(name)) {
            byte[] b = new byte[in.available()]; int n = in.read(b); return new String(b, 0, n, "UTF-8");
        } catch (Exception e) { return null; }
    }

    /** يجرّب قائمة الآيات الجديدة، وبعدين الملف القديم، عشان الودجت مايفضلش فاضي لو النص مش موجود. */
    static String[] pick(Context c) {
        String verse = "ٱذْكُرُونِىٓ أَذْكُرْكُمْ", ref = "البَقَرَةِ — آية ١٥٢", dhikr = "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ";
        try {
            String daily = read(c, "public/data/daily-verses.json");
            if (daily == null) daily = read(c, "daily-verses.json");
            if (daily != null) {
                JSONArray vs = new JSONObject(daily).getJSONArray("verses");
                JSONObject it = vs.getJSONObject((int) (dayNo() % vs.length()));
                verse = it.getString("t");
                ref = it.getString("s") + " — آية " + ar(it.getLong("n"));
            }
        } catch (Exception ignored) { }
        try {
            String legacy = read(c, "widget_items.json");
            if (legacy != null) {
                JSONArray ad = new JSONObject(legacy).getJSONArray("adhkar");
                dhikr = ad.getString((int) (dayNo() % ad.length()));
            }
        } catch (Exception ignored) { }
        return new String[]{ verse, ref, dhikr };
    }

    static RemoteViews build(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_daily);
        String[] p = pick(c);
        v.setTextViewText(R.id.w_verse, p[0].replaceAll("\\s+", " ").trim());
        v.setTextViewText(R.id.w_ref, p[1]);
        v.setTextViewText(R.id.w_dhikr, p[2].replaceAll("\\s+", " ").trim());
        v.setOnClickPendingIntent(R.id.w_verse_box, open(c, "verse", 1));
        v.setOnClickPendingIntent(R.id.w_dhikr_box, open(c, "dhikr", 2));
        return v;
    }

    static PendingIntent open(Context c, String target, int code) {
        Intent i = new Intent(c, MainActivity.class);
        i.setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        i.putExtra("widget_target", target);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
