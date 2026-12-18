# Turning on real ads (optional)

The game already contains everything on the player side:

* Settings → **Ads**: Off / every 1 / 2 / 3 / 5 / 10 finished games (default: every 5). The player can switch them off for free at any time.
* An ad is shown only on the result screen (after a level, or after an Endless/Daily run) when the player presses Next / Restart / Menu. Never during play, never after a normal death.
* In a normal browser the game shows a clearly labelled **TEST AD** placeholder so you can see the flow.
* In the Android app the Ads setting is **hidden** until the Java bridge has a `showAd()` method. That way players never get a setting that does nothing.

To connect Google AdMob (needs a network connection to build, so it was not done here):

1. `app/build.gradle`: add `implementation 'com.google.android.gms:play-services-ads:23.6.0'` (use the current version).
2. `AndroidManifest.xml`: add `<uses-permission android:name="android.permission.INTERNET"/>`, `ACCESS_NETWORK_STATE`, and inside `<application>` the meta-data `com.google.android.gms.ads.APPLICATION_ID` with your AdMob app id (use Google's test id while developing).
3. In `MainActivity`: call `MobileAds.initialize(this)`, preload an `InterstitialAd` with your interstitial unit id (test id while developing), and add to `Bridge`:

```java
@JavascriptInterface
public void showAd() {
    runOnUiThread(() -> {
        if (interstitial == null) { web.evaluateJavascript("window.__adDone&&window.__adDone()", null); return; }
        interstitial.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { interstitial = null; loadInterstitial(); web.evaluateJavascript("window.__adDone&&window.__adDone()", null); }
            @Override public void onAdFailedToShowFullScreenContent(AdError e) { interstitial = null; loadInterstitial(); web.evaluateJavascript("window.__adDone&&window.__adDone()", null); }
        });
        interstitial.show(MainActivity.this);
    });
}
```
   (`typeof AndroidBridge.showAd === 'function'` is what makes the Ads setting appear.)
4. Play Console: mark the app as **contains ads**, update **Data safety** (advertising ID / ads SDK), update `store/privacy-policy.md`, and add a consent form (Google UMP) if you target the EEA/UK. Remove the "No ads" lines from `store/listing.md`.
