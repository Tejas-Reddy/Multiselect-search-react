import { useRef } from 'react';
import { useEffect, useState } from 'react'
import './App.css'
import Pill from './components/Pill';

function App() {

  const [searchTerm, setSearchTerm] = useState("")
  const [suggestion, setSuggestion] = useState([])
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [selectedUserSet, setSelectedUserSet] = useState(new Set())
  const inputRef = useRef(null)

  const fetchUsers = () => {
    if (searchTerm.trim() === "") {
      setSuggestion([]);
      return;
    }

    fetch(`https://dummyjson.com/users/search?q=${searchTerm}`)
      .then((res) => res.json())
      .then((data) => setSuggestion(data))
      .catch((error) => {
        console.log(error);
      })
  }

  const handleSelectUser = (user) => {
    setSelectedUsers([...selectedUsers, user])
    setSelectedUserSet(new Set([...selectedUserSet, user.email]))
    setSearchTerm("")
    setSuggestion([])
    inputRef.current.focus()
  }


  const handleRemoveUser = (user) => {
    const updatedUsers = selectedUsers.filter(selectedUsers => selectedUsers.id !== user.id)
    setSelectedUsers(updatedUsers)

    const updatedEmails = new Set(selectedUserSet)
    updatedEmails.delete(user.email)
    setSelectedUserSet(updatedEmails)
  }

  const handleKeyDown = (e) => {
    if (e.key === "Backspace" && e.target.value === "" && selectedUsers.length > 0) {
      const lastUser = selectedUsers[selectedUsers.length - 1];
      handleRemoveUser(lastUser);
      setSuggestion([])
    }
  }

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setSuggestion([]);
      return;
    }

    const delay = setTimeout(() => {
      fetchUsers();
    }, 500);

    return () => clearTimeout(delay);
  }, [searchTerm])

  return (
    <div className="search-input-main-con">
      <div className="search-input">
        {
          selectedUsers.map((user) => {
            return <Pill key={user.email} image={user.image} text={`${user.firstName} ${user.lastName}`} onClick={() => handleRemoveUser(user)} />
          })
        }
        <div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search.."
            ref={inputRef}
            onKeyDown={handleKeyDown}
          />
          {searchTerm && (
            <ul className="suggestion-list">
              {suggestion?.users?.map((user, index) => {
                return !selectedUserSet.has(user.email) ? (
                  <li key={user.email} onClick={() => handleSelectUser(user)}>
                    <img src={user.image} alt={user.firstName} />
                    <span>
                      {user.firstName} {user.lastName}
                    </span>
                  </li>
                ) : (<></>)
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
