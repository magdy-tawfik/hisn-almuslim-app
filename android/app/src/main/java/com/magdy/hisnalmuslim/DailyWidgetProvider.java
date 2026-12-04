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

/** ودجت 4×2: آية اليوم وذكر اليوم. نفس اختيار التطبيق (رقم اليوم mod عدد العناصر) من assets/widget_items.json. */
public class DailyWidgetProvider extends AppWidgetProvider {
    static final String TICK = "com.magdy.hisnalmuslim.WIDGET_TICK";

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

    /** منبّه واحد للمرة الجاية فقط (بعد منتصف الليل بخمس دقائق)، ويجدول اللي بعده عند وصوله. */
    static void scheduleNext(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Calendar t = Calendar.getInstance();
        t.add(Calendar.DAY_OF_YEAR, 1);
        t.set(Calendar.HOUR_OF_DAY, 0); t.set(Calendar.MINUTE, 5); t.set(Calendar.SECOND, 0); t.set(Calendar.MILLISECOND, 0);
        PendingIntent pi = tickIntent(c);
        try { am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), pi); }
        catch (SecurityException e) { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), pi); }
    }

    /** نفس dayNo في daily-verse.js: أيام منذ 1970 لتاريخ اليوم المحلي. */
    static long dayNo() {
        Calendar l = Calendar.getInstance();
        GregorianCalendar u = new GregorianCalendar(TimeZone.getTimeZone("UTC"));
        u.clear(); u.set(l.get(Calendar.YEAR), l.get(Calendar.MONTH), l.get(Calendar.DAY_OF_MONTH));
        return u.getTimeInMillis() / 86400000L;
    }

    static String read(Context c) {
        try (InputStream in = c.getAssets().open("widget_items.json")) {
            byte[] b = new byte[in.available()]; int n = in.read(b); return new String(b, 0, n, "UTF-8");
        } catch (Exception e) { return null; }
    }


    static RemoteViews build(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_daily);
        String verse = "ٱذْكُرُونِىٓ أَذْكُرْكُمْ", dhikr = "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ";
        try {
            JSONObject o = new JSONObject(read(c));
            JSONArray vs = o.getJSONArray("verses"), ad = o.getJSONArray("adhkar");
            long d = dayNo();
            verse = vs.getJSONObject((int) (d % vs.length())).getString("t");
            dhikr = ad.getString((int) (d % ad.length()));
        } catch (Exception ignored) { }
        verse = verse.replaceAll("\\s+", " ").trim(); dhikr = dhikr.replaceAll("\\s+", " ").trim(); // العناصر قصيرة (≤٧٢ حرفًا) فتظهر كاملة بدون قص
        v.setTextViewText(R.id.w_verse, verse);
        v.setTextViewText(R.id.w_dhikr, dhikr);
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
