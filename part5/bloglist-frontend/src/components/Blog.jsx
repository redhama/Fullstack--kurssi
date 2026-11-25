import { useState } from 'react'

const Blog = ({ blog, handleLiking, handleDeletion, loggedInUser }) => {
  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5
  }
  const [visible, setVisible] = useState(false)
  const [likes, setLikes] = useState(blog.likes)

  const hideWhenVisible = { display: visible ? 'none' : '' }
  const showWhenVisible = { display: visible ? '' : 'none' }

  const toggleVisibility = () => {
    setVisible(!visible)
  }

  const handleLikeButton = () => {
    const updatedLikes = likes + 1
    setLikes(updatedLikes)

    const incrementedByOneLikeBlog = {
      ...blog,
      likes: updatedLikes
    }
    handleLiking(incrementedByOneLikeBlog)
  }

  const handleDeleteButton = () => {
    toggleVisibility()
    handleDeletion(blog)
  }

  return(
    <div style={blogStyle}>
      <div style={hideWhenVisible}>
        {blog.title} {blog.author} <button onClick={toggleVisibility}>show</button>
      </div>
      <div style={showWhenVisible}>
        {blog.title} {blog.author} <button onClick={toggleVisibility}>hide</button> <br/>
        <a href={blog.url} target={'_blank'}>{blog.url}</a> <br/>
        likes: {likes} <button onClick={handleLikeButton}>like</button> <br/>
        {blog.user.name} <br/>
        {blog.user.username === loggedInUser.username && (
          <button onClick={handleDeleteButton}>remove</button>
        )}
      </div>
    </div>
  )
}

export default Blog