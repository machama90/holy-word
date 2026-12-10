package com.holyword.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Widget "Versículo do dia" do Holy Word.
 * A app escreve os versículos dos próximos 31 dias em SharedPreferences ("CapacitorStorage", chave "widget");
 * o widget escolhe o do dia de hoje e atualiza-se sozinho a cada 30 minutos.
 */
public class VerseWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) update(context, manager, id);
    }

    static void update(Context context, AppWidgetManager manager, int id) {
        String title = "✝ VERSÍCULO DO DIA";
        String text = "Lâmpada para os meus pés é tua palavra, e luz para o meu caminho.";
        String ref = "Salmos 119:105";
        try {
            SharedPreferences prefs = context.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
            String raw = prefs.getString("widget", null);
            if (raw != null) {
                JSONObject all = new JSONObject(raw);
                String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
                JSONObject day = all.optJSONObject(today);
                if (day != null) {
                    title = day.optString("title", title);
                    text = day.optString("text", text);
                    ref = day.optString("ref", ref);
                }
            }
        } catch (Exception ignored) {
            // mantém o versículo por omissão
        }

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_verse);
        views.setTextViewText(R.id.widget_title, title);
        views.setTextViewText(R.id.widget_text, "“" + text + "”");
        views.setTextViewText(R.id.widget_ref, ref);

        Intent intent = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (intent != null) {
            PendingIntent pi = PendingIntent.getActivity(context, 0, intent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_root, pi);
        }
        manager.updateAppWidget(id, views);
    }
}
