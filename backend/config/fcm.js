const admin = require("firebase-admin");
const serviceAccount = require("./firebase-service-account.json");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const sendNotification = async (fcmToken, title, body, data = {}) => {
  if (!fcmToken) return;
  try {
    const result = await admin.messaging().send({
      token: fcmToken,
      notification: { title, body },
      data,
      android: { priority: "high" },
      apns: { payload: { aps: { sound: 'default' } } }
    });
    return result;
  } catch (error) {
    console.error("[FCM] Gagal kirim notifikasi:", error.message);
    throw error;
  }
};

const sendToMultiple = async (fcmTokens, title, body, data = {}) => {
  const validTokens = fcmTokens.filter(Boolean);
  if (validTokens.length === 0) return;
  try {
    await admin.messaging().sendEachForMulticast({
      tokens: validTokens,
      notification: { title, body },
      data,
      android: { priority: "high" },
    });
  } catch (error) {
    console.error("[FCM] Gagal kirim multicast:", error.message);
  }
};

module.exports = { sendNotification, sendToMultiple };
