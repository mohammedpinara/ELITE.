// Test Firebase connection
import { doc, getDocFromServer } from 'firebase/firestore';
import { db } from './firebase';

export async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase Connection: Success");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration: client is offline.");
    } else {
        console.error("Firebase Connection Error: ", error);
    }
  }
}
