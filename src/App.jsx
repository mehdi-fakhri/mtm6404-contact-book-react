import { useState, useEffect } from 'react'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { db } from './db'

function App() {
  const [contacts, setContacts] = useState([])

  useEffect(() => {
    getDocs(query(collection(db, 'contacts'), orderBy('lastName')))
      .then(snapshot => setContacts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))))
  }, [])

  return (
    <div>
      <h1>Contacts</h1>
      {contacts.map(c => (
        <p key={c.id}>{c.lastName}, {c.firstName} ({c.email})</p>
      ))}
    </div>
  )
}

export default App