import { initializeApp } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyDBeu01dlLh1RmhWg677_4UvB25DNxpYYo",
  authDomain: "rentify-e422b.firebaseapp.com",
  projectId: "rentify-e422b",
  storageBucket: "rentify-e422b.firebasestorage.app",
  messagingSenderId: "661759499417",
  appId: "1:661759499417:web:984c760a31e3627ba7ac08"
};

const app = initializeApp(firebaseConfig);

export default app;