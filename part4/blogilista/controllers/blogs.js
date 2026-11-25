const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const { userExtractor } = require('../utils/middleware')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })
  if (blogs) {
    response.json(blogs)
  } else {
    response.status(404).end()
  }
})

blogsRouter.get('/:id', async (request, response) => {
  const blog =  await Blog.findById(request.params.id).populate('user', { username: 1, name: 1 })
  if (blog) {
    response.json(blog)
  } else {
    response.status(404).end()
  }
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  const body = request.body
  const user = request.user

  const newBlog = new Blog({
    title: body.title,
    author: body.author,
    url: body.url,
    user: user.id,
    likes: body.likes || 0
  })

  const savedBlog = await newBlog.save()
  await savedBlog.populate('user', { username: 1, name: 1 })
  user.blogs = user.blogs.concat(savedBlog.id)
  await user.save()

  response.status(201).json(savedBlog)
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const user = request.user
  const blog = await Blog.findById(request.params.id)

  if (!blog) {
    response.status(404).end()
  }

  if ( blog.user.toString() === user.id.toString()) {
    await Blog.findByIdAndDelete(blog.id)

    user.blogs = user.blogs.filter(b => b.toString() !== request.params.id)
    await user.save()

    response.status(204).end()
  } else {
    return response.status(401).json({ error: 'only the creator can delete this blog' })
  }
})

blogsRouter.patch('/:id', async (request, response) => {
  const blogId = request.params.id
  const { likes } = request.body

  const updatedblog = await Blog.findByIdAndUpdate(blogId, { likes }, { returnDocument: 'after', runValidators: true }).populate('user', { username: 1, name: 1 })

  if(updatedblog) {
    response.json(updatedblog)
  } else {
    response.status(404).end()
  }
})

module.exports = blogsRouter