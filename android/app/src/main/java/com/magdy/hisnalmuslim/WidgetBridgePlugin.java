package com.magdy.hisnalmuslim;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** جسر بين الويب (مواقيت/أذكار) وودجت الشاشة الرئيسية. */
@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {

    @PluginMethod
    public void setData(PluginCall call) {
        SharedPreferences sp = getContext().getSharedPreferences(HisnWidgetProvider.PREFS, Context.MODE_PRIVATE);
        SharedPreferences.Editor ed = sp.edit();
        ed.putString("next_name", call.getString("nextName", ""));
        ed.putString("next_time", call.getString("nextTime", ""));
        ed.putLong("next_at", call.getLong("nextAt", 0L));
        JSArray arr = call.getArray("adhkar");
        if (arr != null) ed.putString("adhkar", arr.toString());
        JSArray list = call.getArray("list");
        if (list != null) ed.putString("list", list.toString());
        ed.apply();
        refreshWidgets();
        call.resolve();
    }

    @PluginMethod
    public void refresh(PluginCall call) {
        refreshWidgets();
        call.resolve();
    }

    @PluginMethod
    public void isSupported(PluginCall call) {
        JSObject r = new JSObject();
        r.put("supported", true);
        call.resolve(r);
    }

    private void refreshWidgets() {
        AppWidgetManager mgr = AppWidgetManager.getInstance(getContext());
        int[] ids = mgr.getAppWidgetIds(new ComponentName(getContext(), HisnWidgetProvider.class));
        if (ids != null && ids.length > 0) {
            Intent i = new Intent(getContext(), HisnWidgetProvider.class);
            i.setAction(HisnWidgetProvider.ACTION_REFRESH);
            getContext().sendBroadcast(i);
        }
    }
}
