package com.clgy.origami;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.tts.TextToSpeech;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.util.Locale;

public class MainActivity extends Activity {
  private static final String HOTE = "appassets.androidplatform.net";
  private WebView web;
  private TextToSpeech voix;
  private boolean voixPrete;
  private String attente;
  private PermissionRequest demande;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    web.setBackgroundColor(0xFFE2EBE7);
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    web.setVerticalScrollBarEnabled(false);
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    web.addJavascriptInterface(new Pont(), "Android");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (!HOTE.equals(u.getHost())) return null;
        String p = u.getPath();
        if (p == null || p.equals("/") || p.contains("..")) p = "/index.html";
        try { return new WebResourceResponse(type(p), p.matches(".*\\.(html|js|css)") ? "utf-8" : null, getAssets().open("www" + p)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Absent", null, null); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOTE.equals(r.getUrl().getHost()); }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onPermissionRequest(final PermissionRequest r) {
        runOnUiThread(() -> {
          boolean video = false;
          for (String x : r.getResources()) if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x)) video = true;
          if (!video || !HOTE.equals(r.getOrigin().getHost())) { r.deny(); return; }
          if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) accorder(r);
          else { demande = r; requestPermissions(new String[]{Manifest.permission.CAMERA}, 1); }
        });
      }
    });
    voix = new TextToSpeech(this, st -> {
      if (st != TextToSpeech.SUCCESS) return;
      int l = voix.setLanguage(Locale.FRANCE);
      voixPrete = l != TextToSpeech.LANG_MISSING_DATA && l != TextToSpeech.LANG_NOT_SUPPORTED;
      voix.setSpeechRate(0.97f);
      if (voixPrete && attente != null) voix.speak(attente, TextToSpeech.QUEUE_FLUSH, null, "o");
    });
    web.loadUrl("https://" + HOTE + "/index.html");
  }

  private static void accorder(PermissionRequest r) { r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); }

  private static String type(String p) {
    if (p.endsWith(".html")) return "text/html";
    if (p.endsWith(".js")) return "text/javascript";
    if (p.endsWith(".css")) return "text/css";
    if (p.endsWith(".mp3")) return "audio/mpeg";
    if (p.endsWith(".woff2")) return "font/woff2";
    return "application/octet-stream";
  }

  @Override public void onRequestPermissionsResult(int c, String[] p, int[] r) {
    if (demande == null) return;
    if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) accorder(demande); else demande.deny();
    demande = null;
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("window.onBack ? onBack() : false", v -> { if (!"true".equals(v)) finish(); });
  }
  @Override protected void onPause() { super.onPause(); if (voix != null) voix.stop(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { if (voix != null) voix.shutdown(); web.destroy(); super.onDestroy(); }

  private class Pont {
    @JavascriptInterface public void say(String t) { attente = t; if (voixPrete) voix.speak(t, TextToSpeech.QUEUE_FLUSH, null, "o"); }
    @JavascriptInterface public void hush() { attente = null; if (voix != null) voix.stop(); }
    @JavascriptInterface public void buzz(int ms) { Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE); if (v != null && v.hasVibrator()) v.vibrate(VibrationEffect.createOneShot(Math.max(1, Math.min(200, ms)), 90)); }
    @JavascriptInterface public void awake(boolean on) { runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }); }
  }
}
