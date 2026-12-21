import { useState, useEffect, useRef } from 'react'
import blogService from './services/blogs'
import loginService from './services/login'

import Blog from './components/Blog'
import Notification from './components/Notification'
import LoginScreen from './components/LoginScreen'
import NewBlog from './components/NewBlog'
import Toggleable from './components/Toggleable'

import {
  BrowserRouter as Router,
  Routes, Route, Link
} from 'react-router-dom'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notificationMessage, setNotificationMessage] = useState(null)
  const [notificationColor, setNotificationColor] = useState('green')
  const newBlogRef = useRef()

  useEffect(() => {
    const fetchBlogs = async () => {
      const fetchedBlogs = await blogService.getAll()
      handleBlogSort(fetchedBlogs)
    }
    fetchBlogs()
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const handleNotificationMessage = (message, color) => {
    setNotificationColor(`${color}`)
    setNotificationMessage(`${message}`)
    setTimeout(() => {
      setNotificationMessage(null)
    }, 5000)
  }
  const handleLogin = async (loginInfo) => {
    try {
      const user = await loginService.login(loginInfo)
      window.localStorage.setItem(
        'loggedBlogappUser', JSON.stringify(user)
      )
      blogService.setToken(user.token)
      setUser(user)
    } catch {
      handleNotificationMessage('wrong username or password', 'red')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    setUser(null)
  }

  const handleCreateBlog = async blogObject => {
    try{
      newBlogRef.current.toggleVisibility()
      const returnedBlog = await blogService.create(blogObject)
      setBlogs(blogs.concat(returnedBlog))
      handleNotificationMessage(`${returnedBlog.title} by ${returnedBlog.author} added`, 'green')
    } catch (e) {
      handleNotificationMessage(`Failed to add: ${e}`, 'red')
    }
  }

  const handleLiking = async blog => {

    const updatedBlog = await blogService.patch(blog)
    const updatedBlogs = blogs.map(blog => blog.id === updatedBlog.id ? { ...updatedBlog } : blog)
    console.log(updatedBlog)
    handleBlogSort(updatedBlogs)
  }

  const handleBlogSort = (updatedBlogs) => {
    const sortedBlogs = [...updatedBlogs].sort((a, b) => b.likes - a.likes)
    setBlogs(sortedBlogs)
  }

  const handleDeletion = async (deletedBlog) => {
    try{
      await blogService.remove(deletedBlog.id)
      const updatedBlogs = blogs.filter(blog => blog.id !== deletedBlog.id)
      setBlogs(updatedBlogs)
      handleNotificationMessage('Succesful deletion', 'green')
    } catch(e) {
      handleNotificationMessage(`Failed deletion: ${e}`, 'red')
    }
  }

  const padding = {  // Temp
    padding: 5
  }
  const Blogs = ({
    blogs,
    user,
    notificationMessage,
    notificationColor,
    handleLogout,
    newBlogRef,
    handleCreateBlog,
    handleLiking,
    handleDeletion
  }) => (
    <div>
      <h2>blogs</h2>
      <Notification message={notificationMessage} notificationColor={notificationColor}></Notification>
      <div>
        <p>{user.name} logged in</p>
        <button onClick={handleLogout}>
          logout
        </button>
      </div>
      <Toggleable buttonLabel="create new blog" ref={newBlogRef}>
        <NewBlog createBlog={handleCreateBlog}/>
      </Toggleable>
      <div data-testid="blog">
        {blogs.map(blog =>
          <Blog key={blog.id} blog={blog} handleLiking={handleLiking} handleDeletion={handleDeletion} loggedInUser={user}/>
        )}
      </div>
    </div>
  )

  if (user === null) {
    return (
      <LoginScreen notificationMessage={notificationMessage} notificationColor={notificationColor} handleLogin={handleLogin}/>
    )
  } else {
    return (
      <Router>
        <div>
          <Link style={padding} to="/">home</Link>
          <Link style={padding} to="/login">login</Link>
        </div>
        <Routes>
          <Route path="/" element=
            {
              <Blogs
                blogs={blogs}
                user={user}
                notificationMessage={notificationMessage}
                notificationColor={notificationColor}
                handleLogout={handleLogout}
                newBlogRef={newBlogRef}
                handleCreateBlog={handleCreateBlog}
                handleLiking={handleLiking}
                handleDeletion={handleDeletion}
              />
            }/>
          <Route path="/login" element={
            <LoginScreen notificationMessage={notificationMessage} notificationColor={notificationColor} handleLogin={handleLogin}/>
          }/>
        </Routes>
      </Router>
    )
  }
}

export default App