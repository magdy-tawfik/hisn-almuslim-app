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
 * ودجت التقويم الهجري: اسم اليوم + التاريخ الهجري والميلادي والأرقام والسنين.
 * التاريخ من نفس جدول أم القرى اللي في التطبيق (assets/uq_starts.json) — مطابق للكارت في الرئيسية.
 */
public class HijriWidgetProvider extends AppWidgetProvider {
    static final String TICK = "com.magdy.hisnalmuslim.HIJRI_WIDGET_TICK";

    static final String[] WD = {"الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"};
    static final String[] HM = {"محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
            "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"};
    static final String[] GM = {"يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس",
            "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"};

    static int[] STARTS = null;
    static int BASE_Y = 1318;

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(c));
        scheduleNext(c);
    }

    @Override public void onReceive(Context c, Intent i) {
        super.onReceive(c, i);
        String a = i == null ? null : i.getAction();
        if (TICK.equals(a) || Intent.ACTION_DATE_CHANGED.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)
                || Intent.ACTION_BOOT_COMPLETED.equals(a)) {
            refresh(c);
        }
    }

    @Override public void onEnabled(Context c) { scheduleNext(c); }

    @Override public void onDisabled(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am != null) am.cancel(tickIntent(c));
    }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, HijriWidgetProvider.class));
        if (ids.length > 0) {
            for (int id : ids) m.updateAppWidget(id, build(c));
            scheduleNext(c);
        }
    }

    static PendingIntent tickIntent(Context c) {
        Intent i = new Intent(c, HijriWidgetProvider.class).setAction(TICK);
        return PendingIntent.getBroadcast(c, 11, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** منبّه واحد للمرة الجاية (بعد منتصف الليل بخمس دقايق) عشان التاريخ يتغيّر أول ما اليوم يبدأ. */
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

    static void load(Context c) {
        if (STARTS != null) return;
        try (InputStream in = c.getAssets().open("uq_starts.json")) {
            byte[] b = new byte[in.available()];
            int n = in.read(b);
            JSONObject o = new JSONObject(new String(b, 0, n, "UTF-8"));
            JSONArray a = o.getJSONArray("starts");
            STARTS = new int[a.length()];
            for (int i = 0; i < a.length(); i++) STARTS[i] = a.getInt(i);
            JSONArray base = o.optJSONArray("base");
            if (base != null && base.length() > 0) BASE_Y = base.getInt(0);
        } catch (Exception e) {
            STARTS = new int[0];
        }
    }

    /** نفس dayNum في التطبيق: أيام منذ 1970 لتاريخ اليوم المحلي. */
    static long dayNum(int y, int m, int d) {
        Calendar u = new GregorianCalendar(TimeZone.getTimeZone("UTC"));
        u.clear(); u.set(y, m - 1, d);
        return Math.floorDiv(u.getTimeInMillis(), 86400000L);
    }

    static int[] toHijri(int y, int m, int d) {
        long n = dayNum(y, m, d);
        int[] s = STARTS;
        if (s != null && s.length > 0 && n >= s[0] && n < s[s.length - 1] + 30L) {
            int lo = 0, hi = s.length - 1, ans = 0;
            while (lo <= hi) {
                int mid = (lo + hi) >>> 1;
                if (s[mid] <= n) { ans = mid; lo = mid + 1; } else hi = mid - 1;
            }
            return new int[]{BASE_Y + ans / 12, ans % 12 + 1, (int) (n - s[ans] + 1)};
        }
        return kuwaiti(y, m, d);
    }

    /** احتياطي حسابي لو التاريخ خارج جدول أم القرى (نفس الطريقة اللي في التطبيق). */
    static int[] kuwaiti(int y, int m, int d) {
        long t = (m - 14) / 12;
        long jd = (1461 * (y + 4800 + t)) / 4 + (367 * (m - 2 - 12 * t)) / 12
                - (3 * ((y + 4900 + t) / 100)) / 4 + d - 32075;
        long l = jd - 1948440 + 10632;
        long n = (l - 1) / 10631;
        l = l - 10631 * n + 354;
        long j = ((10985 - l) / 5316) * ((50 * l) / 17719) + (l / 5670) * ((43 * l) / 15238);
        l = l - ((30 - j) / 15) * ((17719 * j) / 50) - (j / 16) * ((15238 * j) / 43) + 29;
        long mo = (24 * l) / 709;
        long day = l - (709 * mo) / 24;
        return new int[]{(int) (30 * n + j - 30), (int) mo, (int) day};
    }

    static RemoteViews build(Context c) {
        load(c);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_hijri);
        Calendar now = Calendar.getInstance();
        int y = now.get(Calendar.YEAR), m = now.get(Calendar.MONTH) + 1, d = now.get(Calendar.DAY_OF_MONTH);
        int[] h = toHijri(y, m, d);
        int hm = (h[1] >= 1 && h[1] <= 12) ? h[1] : 1;
        v.setTextViewText(R.id.hw_day, WD[now.get(Calendar.DAY_OF_WEEK) - 1]);
        v.setTextViewText(R.id.hw_hmonth, HM[hm - 1]);
        v.setTextViewText(R.id.hw_hday, String.valueOf(h[2]));
        v.setTextViewText(R.id.hw_gmonth, GM[m - 1]);
        v.setTextViewText(R.id.hw_gday, String.valueOf(d));
        v.setTextViewText(R.id.hw_hyear, String.valueOf(h[0]));
        v.setTextViewText(R.id.hw_gyear, String.valueOf(y));
        v.setOnClickPendingIntent(R.id.hw_root, open(c));
        return v;
    }

    static PendingIntent open(Context c) {
        Intent i = new Intent(c, MainActivity.class);
        i.setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        i.putExtra("widget_target", "calendar");
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 12, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
