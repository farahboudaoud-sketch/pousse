package fr.pousse.app;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;

/** Pont entre l'appli et le widget : liste du jour envoyée au widget, arrosages cochés depuis le widget récupérés par l'appli. */
@CapacitorPlugin(name = "PousseWidget")
public class PousseWidgetPlugin extends Plugin {

    @PluginMethod
    public void update(PluginCall call) {
        JSArray list = call.getArray("list", new JSArray());
        Context ctx = getContext();
        ctx.getSharedPreferences(PousseWidget.PREFS, Context.MODE_PRIVATE).edit()
            .putString("list", list.toString())
            .putInt("count", list.length())
            .putBoolean("set", true)
            .apply();
        PousseWidget.refreshAll(ctx);
        call.resolve();
    }

    @PluginMethod
    public void consume(PluginCall call) {
        SharedPreferences p = getContext().getSharedPreferences(PousseWidget.PREFS, Context.MODE_PRIVATE);
        String pending = p.getString("pending", "[]");
        p.edit().putString("pending", "[]").apply();
        JSObject ret = new JSObject();
        try { ret.put("done", new JSArray(pending)); } catch (Exception e) { ret.put("done", new JSArray()); }
        call.resolve(ret);
    }
}
