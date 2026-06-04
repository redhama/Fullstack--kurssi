const Blog = require('../models/blog')
const User = require('../models/user')
const blogList = require('../tests/bloglistfortesting')

const dummy = () => {
  return 1
}

const totalLikes = (blogs) => {
  return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
  if (blogs === null) {
    return 0
  }

  let mostLikesBlog = blogs[0]
  blogs.forEach((blog) => {
    if (blog.likes > mostLikesBlog.likes) {
      mostLikesBlog = blog
    }
  })

  return mostLikesBlog
}

const initialBlogs = blogList

const nonExistingId = async () => {
  const blog = new Blog({
    title: 'testi',
    author: 'testaus'
  })
  await blog.save()
  await blog.deleteOne()

  return blog._id.toString()
}

const blogsInDb = async () => {
  const blogs = await Blog.find({})
  return blogs.map((blog) => blog.toJSON())
}

const usersInDb = async () => {
  const users = await User.find({})
  return users.map(u => u.toJSON())
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  nonExistingId,
  blogsInDb,
  initialBlogs,
  usersInDb
}