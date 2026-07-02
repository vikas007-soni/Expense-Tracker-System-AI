package com.expensetrackerapp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.telephony.SmsMessage;

import com.facebook.react.ReactApplication;
import com.facebook.react.ReactInstanceManager;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.modules.core.DeviceEventManagerModule;

public class SMSReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {

        if (intent.getAction().equals("android.provider.Telephony.SMS_RECEIVED")) {

            Bundle bundle = intent.getExtras();
            if (bundle != null) {

                Object[] pdus = (Object[]) bundle.get("pdus");

                if (pdus != null) {
                    for (Object pdu : pdus) {

                        SmsMessage sms = SmsMessage.createFromPdu((byte[]) pdu);
                        String message = sms.getMessageBody();

                        try {
                            ReactInstanceManager reactInstanceManager =
                                    ((ReactApplication) context.getApplicationContext())
                                            .getReactNativeHost()
                                            .getReactInstanceManager();

                            ReactContext reactContext = reactInstanceManager.getCurrentReactContext();

                            //  SAFE CHECK (IMPORTANT)
                            if (reactContext != null && reactContext.hasActiveCatalystInstance()) {
                                reactContext
                                        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                                        .emit("SMS_RECEIVED", message);
                            }

                        } catch (Exception e) {
                            e.printStackTrace(); // prevent crash
                        }
                    }
                }
            }
        }
    }
}