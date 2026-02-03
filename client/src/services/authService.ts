import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config";

export interface UserData {
  uid: string;
  email: string;
  name: string;
  phone: string;
  userType: "client" | "professional";
  professionalType?: "manicure" | "cabeleireira" | "maquiadora";
  bio?: string;
  createdAt: Date;
}

// Registrar novo usuário
export const registerUser = async (
  email: string,
  password: string,
  userData: Omit<UserData, "uid" | "createdAt">,
): Promise<User> => {
  try {
    // Criar usuário no Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    const user = userCredential.user;

    // Salvar dados adicionais no Firestore
    const fullUserData: UserData = {
      uid: user.uid,
      createdAt: new Date(),
      ...userData,
    };

    try {
      await setDoc(doc(db, "users", user.uid), fullUserData);
      console.log("✅ Dados salvos com sucesso no Firestore");
    } catch (firestoreError: any) {
      console.error("❌ Erro ao salvar no Firestore:", firestoreError);
      console.error("❌ Código do erro:", firestoreError.code);
      console.error("❌ Mensagem do erro:", firestoreError.message);

      // Não falhar completamente se o Firestore falhar
      // O usuário já foi criado no Auth
      throw new Error(
        "Usuário criado, mas erro ao salvar dados adicionais: " +
          firestoreError.message,
      );
    }

    return user;
  } catch (error: any) {
    console.error("Erro ao registrar usuário:", error);

    // Propagar o erro original para tratamento específico
    throw error;
  }
};

// Login de usuário
export const loginUser = async (
  email: string,
  password: string,
): Promise<User> => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    return userCredential.user;
  } catch (error) {
    console.error("Erro ao fazer login:", error);
    throw error;
  }
};

// Logout
export const logoutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Erro ao fazer logout:", error);
    throw error;
  }
};

// Obter dados do usuário
export const getUserData = async (uid: string): Promise<UserData | null> => {
  try {
    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as UserData;
    } else {
      return null;
    }
  } catch (error) {
    console.error("Erro ao obter dados do usuário:", error);
    throw error;
  }
};
