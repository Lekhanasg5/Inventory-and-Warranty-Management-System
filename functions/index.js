/**
 * Import function triggers from their respective submodules:
 *
 * const {onCall} = require("firebase-functions/v2/https");
 * const {onDocumentWritten} = require("firebase-functions/v2/firestore");
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

const {setGlobalOptions} = require("firebase-functions");
const {onRequest} = require("firebase-functions/https");
const {onDocumentCreated} = require("firebase-functions/v2/firestore");
const {getMessaging} = require("firebase-admin/messaging");
const admin = require("firebase-admin");
const logger = require("firebase-functions/logger");

// Initialize Firebase Admin
admin.initializeApp();

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 10 });

// Create and deploy your first functions
// https://firebase.google.com/docs/functions/get-started

// Function to send notification to a specific user
exports.sendNotification = onRequest(async (request, response) => {
  try {
    const { userId, title, body } = request.body;
    
    // Get user's token from Firestore
    const userDoc = await admin.firestore().collection('users').doc(userId).get();
    const fcmToken = userDoc.data()?.fcmToken;

    if (!fcmToken) {
      response.status(400).send('User does not have a valid FCM token');
      return;
    }

    // Create the notification message
    const message = {
      notification: {
        title: title,
        body: body
      },
      token: fcmToken
    };

    // Send the message
    const result = await getMessaging().send(message);
    logger.info('Notification sent successfully:', result);
    response.json({ success: true, messageId: result });
  } catch (error) {
    logger.error('Error sending notification:', error);
    response.status(500).send('Error sending notification: ' + error.message);
  }
});

// Automatically send notification when a new document is created in a collection
exports.onNewItem = onDocumentCreated('items/{itemId}', async (event) => {
  try {
    const snapshot = event.data;
    if (!snapshot) {
      return;
    }

    const data = snapshot.data();
    
    // Get all users with FCM tokens
    const usersSnapshot = await admin.firestore().collection('users')
      .where('fcmToken', '!=', null)
      .get();

    const notifications = [];
    
    // Send notification to all users with valid tokens
    usersSnapshot.forEach((userDoc) => {
      const token = userDoc.data().fcmToken;
      if (token) {
        notifications.push(
          getMessaging().send({
            notification: {
              title: 'New Item Added',
              body: `${data.name} has been added to inventory`
            },
            token: token
          })
        );
      }
    });

    // Send all notifications in parallel
    await Promise.all(notifications);
    logger.info('Notifications sent to all users');
  } catch (error) {
    logger.error('Error sending notifications:', error);
  }
});
