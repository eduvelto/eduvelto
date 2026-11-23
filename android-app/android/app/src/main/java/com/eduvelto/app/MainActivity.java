package com.eduvelto.app;

import android.os.Bundle;
import android.view.WindowManager;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

/**
 * Eduvelto app shell — fullscreen Capacitor WebView, no browser chrome.
 *
 * App-like requirements (owner 23 Nov 2026: "apps takbe apps ar moto,
 * website ar moto na", + design reference: 6 admin-app screens):
 * - No address bar / browser chrome: Capacitor loads the live site in a
 *   native WebView (single MAIN/LAUNCHER activity, no Custom Tabs, no
 *   toolbar). Nothing website-like is shown by the shell itself.
 * - Status bar + navigation bar: WHITE with DARK icons, like the
 *   reference mockups (9:41 in black on white) — because the live site's
 *   header is WHITE (sticky) and its bottom nav is white. Set both in
 *   the theme (styles.xml) and at runtime here. The splash screen is
 *   Deep Navy, so the launch theme keeps navy bars + light icons until
 *   this code flips them once the site loads.
 * - WebView background white, so there is no dark flash before the live
 *   site paints (the site background is white).
 * - No offline, no service worker: the WebView loads https://eduvelto.com
 *   over the internet on every launch (see capacitor.config.ts).
 */
public class MainActivity extends BridgeActivity {

    private static final int WHITE = 0xFFFFFFFF;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Bars white, icons dark (light bars ON = dark icons on light bg).
        getWindow().setStatusBarColor(WHITE);
        getWindow().setNavigationBarColor(WHITE);
        WindowInsetsControllerCompat controller =
                new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        controller.setAppearanceLightStatusBars(true);
        controller.setAppearanceLightNavigationBars(true);

        // Never show a dark flash behind the WebView.
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().setBackgroundColor(WHITE);
        }
    }
}
