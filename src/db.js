import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const app = initializeApp({
  apiKey: "AIzaSyBQ4kEOQ1e7gZuPHqh_NSYrWgox1zUUuBM",
  authDomain: "contact-book-8f059.firebaseapp.com",
  projectId: "contact-book-8f059",
  storageBucket: "contact-book-8f059.firebasestorage.app",
  messagingSenderId: "340203700003",
  appId: "1:340203700003:web:aa842f43dbb318c01c9696"
})

export const db = getFirestore(app)