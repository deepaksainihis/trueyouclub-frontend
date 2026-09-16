import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { getFirestore } from "firebase/firestore";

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

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Cloud Messaging and get a reference to the service
export const messaging = getMessaging(app);
export const db = getFirestore(app);

export const requestForToken = () => {
  return getToken(messaging, { vapidKey: 'BKowzyuJUjLrdZ0gtPUamyjZ8AZdr2RqsTKTaiK027q4WWkJCwim51FASe8pUqstBtZvVG-gOahzmKt16RS7TbU' })
    .then((currentToken) => {
      if (currentToken) {
        return currentToken;
      } else {
        console.log('No registration token available. Request permission to generate one.');
        return null;
      }
    })
    .catch((err) => {
      console.log('An error occurred while retrieving token. ', err);
      return null;
    });
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      resolve(payload);
    });
  });
