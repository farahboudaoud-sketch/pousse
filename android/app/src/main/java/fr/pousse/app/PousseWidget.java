package fr.pousse.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/** Widget « Aujourd'hui » : plantes à arroser, avec une coche pour valider l'arrosage sans ouvrir l'appli. */
public class PousseWidget extends AppWidgetProvider {

    static final String PREFS = "pousse_widget";
    static final String ACTION_WATER = "fr.pousse.app.WATER";
    static final int[] ROWS = {R.id.row1, R.id.row2, R.id.row3};
    static final int[] NAMES = {R.id.name1, R.id.name2, R.id.name3};
    static final int[] PLACES = {R.id.place1, R.id.place2, R.id.place3};
    static final int[] CHECKS = {R.id.check1, R.id.check2, R.id.check3};

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) manager.updateAppWidget(id, build(context));
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (!ACTION_WATER.equals(intent.getAction())) return;
        String plantId = intent.getStringExtra("id");
        if (plantId == null) return;
        SharedPreferences p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray list = new JSONArray(p.getString("list", "[]"));
            JSONArray kept = new JSONArray();
            for (int i = 0; i < list.length(); i++) {
                JSONObject o = list.getJSONObject(i);
                if (!plantId.equals(o.optString("id"))) kept.put(o);
            }
            JSONArray pending = new JSONArray(p.getString("pending", "[]"));
            JSONObject done = new JSONObject();
            done.put("id", plantId);
            done.put("t", System.currentTimeMillis());
            pending.put(done);
            p.edit().putString("list", kept.toString())
                .putInt("count", kept.length())
                .putString("pending", pending.toString()).apply();
        } catch (Exception ignored) { }
        refreshAll(context);
    }

    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, PousseWidget.class));
        if (ids == null || ids.length == 0) return;
        RemoteViews views = build(context);
        for (int id : ids) manager.updateAppWidget(id, views);
    }

    static RemoteViews build(Context context) {
        SharedPreferences p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.widget_pousse);
        boolean set = p.getBoolean("set", false);
        JSONArray list;
        try { list = new JSONArray(p.getString("list", "[]")); } catch (Exception e) { list = new JSONArray(); }
        int n = list.length();

        if (!set) v.setTextViewText(R.id.widget_count, "Ouvre l’appli");
        else if (n == 0) v.setTextViewText(R.id.widget_count, "Tout est arrosé");
        else v.setTextViewText(R.id.widget_count, n + (n > 1 ? " plantes ont soif" : " plante a soif"));

        for (int i = 0; i < 3; i++) {
            if (i < n) {
                JSONObject o = list.optJSONObject(i);
                v.setViewVisibility(ROWS[i], View.VISIBLE);
                v.setTextViewText(NAMES[i], o.optString("name"));
                v.setTextViewText(PLACES[i], o.optString("place"));
                Intent water = new Intent(context, PousseWidget.class);
                water.setAction(ACTION_WATER);
                water.putExtra("id", o.optString("id"));
                water.setData(Uri.parse("pousse://water/" + o.optString("id")));
                PendingIntent pi = PendingIntent.getBroadcast(context, 100 + i, water,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                v.setOnClickPendingIntent(CHECKS[i], pi);
            } else {
                v.setViewVisibility(ROWS[i], View.GONE);
            }
        }
        v.setViewVisibility(R.id.widget_more, n > 3 ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.widget_more, "+ " + (n - 3) + " autre" + (n - 3 > 1 ? "s" : ""));
        v.setViewVisibility(R.id.widget_empty, set && n == 0 ? View.VISIBLE : View.GONE);

        Intent open = new Intent(context, MainActivity.class);
        open.setAction(Intent.ACTION_MAIN);
        open.addCategory(Intent.CATEGORY_LAUNCHER);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
        PendingIntent tap = PendingIntent.getActivity(context, 0, open,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.widget_header, tap);
        v.setOnClickPendingIntent(R.id.widget_empty, tap);
        return v;
    }
}
