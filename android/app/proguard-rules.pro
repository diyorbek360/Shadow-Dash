# Keep the JavaScript bridge used by the WebView (called from game.js).
-keepclassmembers class com.shadowdash.ninja.MainActivity$Bridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
