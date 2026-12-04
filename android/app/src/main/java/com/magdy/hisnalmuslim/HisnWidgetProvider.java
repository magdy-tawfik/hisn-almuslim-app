package com.magdy.hisnalmuslim;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;

import java.util.Calendar;

/**
 * ودجت الشاشة الرئيسية: أقرب صلاة + عدّاد تنازلي حي + ذكر متغيّر.
 */
public class HisnWidgetProvider extends AppWidgetProvider {

    public static final String PREFS = "hisn_widget";
    public static final String ACTION_REFRESH = "com.magdy.hisnalmuslim.WIDGET_REFRESH";

    @Override
    public void onUpdate(Context context, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) mgr.updateAppWidget(id, build(context));
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (ACTION_REFRESH.equals(intent.getAction())) {
            AppWidgetManager mgr = AppWidgetManager.getInstance(context);
            int[] ids = mgr.getAppWidgetIds(new ComponentName(context, HisnWidgetProvider.class));
            onUpdate(context, mgr, ids);
        }
    }

    public static RemoteViews build(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.hisn_widget);

        String name = "";
        String time = "";
        long at = 0L;
        long now = System.currentTimeMillis();
        String rawList = sp.getString("list", "");
        if (rawList.length() > 0) {
            try {
                JSONArray arr = new JSONArray(rawList);
                for (int i = 0; i < arr.length(); i++) {
                    org.json.JSONObject o = arr.getJSONObject(i);
                    long t = o.optLong("at", 0L);
                    if (t > now) {
                        name = o.optString("n", "");
                        time = o.optString("t", "");
                        at = t;
                        break;
                    }
                }
            } catch (Exception e) { }
        }
        if (name.length() == 0) {
            name = sp.getString("next_name", "");
            time = sp.getString("next_time", "");
            at = sp.getLong("next_at", 0L);
        }

        if (name.length() == 0) {
            v.setTextViewText(R.id.w_name, "افتح التطبيق");
            v.setTextViewText(R.id.w_label, "لسه مفيش مواقيت");
            v.setTextViewText(R.id.w_time, "");
            v.setViewVisibility(R.id.w_count, View.GONE);
        } else {
            v.setTextViewText(R.id.w_name, name);
            v.setTextViewText(R.id.w_time, time);
            v.setTextViewText(R.id.w_label, "الصلاة القادمة");
            if (at > System.currentTimeMillis()) {
                v.setViewVisibility(R.id.w_count, View.VISIBLE);
                v.setChronometer(R.id.w_count, at, "%s", true);
                if (Build.VERSION.SDK_INT >= 24) v.setChronometerCountDown(R.id.w_count, true);
            } else {
                v.setViewVisibility(R.id.w_count, View.GONE);
            }
        }

        v.setTextViewText(R.id.w_dhikr, dhikrNow(sp));

        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.w_root, pi);
        return v;
    }

    private static String dhikrNow(SharedPreferences sp) {
        String raw = sp.getString("adhkar", "");
        if (raw.length() == 0) return "سبحان الله وبحمده، سبحان الله العظيم";
        try {
            JSONArray arr = new JSONArray(raw);
            if (arr.length() == 0) return "سبحان الله وبحمده، سبحان الله العظيم";
            Calendar c = Calendar.getInstance();
            int slot = (c.get(Calendar.HOUR_OF_DAY) * 60 + c.get(Calendar.MINUTE)) / 30;
            return arr.getString(slot % arr.length());
        } catch (Exception e) {
            return "سبحان الله وبحمده، سبحان الله العظيم";
        }
    }
}
