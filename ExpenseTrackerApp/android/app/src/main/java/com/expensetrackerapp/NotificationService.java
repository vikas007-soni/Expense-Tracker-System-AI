package com.expensetrackerapp;

import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import com.facebook.react.ReactApplication;
import com.facebook.react.ReactInstanceManager;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.modules.core.DeviceEventManagerModule;

public class NotificationService extends NotificationListenerService {

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {

        if (sbn.getNotification() == null) return;

        CharSequence text = sbn.getNotification().extras.getCharSequence("android.text");

        if (text == null) return;

        try {
            ReactInstanceManager reactInstanceManager =
                    ((ReactApplication) getApplicationContext())
                            .getReactNativeHost()
                            .getReactInstanceManager();

            ReactContext reactContext = reactInstanceManager.getCurrentReactContext();

            //  SAFE CHECK (VERY IMPORTANT)
            if (reactContext != null && reactContext.hasActiveCatalystInstance()) {
                reactContext
                        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                        .emit("NOTIFICATION_RECEIVED", text.toString());
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}