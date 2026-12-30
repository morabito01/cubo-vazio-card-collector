package br.cubovazio.cards;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.util.Collections;

/* Janela do jogo no Android. O jogo fica no site: toda mudança publicada lá aparece aqui na próxima vez que abrir. */
public class Jogo extends Activity {
  static final String SITE = "https://morabito01.github.io/cubo-vazio-card-collector/";
  /* botão voltar: fecha a carta, volta ao menu ou, se já estiver no menu, sai; durante a abertura do pacote não faz nada */
  static final String VOLTA = "(()=>{const b=document.body,c=b.dataset.cena,x=document.querySelector('#fechar');if(b.classList.contains('com-detalhe')&&x){x.click();return 1}if(c==='abertura')return 1;if(c&&c!=='inicio'&&!b.classList.contains('em-login')){App.vai('inicio');return 1}return 0})()";
  static final int FOTO = 7;
  WebView tela;
  ValueCallback<Uri[]> espera;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    monta();
  }

  void monta() {
    tela = new WebView(this);
    tela.setBackgroundColor(Color.rgb(7, 3, 4));
    tela.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = tela.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(true);
    /* o jogo reconhece por aqui que este app sabe abrir a galeria */
    s.setUserAgentString(s.getUserAgentString() + " CuboVazioApp/2");
    s.setTextZoom(100);
    tela.setWebChromeClient(new WebChromeClient() {
      /* foto do perfil: abre a galeria do aparelho */
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> volta, FileChooserParams p) {
        if (espera != null) espera.onReceiveValue(null);
        espera = volta;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
        try { startActivityForResult(Intent.createChooser(i, "Escolher foto"), FOTO); } catch (Exception e) { espera = null; return false; }
        return true;
      }
    });
    tela.setWebViewClient(new WebViewClient() {
      /* só o jogo abre aqui dentro; outro endereço vai para o navegador */
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (!r.isForMainFrame()) return false;
        String u = r.getUrl().toString();
        if (u.startsWith(SITE)) return false;
        if (u.startsWith("https://")) try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception e) { }
        return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame()) v.loadUrl("file:///android_asset/sem-internet.html");
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        ((ViewGroup) v.getParent()).removeView(v);
        v.destroy();
        monta();
        return true;
      }
    });
    setContentView(tela);
    /* no Android 15 a página vai até a borda: reserva o lugar das barras e do teclado */
    if (Build.VERSION.SDK_INT >= 30) tela.setOnApplyWindowInsetsListener((v, i) -> {
      android.graphics.Insets m = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
      ViewGroup.MarginLayoutParams p = (ViewGroup.MarginLayoutParams) v.getLayoutParams();
      if (Build.VERSION.SDK_INT >= 35 && (p.leftMargin != m.left || p.topMargin != m.top || p.rightMargin != m.right || p.bottomMargin != m.bottom)) { p.setMargins(m.left, m.top, m.right, m.bottom); v.setLayoutParams(p); }
      return Build.VERSION.SDK_INT >= 35 ? WindowInsets.CONSUMED : v.onApplyWindowInsets(i);
    });
    cheia();
    tela.loadUrl(SITE, Collections.singletonMap("Cache-Control", "no-cache"));
  }

  @SuppressWarnings("deprecation")
  void cheia() {
    if (Build.VERSION.SDK_INT >= 30) {
      WindowInsetsController c = getWindow().getInsetsController();
      if (c != null) { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); }
    } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
  }

  @SuppressWarnings("deprecation")
  @Override protected void onActivityResult(int pedido, int res, Intent dados) {
    super.onActivityResult(pedido, res, dados);
    if (pedido != FOTO || espera == null) return;
    espera.onReceiveValue(res == RESULT_OK && dados != null && dados.getData() != null ? new Uri[] { dados.getData() } : null);
    espera = null;
  }

  @Override public void onWindowFocusChanged(boolean foco) { super.onWindowFocusChanged(foco); if (foco) cheia(); }
  @Override protected void onPause() { tela.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); tela.onResume(); }
  @Override protected void onDestroy() { tela.destroy(); super.onDestroy(); }

  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() { tela.evaluateJavascript(VOLTA, r -> { if (!"1".equals(r)) moveTaskToBack(true); }); }
}
