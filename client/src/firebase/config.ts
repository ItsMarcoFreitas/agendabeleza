import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyByH7BlKgfj0TseQmO0frXnA7IhrHTyWEA",
  authDomain: "agendamento-815fa.firebaseapp.com",
  projectId: "agendamento-815fa",
  storageBucket: "agendamento-815fa.firebasestorage.app",
  messagingSenderId: "884982379782",
  appId: "1:884982379782:web:0036907ab83c4f95c39a87",
  measurementId: "G-086XX2FVNS",
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Serviços Firebase
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
