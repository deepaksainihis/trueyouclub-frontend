importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js');

// TODO: Replace with your Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyAGKqgAtv93hnl8jqG1tvU8cOo-5LzxTDc",
  authDomain: "trueyou-club.firebaseapp.com",
  projectId: "trueyou-club",
  storageBucket: "trueyou-club.firebasestorage.app",
  messagingSenderId: "616309279415",
  appId: "1:616309279415:web:6891d9edff77932bd39b32",
  measurementId: "G-5FRJXY944E"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

// Listen for background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/logo192.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
