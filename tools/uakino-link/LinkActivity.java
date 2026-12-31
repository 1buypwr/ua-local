package app.ualocal.uakinolink;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;

/** Lampaf 1.8.7 Lite supplies a MIME type that UAKino 1.16 does not accept. */
public final class LinkActivity extends Activity {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        try {
            Intent input = getIntent();
            if (Intent.ACTION_VIEW.equals(input.getAction())
                    && "application/x-bittorrent".equals(input.getType())) {
                String data = input.getDataString();
                if (data != null && data.matches("uakino://movie/[1-9][0-9]{0,9}")) {
                    Uri uri = Uri.parse(data);
                    Integer.parseInt(uri.getLastPathSegment());
                    // Never forward extras, flags, a component or a package supplied by the caller.
                    startActivity(new Intent(Intent.ACTION_VIEW, uri).setPackage("ua.kino"));
                }
            }
        } catch (RuntimeException e) {
            Toast.makeText(this, "Не вдалося відкрити UAKino", Toast.LENGTH_SHORT).show();
        }
        finish();
    }
}
