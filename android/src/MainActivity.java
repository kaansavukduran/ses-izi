package com.kaansavukduran.sesizi;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.widget.TextView;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    private static final String PAGE = "https://appassets.androidplatform.net/SesIzi.html";
    private static final int OPEN = 10, SAVE = 11;
    private WebView web;
    private ValueCallback<Uri[]> pending;
    private byte[] report;
    private final ExecutorService writer = Executors.newSingleThreadExecutor();

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        if (Build.VERSION.SDK_INT >= 35) {
            web.setOnApplyWindowInsetsListener((view,insets) -> {
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                return !PAGE.equals(request.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest request) {
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> result, FileChooserParams params) {
                if(pending!=null) pending.onReceiveValue(null);
                pending=result;
                boolean project=false, transcript=false;
                for (String type:params.getAcceptTypes()) {
                    if(type.contains("text/") || type.contains("srt") || type.contains("vtt"))transcript=true;
                    if(type.contains("json"))project=true;
                }
                String[] types=transcript?new String[]{"text/*","application/x-subrip","application/octet-stream"}:project?new String[]{"application/json","text/plain","application/octet-stream"}:new String[]{"audio/*","video/*"};
                Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
                    .putExtra(Intent.EXTRA_MIME_TYPES,types)
                    .putExtra(Intent.EXTRA_LOCAL_ONLY,true);
                try{startActivityForResult(pick,OPEN);}
                catch(RuntimeException ex){pending=null;return false;}
                return true;
            }
        });
        web.addJavascriptInterface(new Export(),"SesIziAndroid");
        // Use a secure origin for WebCodecs. The entry page is always read from
        // the signed APK itself, even when WebView blocks all network requests.
        try (InputStream in=getAssets().open("SesIzi.html");
             ByteArrayOutputStream data=new ByteArrayOutputStream()) {
            byte[] block=new byte[16384];
            int n;
            while ((n=in.read(block))!=-1) data.write(block,0,n);
            web.loadDataWithBaseURL(PAGE,data.toString("UTF-8"),"text/html","UTF-8",PAGE);
        } catch(IOException e){
            TextView error=new TextView(this);
            error.setText("Sesİzi açılamadı. Uygulamayı yeniden kurmayı dene. / Try reinstalling Sesİzi.");
            setContentView(error);
        }
    }

    public final class Export {
        @JavascriptInterface public void saveReport(String csv){
            if (csv==null || (!csv.startsWith("\uFEFFBaşlangıç (sn);") && !csv.startsWith("\uFEFFStart (s);")) || csv.length()>8000000) {
                status("Rapor kaydedilemedi.");return;
            }
            save(csv,"text/csv","SesIzi-olcumler.csv");
        }
        @JavascriptInterface public void saveMotion(String csv){
            if(csv==null || !csv.startsWith("\uFEFFStart_s;End_s;Tracked_s;") || csv.length()>8000000){
                status("Rapor kaydedilemedi.");return;
            }
            save(csv,"text/csv","SesIzi-motion.csv");
        }
        @JavascriptInterface public void saveProject(String json){
            if(json==null || !json.startsWith("{\"format\":\"sesizi\",") || json.length()>8000000){
                status("Proje kaydedilemedi.");return;
            }
            save(json,"application/json","SesIzi-proje.json");
        }
        private void save(String text,String mime,String name){
            runOnUiThread(()->{
                if(isDestroyed() || report!=null || !PAGE.equals(web.getUrl()))return;
                report=text.getBytes(StandardCharsets.UTF_8);
                Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(mime).putExtra(Intent.EXTRA_TITLE,name)
                    .putExtra(Intent.EXTRA_LOCAL_ONLY,true);
                try{startActivityForResult(save,SAVE);}
                catch(RuntimeException e){report=null;status("Kayıt konumu açılamadı.");}
            });
        }
    }

    private void status(String text){
        runOnUiThread(()->{
            if(!isDestroyed())web.evaluateJavascript("window.csvResult("+org.json.JSONObject.quote(text)+")",null);
        });
    }

    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        Uri uri=result==RESULT_OK && data!=null ? data.getData():null;
        if(uri!=null && !"content".equals(uri.getScheme()))uri=null;
        if(code==OPEN && pending!=null){
            pending.onReceiveValue(uri==null?null:new Uri[]{uri});
            pending=null;
        }
        if(code==SAVE){
            final byte[] bytes=report;
            final Uri file=uri;
            report=null;
            if(file==null || bytes==null){status("Kaydetme iptal edildi.");return;}
            writer.execute(()->{
                try(OutputStream out=getContentResolver().openOutputStream(file,"wt")){
                    if(out==null)throw new IOException();
                    out.write(bytes);
                } catch(IOException | RuntimeException ex){
                    status("Dosya kaydedilemedi. Farklı bir klasör dene.");return;
                }
                status("Dosya kaydedildi.");
            });
        }
    }
    @Override protected void onPause(){
        web.evaluateJavascript("document.querySelector('video')?.pause()",null);
        web.onPause();
        super.onPause();
    }
    @Override protected void onResume(){super.onResume();web.onResume();}
    @Override protected void onDestroy(){
        if(pending!=null)pending.onReceiveValue(null);
        writer.shutdown();
        web.removeJavascriptInterface("SesIziAndroid");
        web.destroy();
        super.onDestroy();
    }
}
