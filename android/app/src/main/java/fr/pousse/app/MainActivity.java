package fr.pousse.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PousseWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
