package com.magdy.hisnalmuslim;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle b) { super.onCreate(b); handleWidget(getIntent()); }

    @Override public void onDestroy() {
        android.webkit.WebView wv = null;
        try { if (getBridge() != null) wv = getBridge().getWebView(); } catch (Exception ignored) { }
        super.onDestroy();
        if (wv != null) { try { wv.removeAllViews(); wv.destroy(); } catch (Exception ignored) { } }
    }

    @Override protected void onNewIntent(Intent intent) { super.onNewIntent(intent); setIntent(intent); handleWidget(intent); }

    /** الضغط على الودجت: يفتح شاشة آية اليوم أو الأذكار عبر window.__widgetOpen في التطبيق. */
    private void handleWidget(Intent i) {
        if (i == null) return;
        final String t = i.getStringExtra("widget_target");
        if (t == null || !t.matches("[a-z]+")) return;
        i.removeExtra("widget_target");
        final Handler h = new Handler(Looper.getMainLooper());
        final String js = "window.__pw='" + t + "';window.__widgetOpen&&window.__widgetOpen('" + t + "')";
        for (int ms : new int[]{700, 1800, 3500}) h.postDelayed(() -> {
            try { if (getBridge() != null && getBridge().getWebView() != null) getBridge().getWebView().evaluateJavascript(js, null); } catch (Exception ignored) { }
        }, ms);
    }
}
