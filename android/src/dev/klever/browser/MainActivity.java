package dev.klever.browser;
import android.app.*;
import android.content.*;
import android.graphics.*;
import android.os.*;
import android.view.*;
import android.view.inputmethod.*;
import android.webkit.*;
import android.widget.*;
import java.util.*;

public class MainActivity extends Activity {
    LinearLayout root,bar,tools;
    FrameLayout stage;
    EditText address;
    Button count;
    SharedPreferences prefs;
    boolean gx;
    WebView current;
    final ArrayList<WebView> tabs=new ArrayList<>();
    final String[] engines={"https://www.google.com/search?q=","https://duckduckgo.com/?q=","https://yandex.ru/search/?text="};
    int dp(int x){return Math.round(x*getResources().getDisplayMetrics().density);}
    Button button(LinearLayout row,String label,String hint,Runnable run){
        Button b=new Button(this);
        b.setText(label);b.setTextSize(20);b.setContentDescription(hint);
        b.setMinWidth(0);b.setMinimumWidth(0);b.setPadding(0,0,0,0);
        b.setBackgroundResource(android.R.drawable.list_selector_background);
        b.setOnClickListener(v->run.run());row.addView(b,new LinearLayout.LayoutParams(0,dp(52),1));return b;
    }
    public void onCreate(Bundle state){
        super.onCreate(state);
        prefs=getSharedPreferences("klever",MODE_PRIVATE);
        gx=prefs.getBoolean("gx",false);
        root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);
        root.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;
        });
        bar=new LinearLayout(this);bar.setGravity(Gravity.CENTER_VERTICAL);
        address=new EditText(this);address.setSingleLine();address.setHint("Поиск или адрес");address.setTextSize(16);
        address.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI);
        address.setImeOptions(EditorInfo.IME_ACTION_GO);address.setSelectAllOnFocus(true);
        address.setOnEditorActionListener((v,id,e)->{go(address.getText().toString());return true;});
        bar.addView(address,new LinearLayout.LayoutParams(0,dp(54),1));
        Button menu=button(bar,"☰","Меню",this::menu);
        menu.setLayoutParams(new LinearLayout.LayoutParams(dp(54),dp(54)));
        root.addView(bar);stage=new FrameLayout(this);
        root.addView(stage,new LinearLayout.LayoutParams(-1,0,1));
        tools=new LinearLayout(this);root.addView(tools);
        button(tools,"‹","Назад",()->{if(current.canGoBack())current.goBack();});
        button(tools,"›","Вперёд",()->{if(current.canGoForward())current.goForward();});
        button(tools,"↻","Обновить",()->current.reload());
        button(tools,"+","Новая вкладка",()->add(""));
        count=button(tools,"1","Вкладки",this::listTabs);
        button(tools,"×","Закрыть вкладку",this::close);
        setContentView(root);style();
        String u=getIntent().getDataString();add(http(u)?u:"");
    }
    void style(){
        int accent=gx?0xffff446b:0xff78ebbc;
        root.setBackgroundColor(gx?0xff190e1c:0xff252630);
        address.setTextColor(Color.WHITE);address.setHintTextColor(0xffbebeca);
        for(int i=0;i<tools.getChildCount();i++)((Button)tools.getChildAt(i)).setTextColor(accent);
        ((Button)bar.getChildAt(1)).setTextColor(accent);
    }
    boolean http(String u){return u!=null&&(u.startsWith("https://")||u.startsWith("http://"));}
    void go(String input){
        String u=input.trim();if(u.isEmpty())return;
        if(!http(u))u=u.contains(".")&&!u.contains(" ")&&!u.contains("://")?"https://"+u:engines[prefs.getInt("engine",0)]+android.net.Uri.encode(u);
        address.clearFocus();getSystemService(InputMethodManager.class).hideSoftInputFromWindow(address.getWindowToken(),0);
        current.loadUrl(u);
    }
    void add(String u){
        WebView v=new WebView(this);
        WebSettings s=v.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setBuiltInZoomControls(true);s.setDisplayZoomControls(false);s.setUseWideViewPort(true);s.setLoadWithOverviewMode(true);
        v.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return !http(r.getUrl().toString());}
            public void onPageStarted(WebView w,String url,Bitmap icon){if(w==current)address.setText(http(url)?url:"");}
            public void onPageFinished(WebView w,String url){if(w==current&&!address.hasFocus())address.setText(http(url)?url:"");if(http(url))save("history",url);}
        });
        tabs.add(v);select(v);if(http(u))v.loadUrl(u);else home();
    }
    void home(){
        current.loadDataWithBaseURL(null,"<meta name=viewport content='width=device-width'><body style='display:grid;place-items:center;margin:0;height:100vh;background:linear-gradient(155deg,"+(gx?"#180921,#751137":"#162343,#535588")+");color:white;font:600 36px sans-serif'><center><svg width=104 height=104 viewBox='0 0 100 100' fill='"+(gx?"#ff446b":"#74f2c1")+"'><circle cx=32 cy=32 r=21/><circle cx=68 cy=32 r=21/><circle cx=32 cy=68 r=21/><circle cx=68 cy=68 r=21/><circle cx=50 cy=50 r=11/></svg><br>Клевер</center>","text/html","UTF-8",null);
    }
    void select(WebView v){
        if(current!=null&&tabs.contains(current))current.onPause();
        current=v;stage.removeAllViews();stage.addView(v);v.onResume();
        v.setAlpha(.5f);v.animate().alpha(1).setDuration(180);
        address.setText(http(v.getUrl())?v.getUrl():"");count.setText(String.valueOf(tabs.size()));
    }
    void close(){
        WebView old=current;tabs.remove(old);stage.removeAllViews();old.destroy();current=null;
        if(tabs.isEmpty())add("");else select(tabs.get(tabs.size()-1));
    }
    void listTabs(){
        String[] labels=new String[tabs.size()];
        for(int i=0;i<tabs.size();i++){WebView t=tabs.get(i);labels[i]=http(t.getUrl())?t.getTitle()+" — "+t.getUrl():"Новая вкладка";}
        new AlertDialog.Builder(this).setTitle("Вкладки").setItems(labels,(d,i)->select(tabs.get(i))).show();
    }
    ArrayList<String> read(String k){
        ArrayList<String> a=new ArrayList<>(Arrays.asList(prefs.getString(k,"").split("\n")));a.remove("");return a;
    }
    void save(String k,String u){
        ArrayList<String> a=read(k);a.remove(u);a.add(0,u);
        if(k.equals("history")&&a.size()>300)a.remove(a.size()-1);
        prefs.edit().putString(k,String.join("\n",a)).apply();
    }
    void showList(String k){
        String[] list=read(k).toArray(new String[0]);
        new AlertDialog.Builder(this).setTitle(k.equals("marks")?"Закладки":"История").setItems(list,(d,i)->go(list[i])).show();
    }
    void menu(){
        new AlertDialog.Builder(this).setItems(new String[]{"Добавить закладку","Закладки","История","Найти на странице","Поисковая система",gx?"Выключить GX":"Включить GX"},(d,i)->{
            switch(i){
            case 0:if(http(current.getUrl())){save("marks",current.getUrl());Toast.makeText(this,"Сохранено",Toast.LENGTH_SHORT).show();}break;
            case 1:showList("marks");break;
            case 2:showList("history");break;
            case 3:current.showFindDialog(null,true);break;
            case 4:new AlertDialog.Builder(this).setItems(new String[]{"Google","DuckDuckGo","Яндекс"},(a,n)->prefs.edit().putInt("engine",n).apply()).show();break;
            case 5:gx=!gx;prefs.edit().putBoolean("gx",gx).apply();style();if(!http(current.getUrl()))home();break;
            }
        }).show();
    }
    public void onBackPressed(){if(current.canGoBack())current.goBack();else if(tabs.size()>1)close();else super.onBackPressed();}
    protected void onDestroy(){stage.removeAllViews();for(WebView v:tabs)v.destroy();super.onDestroy();}
}
