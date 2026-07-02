import AsyncStorage from '@react-native-async-storage/async-storage';

const SERVER_BASE_URL = "http://10.81.45.89:8000";

const sendToDS = async (message: string) => {
  try {
    const accessToken = await AsyncStorage.getItem('accessToken');
    const userId = await AsyncStorage.getItem('userId');

    if (!accessToken) {
      console.log("No token found, skipping message");
      return;
    }

    console.log("Sending to DS via Kong...");

    const response = await fetch(`${SERVER_BASE_URL}/v1/ds/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        message: message,
      }),
    });

    console.log("DS Response Status:", response.status);

  } catch (err) {
    console.log("DS API Error:", err);
  }
};

export default sendToDS;