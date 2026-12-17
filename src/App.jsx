import { useState, useEffect } from 'react'
import { Routes, Route, Link, useParams, useNavigate } from 'react-router-dom'
import { collection, getDocs, getDoc, addDoc, doc, orderBy, query } from 'firebase/firestore'
import { db } from './db'

function Contacts() {
  const [list, setList] = useState([])

  useEffect(() => {
    getDocs(query(collection(db, 'contacts'), orderBy('lastName')))
      .then(snap => setList(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
  }, [])

  return (
    <div>
      <h1>Contacts</h1>
      {list.map(c => (
        <p key={c.id}>
          <Link to={'/contacts/' + c.id}>{c.lastName}, {c.firstName}</Link>
        </p>
      ))}
    </div>
  )
}

function Details() {
  const { id } = useParams()
  const [contact, setContact] = useState(null)

  useEffect(() => {
    getDoc(doc(db, 'contacts', id)).then(snap => setContact(snap.data()))
  }, [id])

  if (!contact) return <p>Loading...</p>

  return (
    <div>
      <h1>{contact.firstName} {contact.lastName}</h1>
      <p>Email: {contact.email}</p>
      <Link to="/">Back to contacts</Link>
    </div>
  )
}

function New() {
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')

  function save(e) {
    e.preventDefault()
    addDoc(collection(db, 'contacts'), { firstName, lastName, email })
      .then(ref => navigate('/contacts/' + ref.id))
  }

  return (
    <form onSubmit={save}>
      <h1>New contact</h1>
      <input placeholder="First name" value={firstName} onChange={e => setFirstName(e.target.value)} />
      <input placeholder="Last name" value={lastName} onChange={e => setLastName(e.target.value)} />
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <button type="submit">Save</button>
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
        <Route path="/new" element={<New />} />
      </Routes>
    </div>
  )
}

export default App