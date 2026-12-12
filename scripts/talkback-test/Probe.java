package test.sesizi.speech;

import android.media.AudioFormat;
import android.speech.tts.*;
import android.util.Log;

// Disposable CI emulator only. Emit two fixed assertion tokens, never speech text.
public final class Probe extends TextToSpeechService {
    public int onIsLanguageAvailable(String l, String c, String v) {
        return TextToSpeech.LANG_COUNTRY_AVAILABLE;
    }
    public int onLoadLanguage(String l, String c, String v) {
        return TextToSpeech.LANG_COUNTRY_AVAILABLE;
    }
    public String[] onGetLanguage() { return new String[]{"eng","USA",""}; }
    public void onStop() {}
    public void onSynthesizeText(SynthesisRequest req, SynthesisCallback cb) {
        String s=req.getCharSequenceText().toString().toLowerCase(java.util.Locale.ROOT);
        if(s.contains("open video or audio") || s.contains("video veya ses aç"))Log.i("SesIziCI","OPEN_OK");
        if(s.contains("save csv") || s.contains("csv indir"))Log.i("SesIziCI","CSV_OK");
        cb.start(16000, AudioFormat.ENCODING_PCM_16BIT,1);
        cb.audioAvailable(new byte[800],0,800);
        cb.done();
    }
}
