// firebase-init.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
   apiKey: "AIzaSyB0dG4Wc-R5xzdx3ElNxjkoU1f7ef2-Lnk",
  authDomain: "inventory-bc9ba.firebaseapp.com",
  projectId: "inventory-bc9ba",
  storageBucket: "inventory-bc9ba.firebasestorage.app",
  messagingSenderId: "340014539889",
  appId: "1:340014539889:web:7dfb0bcde4f840c60ee7d0",
  measurementId: "G-HXX6PG11PF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Simple notification function using the Notifications API
export async function showNotification(title, body) {
  if (!("Notification" in window)) {
    console.log("This browser does not support notifications");
    return;
  }

  try {
    let permission = Notification.permission;
    
    if (permission === "default") {
      permission = await Notification.requestPermission();
    }
    
    if (permission === "granted") {
      new Notification(title, {
        body: body,
        icon: '/firebase-logo.png'
      });
    }
  } catch (error) {
    console.error('Error showing notification:', error);
  }
}

// Initialize notifications
export async function initializeNotifications() {
  if (!("Notification" in window)) {
    console.log("This browser does not support notifications");
    return;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      console.log("Notification permission granted");
      
      // Register service worker for notifications
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
        console.log('Service Worker registered:', registration);
      }
    }
  } catch (error) {
    console.error('Error initializing notifications:', error);
  }
}

export async function initializeNotifications() {
  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      console.log('Notification permission granted.');
      
      // Get the token
      const currentToken = await getToken(messaging, { vapidKey: vapidKey });
      if (currentToken) {
        console.log('FCM Token:', currentToken);
        await saveTokenToDatabase(currentToken);
      } else {
        console.log('No registration token available.');
      }

      // Handle foreground messages
      onMessage(messaging, (payload) => {
        console.log('📩 Message received in foreground:', payload);
        // Create a notification if you want to show it while the app is open
        new Notification(payload.notification.title, {
          body: payload.notification.body,
          icon: payload.notification.icon || '/firebase-logo.png'
        });
      });
    } else {
      console.log('Notification permission denied.');
    }
  } catch (err) {
    console.error('Error initializing notifications:', err);
  }
}

// Save the FCM token to Firestore
async function saveTokenToDatabase(token) {
  try {
    const user = auth.currentUser;
    if (!user) {
      console.log('User not logged in');
      return;
    }

    await db.collection('users').doc(user.uid).set({
      fcmToken: token,
      updatedAt: new Date()
    }, { merge: true });
    
    console.log('Token saved to database');
  } catch (error) {
    console.error('Error saving token:', error);
  }
}
  if (permission === "granted") {
    getToken(messaging, { vapidKey })
      .then((token) => {
        console.log("✅ FCM token:", token);
        // TODO: Save this token to Firestore under the logged-in user
      })
      .catch((err) => console.error("Error getting token", err));
  } else {
    console.log("🔕 Notifications not allowed by user.");
  }
});

onMessage(messaging, (payload) => {
  console.log("📩 Message received:", payload);
  new Notification(payload.notification.title, {
    body: payload.notification.body,
    icon: payload.notification.icon
  });
});