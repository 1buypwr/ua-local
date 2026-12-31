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
            String id;
            if (Intent.ACTION_MAIN.equals(input.getAction())) {
                // Standalone check from the TV launcher. Open the card for Avatar (2009).
                id = "25";
            } else {
                String data = input.getDataString();
                if (!Intent.ACTION_VIEW.equals(input.getAction()) || data == null
                        || !data.matches("(?:magnet-ualink|uakino)://movie/[1-9][0-9]{0,9}")) {
                    finish();
                    return;
                }
                id = Uri.parse(data).getLastPathSegment();
                Integer.parseInt(id);
            }
            // Construct a new URI without copying any flags, extra data or MIME type.
            Uri uri = Uri.parse("uakino://movie/".concat(id));
            startActivity(new Intent(Intent.ACTION_VIEW, uri).setPackage("ua.kino"));
        } catch (RuntimeException e) {
            Toast.makeText(this, "UAKino Link 1.1 — не вдалося відкрити UAKino", Toast.LENGTH_LONG).show();
        }
        finish();
    }
}
