import { getFirestore, collection, getDocs, addDoc } from "firebase/firestore";
import app from "./firebase";
import { doc, deleteDoc } from "firebase/firestore";

export const deleteRental = async (id: string) => {
  await deleteDoc(doc(db, "rentals", id));
};

const db = getFirestore(app);

// get items
export const getItems = async () => {
  const snapshot = await getDocs(collection(db, "items"));
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

// get rentals
export const getRentals = async () => {
  const snapshot = await getDocs(collection(db, "rentals"));
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

// add item
export const addItem = async (item: any) => {
  await addDoc(collection(db, "items"), item);
};

export const addRental = async (rental: any) => {
  await addDoc(collection(db, "rentals"), rental);
};