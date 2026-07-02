import { DeviceEventEmitter } from 'react-native';
import sendToDS from '../api/MessageService';

//  Filter only useful messages (IMPORTANT)
const isFinancialMessage = (msg: string) => {
  const keywords = ['debited', 'credited', 'upi', 'rs', 'inr', 'spent'];
  return keywords.some(k => msg.toLowerCase().includes(k));
};

export const initMessageListener = () => {

  console.log("Message Listener Initialized");

  //  SMS Listener
  DeviceEventEmitter.addListener('SMS_RECEIVED', async (message) => {
    console.log("SMS RECEIVED:", message);

    if (!isFinancialMessage(message)) return;

    await sendToDS(message);
  });

  //  Notification Listener
  DeviceEventEmitter.addListener('NOTIFICATION_RECEIVED', async (message) => {
    console.log("NOTIFICATION RECEIVED:", message);

    if (!isFinancialMessage(message)) return;

    await sendToDS(message);
  });
};