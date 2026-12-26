package io.github.a2004a.slidebeta;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONException;
import org.json.JSONObject;

/** Shows the bundled editor and does what a page cannot: real files, printing, and pictures from sites that block pages. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net", ORIGIN = "https://" + HOST;
    private static final int OPEN = 1, SAVE = 2, EXPORT = 3, PICK = 4, MEDIA = 5;
    private final ExecutorService work = Executors.newSingleThreadExecutor(), net = Executors.newFixedThreadPool(3);
    private FrameLayout root;
    private WebView web;
    private boolean ready;
    private Uri document, pending, opened;
    private String openedId, saveText;
    private Reply waiting;
    private File export;
    private ValueCallback<Uri[]> picker;
    private PermissionRequest media;
    private View full;
    private WebChromeClient.CustomViewCallback fullDone;

    /** One question from the page and the way to answer it. */
    private final class Reply {
        final int id; final JavaScriptReplyProxy to;
        Reply(int id, JavaScriptReplyProxy to) { this.id = id; this.to = to; }
        void send(String key, Object value) {
            try { String t = new JSONObject().put("id", id).put(key, value).toString(); runOnUiThread(() -> to.postMessage(t)); } catch (JSONException e) { throw new IllegalStateException(e); }
        }
        void ok(Object v) { send("value", v); }
        void fail(Throwable e) { send("error", e.getMessage() == null ? e.toString() : e.getMessage()); }
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.bar));
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                if (full == null) v.setPadding(i.left, i.top, i.right, i.bottom); else v.setPadding(0, 0, 0, 0);
                return WindowInsets.CONSUMED;
            }
            return v.onApplyWindowInsets(in);
        });
        if (Build.VERSION.SDK_INT < 30) root.setFitsSystemWindows(true);
        lightBars();
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
        if (state == null) pending = getIntent().getData();
        show();
    }

    private void show() {
        web = new WebView(this);
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            Toast.makeText(this, "SlideBeta needs a newer Android System WebView. Update it in the Play Store.", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setUseWideViewPort(true);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        WebViewAssetLoader files = new WebViewAssetLoader.Builder().addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        /* only the editor itself, never a page shown inside a slide, can use this door */
        WebViewCompat.addWebMessageListener(web, "sbAndroid", Collections.singleton(ORIGIN), (v, m, from, main, to) -> {
            if (!main || m.getData() == null) return;
            try { JSONObject o = new JSONObject(m.getData()); ask(o, new Reply(o.getInt("id"), to)); } catch (JSONException e) { /* not ours */ }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith("/__open/")) {
                    synchronized (MainActivity.this) {
                        if (opened == null || !u.getLastPathSegment().equals(openedId)) return none();
                        try { InputStream in = getContentResolver().openInputStream(opened); openedId = null; return new WebResourceResponse("application/octet-stream", null, in); } catch (Exception e) { return none(); }
                    }
                }
                return files.shouldInterceptRequest(u);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost()) || !r.isForMainFrame()) return false;
                if (u.getScheme() != null && u.getScheme().matches("https?|mailto|tel")) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { /* nothing opens it */ }
                return true;
            }
            @Override public void onPageFinished(WebView v, String url) { ready = true; v.postDelayed(MainActivity.this::openPending, 400); }
            /* if the page ever dies, a fresh one brings the autosaved deck back */
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { ready = false; root.removeAllViews(); full = null; v.destroy(); show(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> done, FileChooserParams p) {
                if (picker != null) picker.onReceiveValue(null);
                picker = done;
                List<String> types = new ArrayList<>();
                for (String t : p.getAcceptTypes()) if (t.contains("/")) types.add(t); else if (!t.trim().isEmpty()) { types.clear(); break; }
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(types.size() == 1 ? types.get(0) : "*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
                if (types.size() > 1) i.putExtra(Intent.EXTRA_MIME_TYPES, types.toArray(new String[0]));
                if (!launch(i, PICK)) { picker = null; return false; }
                return true;
            }
            @Override public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> {
                    if (!HOST.equals(r.getOrigin().getHost())) { r.deny(); return; }
                    List<String> need = new ArrayList<>();
                    for (String what : r.getResources()) {
                        String p = PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(what) ? Manifest.permission.CAMERA : PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(what) ? Manifest.permission.RECORD_AUDIO : null;
                        if (p == null) { r.deny(); return; }
                        if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) need.add(p);
                    }
                    if (need.isEmpty()) r.grant(r.getResources()); else { media = r; requestPermissions(need.toArray(new String[0]), MEDIA); }
                });
            }
            @Override public void onShowCustomView(View v, CustomViewCallback done) {
                if (full != null) { done.onCustomViewHidden(); return; }
                full = v; fullDone = done;
                root.setPadding(0, 0, 0, 0);
                root.addView(v, new FrameLayout.LayoutParams(-1, -1));
                bars(false);
                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }
            @Override public void onHideCustomView() { leaveFull(); }
        });
        web.loadUrl(ORIGIN + "/index.html");
    }
    private static WebResourceResponse none() { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0])); }
    private void run(String js) { if (web != null) web.evaluateJavascript(js, null); }

    // ---------- what the page may ask for ----------

    private void ask(JSONObject o, Reply r) {
        switch (o.optString("op")) {
            case "save": save(o, r); break;
            case "open": r.ok(launch(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OPEN)); break;
            case "newFile": document = null; r.ok(true); break;
            case "edited": r.ok(true); break;
            case "print":
                PrintManager pm = (PrintManager) getSystemService(PRINT_SERVICE);
                String name = o.optString("name", "SlideBeta");
                pm.print(name, web.createPrintDocumentAdapter(name), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4.asLandscape()).build());
                r.ok(true);
                break;
            case "fetch": get(o.optString("url"), false, r); break;
            case "image": get(o.optString("url"), true, r); break;
            case "fileStart": export = new File(getCacheDir(), "export"); export.delete(); r.ok(true); break;
            case "filePart":
                File f = export;
                work.execute(() -> { try (OutputStream out = new FileOutputStream(f, true)) { out.write(Base64.decode(o.getString("data"), Base64.DEFAULT)); r.ok(true); } catch (Exception e) { r.fail(e); } });
                break;
            case "fileEnd": create(clean(o.optString("name")), o.optString("type"), EXPORT, r); break;
            default: r.fail(new IOException("unknown request"));
        }
    }
    private static String clean(String n) { String c = n.replaceAll("[\\\\/:*?\"<>|\\x00-\\x1f]+", " ").trim(); return c.isEmpty() ? "export" : c; }
    private boolean launch(Intent i, int code) {
        try { startActivityForResult(i, code); return true; } catch (ActivityNotFoundException e) { Toast.makeText(this, "No file app was found on this device", Toast.LENGTH_LONG).show(); return false; }
    }
    private void create(String name, String type, int code, Reply r) {
        if (waiting != null) waiting.ok(JSONObject.NULL);
        waiting = r;
        /* an unknown type keeps the name exactly as given */
        String t = code == SAVE || type.isEmpty() ? "application/octet-stream" : type;
        if (!launch(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(t).putExtra(Intent.EXTRA_TITLE, name), code)) { waiting = null; r.fail(new IOException("no file app")); }
    }
    private void save(JSONObject o, Reply r) {
        saveText = o.optString("text");
        if (saveText.isEmpty()) { r.fail(new IOException("nothing to save")); return; }
        if (!o.optBoolean("as") && document != null) { write(document, r); return; }
        create(clean(o.optString("name", "presentation.slidebeta")), "", SAVE, r);
    }
    private void write(Uri u, Reply r) {
        String t = saveText; saveText = null;
        work.execute(() -> {
            try (OutputStream out = getContentResolver().openOutputStream(u, "wt")) { out.write(t.getBytes(StandardCharsets.UTF_8)); } catch (Exception e) { r.fail(e); return; }
            runOnUiThread(() -> document = u);
            try { r.ok(new JSONObject().put("name", name(u))); } catch (JSONException e) { r.fail(e); }
        });
    }
    private String name(Uri u) {
        try (Cursor c = getContentResolver().query(u, new String[] {OpenableColumns.DISPLAY_NAME}, null, null, null)) { if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0); } catch (RuntimeException e) { /* some apps do not tell */ }
        return u.getLastPathSegment() == null ? "presentation" : u.getLastPathSegment();
    }
    private void openPending() {
        if (!ready || pending == null) return;
        Uri u = pending; pending = null;
        String n = name(u), id = UUID.randomUUID().toString();
        synchronized (this) { opened = u; openedId = id; }
        web.evaluateJavascript("sfFiles.openNative(" + JSONObject.quote(id) + "," + JSONObject.quote(n) + ")", v -> document = null); // saving asks where, so an original is never overwritten by surprise
    }
    @Override protected void onActivityResult(int code, int result, Intent data) {
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == PICK) {
            if (picker == null) return;
            List<Uri> l = new ArrayList<>();
            if (result == RESULT_OK && data != null && data.getClipData() != null) for (int i = 0; i < data.getClipData().getItemCount(); i++) l.add(data.getClipData().getItemAt(i).getUri()); else if (u != null) l.add(u);
            picker.onReceiveValue(l.isEmpty() ? null : l.toArray(new Uri[0])); picker = null;
        } else if (code == OPEN) { if (u != null) { pending = u; openPending(); } }
        else if (code == SAVE || code == EXPORT) {
            Reply r = waiting; waiting = null;
            if (r == null) return;
            if (u == null) { r.ok(JSONObject.NULL); return; }
            if (code == SAVE) { write(u, r); return; }
            File f = export;
            work.execute(() -> {
                try (InputStream in = new FileInputStream(f); OutputStream out = getContentResolver().openOutputStream(u, "wt")) { copy(in, out, Long.MAX_VALUE); r.ok(true); runOnUiThread(() -> Toast.makeText(this, "Saved " + name(u), Toast.LENGTH_SHORT).show()); } catch (Exception e) { r.fail(e); }
                f.delete();
            });
        }
    }
    @Override public void onRequestPermissionsResult(int code, String[] what, int[] got) {
        if (code != MEDIA || media == null) return;
        boolean ok = got.length > 0;
        for (int g : got) ok &= g == PackageManager.PERMISSION_GRANTED;
        if (ok) media.grant(media.getResources()); else media.deny();
        media = null;
    }
    private static void copy(InputStream in, OutputStream out, long max) throws IOException {
        byte[] b = new byte[65536];
        long all = 0;
        for (int n; (n = in.read(b)) > 0; ) { if ((all += n) > max) throw new IOException("too large"); out.write(b, 0, n); }
    }

    /** Pictures may come from any public site, never from this device or the local network. Text comes from three known sources. */
    private void get(String url, boolean image, Reply r) {
        net.execute(() -> {
            HttpURLConnection c = null;
            try {
                URL u = new URL(url);
                for (int hop = 0; ; hop++) {
                    String h = u.getHost().toLowerCase(Locale.ROOT);
                    boolean ok = image ? h.contains(".") && !h.contains(":") && !h.matches("[0-9.]+") && !h.matches(".*\\.(local|localhost|internal)") : h.equals("export.arxiv.org") || h.equals("api.datamuse.com") || h.equals("api.mymemory.translated.net");
                    if (!u.getProtocol().equals("https") || u.getPort() != -1 || !ok) throw new IOException("blocked address");
                    c = (HttpURLConnection) u.openConnection();
                    c.setInstanceFollowRedirects(false); c.setConnectTimeout(15000); c.setReadTimeout(15000);
                    int code = c.getResponseCode();
                    if (code == 200) break;
                    String next = c.getHeaderField("Location");
                    if (code < 301 || code > 308 || next == null || hop > 4) throw new IOException("HTTP " + code);
                    c.disconnect(); u = new URL(u, next);
                }
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                try (InputStream in = c.getInputStream()) { copy(in, out, 30_000_000); }
                String type = c.getContentType() == null ? "" : c.getContentType().split(";")[0];
                if (!image) r.ok(new String(out.toByteArray(), StandardCharsets.UTF_8));
                else if (!type.startsWith("image/")) throw new IOException("not an image");
                else r.ok(new JSONObject().put("type", type).put("data", Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)));
            } catch (Exception e) { r.fail(e); } finally { if (c != null) c.disconnect(); }
        });
    }

    // ---------- window ----------

    private void back() {
        if (full != null) { run("stop()"); leaveFull(); return; }
        if (!ready) { finish(); return; }
        web.evaluateJavascript("window.sfBack?sfBack():false", v -> { if (!"true".equals(v)) moveTaskToBack(true); });
    }
    /** Android 12 and older; newer versions use the callback registered in onCreate. */
    @android.annotation.SuppressLint("GestureBackNavigation") @SuppressWarnings("deprecation") @Override public void onBackPressed() { back(); }
    private void leaveFull() {
        if (full == null) return;
        root.removeView(full); full = null;
        fullDone.onCustomViewHidden();
        bars(true);
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        root.requestApplyInsets();
    }
    @SuppressWarnings("deprecation") private void bars(boolean on) {
        View d = getWindow().getDecorView();
        if (Build.VERSION.SDK_INT < 30) { d.setSystemUiVisibility(on ? 0 : View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY); return; }
        WindowInsetsController c = d.getWindowInsetsController();
        if (c == null) return;
        if (on) c.show(WindowInsets.Type.systemBars()); else { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); }
    }
    private void lightBars() {
        root.setBackgroundColor(getColor(R.color.bar));
        if (Build.VERSION.SDK_INT < 30) return;
        boolean dark = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        int m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        getWindow().getDecorView().post(() -> { WindowInsetsController c = getWindow().getInsetsController(); if (c != null) c.setSystemBarsAppearance(dark ? 0 : m, m); });
    }
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); lightBars(); }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (i.getData() != null) { pending = i.getData(); openPending(); } }
    @Override protected void onPause() { super.onPause(); if (ready) run("try{flushSave();idbPut(JSON.stringify(deck))}catch(e){}"); }
    @Override protected void onDestroy() { work.shutdown(); net.shutdown(); if (web != null) { root.removeAllViews(); web.destroy(); } super.onDestroy(); }
}
