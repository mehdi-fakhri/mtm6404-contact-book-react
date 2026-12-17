import { useState, useEffect } from 'react'
import { Routes, Route, Link, useParams, useNavigate } from 'react-router-dom'
import { collection, getDocs, getDoc, addDoc, updateDoc, deleteDoc, doc, orderBy, query } from 'firebase/firestore'
import { db } from './db'

function Contacts() {
  const [contacts, setContacts] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    getDocs(query(collection(db, 'contacts'), orderBy('lastName')))
      .then(snapshot => {
        const list = snapshot.docs.map(item => ({ id: item.id, ...item.data() }))
        setContacts(list)
      })
  }, [])

  const matches = contacts.filter(contact => {
    const fullName = (contact.firstName + ' ' + contact.lastName).toLowerCase()
    return fullName.includes(search.toLowerCase())
  })

  return (
    <div>
      <h1>Contacts</h1>
      <input placeholder="Search" onChange={event => setSearch(event.target.value)} />
      {matches.map(contact => (
        <p key={contact.id}>
          <Link to={'/contacts/' + contact.id}>
            {contact.lastName}, {contact.firstName}
          </Link>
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
      <p>Email: {contact.email}</p>
      <Link to={'/contacts/' + id + '/edit'}>Edit</Link> | <Link to="/">Back to contacts</Link>
    </div>
  )
}

function New() {
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')

  function saveContact(event) {
    event.preventDefault()
    addDoc(collection(db, 'contacts'), { firstName, lastName, email })
      .then(newDoc => navigate('/contacts/' + newDoc.id))
  }

  return (
    <form onSubmit={saveContact}>
      <h1>New contact</h1>
      <input placeholder="First name" value={firstName} onChange={event => setFirstName(event.target.value)} />
      <input placeholder="Last name" value={lastName} onChange={event => setLastName(event.target.value)} />
      <input placeholder="Email" value={email} onChange={event => setEmail(event.target.value)} />
      <button type="submit">Save</button>
    </form>
  )
}

function Edit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')

  useEffect(() => {
    getDoc(doc(db, 'contacts', id)).then(snapshot => {
      const contact = snapshot.data()
      setFirstName(contact.firstName)
      setLastName(contact.lastName)
      setEmail(contact.email)
    })
  }, [id])

  function saveChanges(event) {
    event.preventDefault()
    updateDoc(doc(db, 'contacts', id), { firstName, lastName, email })
      .then(() => navigate('/contacts/' + id))
  }

  function deleteContact() {
    deleteDoc(doc(db, 'contacts', id)).then(() => navigate('/'))
  }

  return (
    <form onSubmit={saveChanges}>
      <h1>Edit contact</h1>
      <input value={firstName} onChange={event => setFirstName(event.target.value)} />
      <input value={lastName} onChange={event => setLastName(event.target.value)} />
      <input value={email} onChange={event => setEmail(event.target.value)} />
      <button type="submit">Save</button>
      <button type="button" onClick={deleteContact}>Delete</button>
    </form>
  )
}

function App() {
  return (
    <div>
      <Link to="/">Contacts</Link> | <Link to="/new">+</Link>
      <Routes>
        <Route path="/" element={<Contacts />} />
        <Route path="/contacts/:id" element={<Details />} />
        <Route path="/contacts/:id/edit" element={<Edit />} />
        <Route path="/new" element={<New />} />
      </Routes>
    </div>
  )
}

export default App