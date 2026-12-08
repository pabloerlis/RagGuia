package br.com.ragguia;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.AtomicFile;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.widget.Toast;
import android.view.Gravity;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private static final String UPDATE = "https://raw.githubusercontent.com/pabloerlis/RagGuia/main/web/index.html";
    private static final String UPDATE_CONTROL = ORIGIN + "__ragguia_update";
    private static final String MARKER = "<meta name=\"ragguia-content\" content=\"1\">";
    private static final int MAX_BYTES = 524288;
    private WebView web;
    private AtomicFile cached;
    private String loadedHtml;
    private boolean updating;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        TextView splash = new TextView(this);
        splash.setText("RagGuia\nCarregando a biblioteca…");
        splash.setGravity(Gravity.CENTER);
        splash.setTextSize(20);
        splash.setTextColor(Color.WHITE);
        splash.setBackgroundColor(0xff10141d);
        setContentView(splash);
        cached = new AtomicFile(new File(getFilesDir(), "library-v1.html"));
        new Thread(() -> {
            String content = cachedOrBundled();
            runOnUiThread(() -> {
                if (!isFinishing() && !isDestroyed()) show(content);
            });
        }, "ragguia-local-library").start();
    }

    private void toast(String message) {
        Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }

    private void downloadUpdate() {
        if (updating) return;
        updating = true;
        toast("Buscando atualização…");
        final String current = loadedHtml;
        new Thread(() -> {
            String next = null;
            String result;
            try {
                String fresh = fetch();
                if (!valid(fresh)) throw new IOException("Conteúdo inválido");
                if (fresh.equals(current)) {
                    result = "O guia está atualizado.";
                } else {
                    FileOutputStream out = null;
                    try {
                        out = cached.startWrite();
                        out.write(fresh.getBytes(StandardCharsets.UTF_8));
                        cached.finishWrite(out);
                        next = fresh;
                        result = "Guia baixado. Disponível offline.";
                    } catch (IOException e) {
                        if (out != null) cached.failWrite(out);
                        result = "Não foi possível salvar. O guia atual foi mantido.";
                    }
                }
            } catch (IOException e) {
                result = "Não foi possível atualizar. O guia atual continua offline.";
            }
            final String content = next;
            final String status = result;
            runOnUiThread(() -> {
                updating = false;
                if (isFinishing() || isDestroyed()) return;
                if (content != null) loadContent(content);
                toast(status);
            });
        }, "ragguia-update").start();
    }

    private String cachedOrBundled() {
        try (InputStream in = cached.openRead()) {
            String html = read(in);
            if (valid(html)) return html;
        } catch (IOException ignored) {}
        try (InputStream in = getAssets().open("index.html")) { return read(in); }
        catch (IOException ignored) { return "<html><body>Não foi possível abrir a biblioteca.</body></html>"; }
    }

    private static boolean valid(String html) {
        return html.startsWith("<!doctype html>") && html.contains(MARKER) && html.trim().endsWith("</html>");
    }

    private static String read(InputStream stream) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] block = new byte[8192];
        for (int n; (n = stream.read(block)) != -1;) {
            if (out.size() + n > MAX_BYTES) throw new IOException("Conteúdo acima do limite");
            out.write(block, 0, n);
        }
        return new String(out.toByteArray(), StandardCharsets.UTF_8);
    }

    private static String fetch() throws IOException {
        HttpsURLConnection con = (HttpsURLConnection) new URL(UPDATE).openConnection();
        con.setConnectTimeout(5000);
        con.setReadTimeout(8000);
        con.setInstanceFollowRedirects(false);
        con.setRequestProperty("Cache-Control", "no-cache");
        try {
            if (con.getResponseCode() != 200) throw new IOException("Atualização indisponível");
            try (InputStream in = con.getInputStream()) { return read(in); }
        } finally { con.disconnect(); }
    }

    private void show(String html) {
        web = new WebView(this);
        web.setBackgroundColor(0xff10141d);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setMixedContentMode(android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.getSettings().setSupportMultipleWindows(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (url != null && (url.equals(ORIGIN) || url.startsWith(ORIGIN + "#"))) {
                    view.evaluateJavascript("document.body.setAttribute('data-native-update','');"
                            + "if(typeof render==='function')render()", null);
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri uri = req.getUrl();
                if (UPDATE_CONTROL.equals(uri.toString())) {
                    if (req.isForMainFrame() && req.hasGesture()) downloadUpdate();
                    return true;
                }
                if ("https".equals(uri.getScheme()) && "appassets.androidplatform.net".equals(uri.getHost())
                    && (uri.getPath() == null || "/".equals(uri.getPath())) && uri.getFragment() != null) return false;
                if (req.isForMainFrame() && req.hasGesture() && "https".equals(uri.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (android.content.ActivityNotFoundException ignored) {}
                }
                return true;
            }
        });
        setContentView(web);
        loadContent(html);
    }

    private void loadContent(String html) {
        loadedHtml = html;
        web.loadDataWithBaseURL(ORIGIN, html, "text/html", "UTF-8", ORIGIN);
    }

    @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}
