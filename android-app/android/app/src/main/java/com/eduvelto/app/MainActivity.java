package com.eduvelto.app;

import android.app.DownloadManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.view.WindowManager;
import android.webkit.URLUtil;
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
 * - No offline, no service worker: the WebView boots from the bundled
 *   app shell in the APK (see capacitor.config.ts) — first paint needs
 *   no network, so no offline screen can flash on a working connection.
 *   Live data still comes from the internet where it needs it.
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

        // File downloads (audit fix, 24 Nov 2026): a stock WebView does
        // not download anything on its own — without this, tapping a
        // file link (e.g. an official circular PDF) silently does
        // nothing. Hand http(s) downloads to the system DownloadManager
        // (visible in Downloads, with a completion notification).
        // blob:/data: URLs cannot go through DownloadManager (they are
        // in-memory) — the site handles those in-app via the Filesystem
        // + Share bridge (see LifePdfToolsPage) instead, so they are
        // ignored here.
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().setDownloadListener(
                (url, userAgent, contentDisposition, mimetype, contentLength) -> {
                    if (url == null || url.startsWith("blob:") || url.startsWith("data:")) {
                        return;
                    }
                    try {
                        DownloadManager.Request request =
                            new DownloadManager.Request(Uri.parse(url));
                        request.setMimeType(mimetype);
                        String filename = URLUtil.guessFileName(url, contentDisposition, mimetype);
                        request.setTitle(filename);
                        request.setNotificationVisibility(
                            DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                        request.setDestinationInExternalPublicDir(
                            Environment.DIRECTORY_DOWNLOADS, filename);
                        request.allowScanningByMediaScanner();
                        DownloadManager dm = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                        if (dm != null) {
                            dm.enqueue(request);
                        }
                    } catch (Exception ignored) {
                        // A malformed download URL must never crash the app.
                    }
                });
        }

        // Push topic (audit, 24 Nov 2026): subscribe this install to
        // 'eduvelto-announcements' so Firebase console sends reach it.
        // The Capacitor push plugin exposes NO topic API, so this is done
        // natively via FirebaseMessaging (it queues the subscription
        // until a token exists). Guarded: without google-services.json
        // Firebase is not configured and getInstance() throws — push then
        // stays off silently and the app runs normally.
        try {
            com.google.firebase.messaging.FirebaseMessaging.getInstance()
                    .subscribeToTopic("eduvelto-announcements");
        } catch (Exception ignored) {
            // Firebase not configured yet (owner step: google-services.json).
        }
    }
}
