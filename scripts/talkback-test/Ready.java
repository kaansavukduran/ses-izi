package test.sesizi.speech;

import android.app.Activity;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.util.Log;

// Confirm this disposable emulator resolves the test engine before starting TalkBack.
public final class Ready extends Activity {
    private TextToSpeech engine;
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        engine=new TextToSpeech(this,status->{
            if(status==TextToSpeech.SUCCESS && getPackageName().equals(engine.getDefaultEngine())){
                Log.i("SesIziCI","ENGINE_OK");
            }
            finish();
        });
    }
    @Override protected void onDestroy(){
        if(engine!=null)engine.shutdown();
        super.onDestroy();
    }
}
