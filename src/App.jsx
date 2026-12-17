import { useState, useEffect } from 'react'
import { Routes, Route, Link, useParams, useNavigate } from 'react-router-dom'
import { collection, getDocs, getDoc, addDoc, updateDoc, deleteDoc, doc, orderBy, query } from 'firebase/firestore'
import { db } from './db'

function Contacts() {
  const [contacts, setContacts] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    getDocs(query(collection(db, 'contacts'), orderBy('lastName'))).then(snapshot => {
      setContacts(snapshot.docs.map(item => ({ id: item.id, ...item.data() })))
    })
  }, [])

  return (
    <div>
      <h1>Contacts</h1>
      <input placeholder="Search" onChange={event => setSearch(event.target.value)} />
      {contacts
        .filter(contact => (contact.firstName + ' ' + contact.lastName).toLowerCase().includes(search.toLowerCase()))
        .map(contact => (
          <p key={contact.id}>
            <Link to={'/contacts/' + contact.id}>{contact.lastName}, {contact.firstName}</Link>
          </p>
        ))}
    </div>
  )
}

function Details() {
  const { id } = useParams()
  const [contact, setContact] = useState(null)

  useEffect(() => {
    getDoc(doc(db, 'contacts', id)).then(snapshot => setContact(snapshot.data()))
  }, [id])

  if (!contact) return <p>Loading...</p>

  return (
    <div>
      <h1>{contact.firstName} {contact.lastName}</h1>
      {Object.entries(contact).map(([key, value]) => (
        <p key={key}><strong>{key}:</strong> {value}</p>
      ))}
      <Link to={'/contacts/' + id + '/edit'}>Edit</Link>
    </div>
  )
}

function Form() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')

  useEffect(() => {
    if (id) {
      getDoc(doc(db, 'contacts', id)).then(snapshot => {
        const contact = snapshot.data()
        setFirstName(contact.firstName)
        setLastName(contact.lastName)
        setEmail(contact.email)
      })
    }
  }, [id])

  function save(event) {
    event.preventDefault()
    const data = { firstName, lastName, email }
    if (id) {
      updateDoc(doc(db, 'contacts', id), data).then(() => navigate('/contacts/' + id))
    } else {
      addDoc(collection(db, 'contacts'), data).then(newDoc => navigate('/contacts/' + newDoc.id))
    }
  }

  function remove() {
    deleteDoc(doc(db, 'contacts', id)).then(() => navigate('/'))
  }

  return (
    <form onSubmit={save}>
      <h1>{id ? 'Edit contact' : 'New contact'}</h1>
      <input placeholder="First name" value={firstName} onChange={event => setFirstName(event.target.value)} required />
      <input placeholder="Last name" value={lastName} onChange={event => setLastName(event.target.value)} required />
      <input placeholder="Email" value={email} onChange={event => setEmail(event.target.value)} required />
      <button type="submit">Save</button>
      {id && <button type="button" onClick={remove}>Delete</button>}
    </form>
  )
}

function App() {
  return (
    <div>
      <nav>
        <Link to="/">Contacts</Link> | <Link to="/new">+ New contact</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Contacts />} />
        <Route path="/contacts/:id" element={<Details />} />
        <Route path="/contacts/:id/edit" element={<Form />} />
        <Route path="/new" element={<Form />} />
      </Routes>
    </div>
  )
}

export default App