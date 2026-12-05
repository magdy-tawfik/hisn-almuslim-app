package com.magdy.hisnalmuslim;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;

/**
 * تثبيت ودجت «آية اليوم» من جوه التطبيق بدل ما المستخدم يدوّر عليه في شاشة الودجتات.
 *
 * المنطق مبني على نمط شائع في تطبيقات أندرويد مفتوحة المصدر (requestPinAppWidget + فحص الدعم)،
 * ومصدره مذكور في ATTRIBUTION.md — الكود مكتوب هنا من الأول.
 */
public final class WidgetPinHelper {

    private WidgetPinHelper() { }

    /** يرجع false لو اللانشر مش بيدعم التثبيت المباشر (أو رفض يفتح شيت التأكيد). */
    public static boolean requestPin(Context context) {
        AppWidgetManager manager = context.getSystemService(AppWidgetManager.class);
        if (manager == null || !manager.isRequestPinAppWidgetSupported()) return false;

        ComponentName provider = new ComponentName(context, DailyWidgetProvider.class);
        Intent open = new Intent(context, MainActivity.class)
                .setAction(Intent.ACTION_MAIN)
                .addCategory(Intent.CATEGORY_LAUNCHER)
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent callback = PendingIntent.getActivity(
                context, 41, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        try {
            return manager.requestPinAppWidget(provider, null, callback);
        } catch (Exception e) {
            return false;
        }
    }
}
