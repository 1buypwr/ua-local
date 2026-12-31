package app.ualocal.uakinolink;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;

public final class LinkActivity extends Activity {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        try {
            Intent input = getIntent();
            int id;
            if (Intent.ACTION_MAIN.equals(input.getAction())) {
                // Standalone test from the TV launcher. No network request here.
                id = 25;
                Toast.makeText(this, "UAKino Link 1.2 · ID 25", Toast.LENGTH_SHORT).show();
            } else {
                String data = input.getDataString();
                if (!Intent.ACTION_VIEW.equals(input.getAction()) || data == null
                        || !data.matches("(?:magnet-ualink|uakino)://movie/[1-9][0-9]{0,9}")) {
                    finish();
                    return;
                }
                id = Integer.parseInt(Uri.parse(data).getLastPathSegment());
            }
            // Match UAKino 1.16's movie notification intent. Keep UAKino
            // in its own task so the Lampa icon restores the original card.
            Intent movie = new Intent(Intent.ACTION_MAIN);
            movie.setClassName("ua.kino", "ua.kino.MainActivity");
            movie.addCategory(Intent.CATEGORY_LAUNCHER);
            movie.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP
                    | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            movie.putExtra("extra_notification_movie_id", id);
            startActivity(movie);
        } catch (RuntimeException e) {
            Toast.makeText(this, "UAKino Link 1.2 — не вдалося відкрити UAKino", Toast.LENGTH_LONG).show();
        }
        finish();
    }
}
