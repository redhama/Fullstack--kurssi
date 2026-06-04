const assert = require('node:assert')
const { test, after, beforeEach, describe } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const helper = require('../utils/list_helper')
const Blog = require('../models/blog')
const bcrypt = require('bcrypt')
const User = require('../models/user')

const api = supertest(app)

describe('Blog API testing', () => {
  let token

  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})

    const passwordHash = await bcrypt.hash('sekret', 10)
    const user = new User({
      username: 'root',
      name: 'the Root',
      password: passwordHash
    })
    const savedUser = await user.save()

    const blogsWithUser = helper.initialBlogs.map(blog => ({
      ...blog,
      user: savedUser._id
    }))
    await Blog.insertMany(blogsWithUser)

    const response = await api
      .post('/api/login')
      .send({ username: 'root', password: 'sekret' })

    token = response.body.token
  })

  describe('HTTP-request testing', () => {
    test('blogs are returned as json', async () => {
      await api
        .get('/api/blogs')
        .expect(200)
        .expect('Content-Type', /application\/json/)
    })

    test('Should return 6 blog posts in json', async() => {
      const response = await api.get('/api/blogs').expect('Content-Type', /application\/json/)

      assert.strictEqual(response.body.length, helper.initialBlogs.length)
    })

    test('All blog objects should have "_id" attribute', async() => {
      const response = await api.get('/api/blogs')

      response.body.forEach((blog) => {
        assert.strictEqual(Object.hasOwn(blog, '_id'), true)
      })
    })

    test('Posting new blog should increase the blog list by one and include the posted blog',  async() => {
      const newBlog = {
        title: 'Tester title',
        author: 'JK R',
        url: 'http://ok.com',
        likes: 15,
      }

      await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)

      const response = await api.get('/api/blogs')
      const titles = response.body.map(r => r.title)

      assert.strictEqual(response.body.length, helper.initialBlogs.length + 1)
      assert(titles.includes('Tester title'))
    })

    test('Should return blog with 0 likes if likes are not inputted', async() => {
      const newBlog = {
        title: 'Tester title',
        author: 'JK R',
        url: 'http://ok.com'
      }

      const response = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)

      assert.strictEqual(true, response.body.likes === 0)
    })

    test('Should return 400 Bad Request if posted without title or url', async() => {
      const newBlog = {
        url: 'http://ok.com',
        likes: 0
      }

      await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(400)

      const blogsAtEnd = await helper.blogsInDb()

      assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
    })

  })

  describe('DELETE blog', () => {
    test('Should return 404 if trying to delete nonexistant id', async () => {
      const validNonexistingId = await helper.nonExistingId()

      await api
        .delete(`/api/blogs/${validNonexistingId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404)
    })

    test('Should return 204 No Content on successful deletion', async () => {
      const blogsAtStart = await helper.blogsInDb()
      const blogToDelete = blogsAtStart[0]._id.toString()

      await api
        .delete(`/api/blogs/${blogToDelete}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(204)

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1)
    })

    test('Blog list should be 5 instead of 6', async () => {
      const blogsAtStart = await helper.blogsInDb()
      const blogToDelete = blogsAtStart[0]._id.toString()

      await api
        .delete(`/api/blogs/${blogToDelete}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(204)

      const blogs = await api.get('/api/blogs')

      assert.strictEqual(5, blogs.body.length)
    })
  })

  describe('PATCH blog.likes', () => {
    test('Should return 404 if trying to patch nonexistant id', async () => {
      const validNonexistingId = await helper.nonExistingId()

      await api
        .patch(`/api/blogs/${validNonexistingId}`)
        .send({ likes: 10 })
        .expect(404)
    })

    test('Should return 200 on succesful patching and likes should be 10', async () => {
      const blogId = '5a422bc61b54a676234d17fc'

      const response = await api
        .patch(`/api/blogs/${blogId}`)
        .send({ likes: 10 })
        .expect(200)

      const dbTest = await api
        .get(`/api/blogs/${blogId}`)

      assert.strictEqual(10, dbTest.body.likes)
      assert.strictEqual(10, response.body.likes)
    })
  })
})

describe('User API testing', () => {
  beforeEach(async () => {
    await User.deleteMany({})

    const passwordHash = await bcrypt.hash('sekret', 10)
    const user = new User({ username: 'root', password: passwordHash, name: 'the Root' })

    await user.save()
  })

  test('Return new User with only username, name, id and blog fields and status 201', async () => {
    const usersAtStart = await helper.usersInDb()

    const user = {
      username: 'raimo',
      password: 'salasana',
      name: 'raimo raimonen'
    }

    const response = await api
      .post('/api/users')
      .send(user).expect(201)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1)

    assert.strictEqual(4, Object.keys(response.body).length)
    assert.strictEqual(false, Object.hasOwn(response.body, 'password'))
  })

  test('password less than 3 characters returns 400', async () => {
    const user = {
      username: 'teuvo',
      password: 'a',
      name: 'teuvo t'
    }

    const response = await api
      .post('/api/users')
      .send(user)
      .expect(400)

    assert.strictEqual('minimum length of password is 3', response.body.error)
  })

  test('username with less than 3 characters returns 400', async () => {
    const usersAtStart = await helper.usersInDb()

    const user = {
      username: 'a',
      password: 'salami',
      name: 'teuvo t'
    }

    const response = await api
      .post('/api/users')
      .send(user)
      .expect(400)

    const usersAtEnd = await helper.usersInDb()
    assert(response.body.error.includes('is shorter than the minimum allowed length (3)'))

    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('posting without username returns 400 with error: "User validation failed: username: Path `username` is required."', async () => {
    const usersAtStart = await helper.usersInDb()

    const user = {
      password: 'salami',
      name: 'taneli'
    }

    const response = await api
      .post('/api/users')
      .send(user)
      .expect(400)

    const usersAtEnd = await helper.usersInDb()
    assert(response.body.error.includes('User validation failed: username: Path `username` is required.'))

    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('posting without password returns 400 with error: "password is required"', async () => {
    const usersAtStart = await helper.usersInDb()

    const user = {
      username: 'tanelin',
      name: 'taneli'
    }

    const response = await api
      .post('/api/users')
      .send(user)
      .expect(400)

    const usersAtEnd = await helper.usersInDb()
    assert(response.body.error.includes('password is required'))

    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('posting without name returns 400 with error: "User validation failed: username: Path `name` is required."', async () => {
    const usersAtStart = await helper.usersInDb()

    const user = {
      username: 'maunonen',
      password: 'salami',
    }

    const response = await api
      .post('/api/users')
      .send(user)
      .expect(400)

    const usersAtEnd = await helper.usersInDb()
    assert(response.body.error.includes('User validation failed: name: Path `name` is required.'))

    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('returns 400 when trying to post already existing username', async () => {
    const usersAtStart = await helper.usersInDb()

    const user = {
      username: 'root',
      password: 'salami',
      name: 'maunonen'
    }

    const response = await api
      .post('/api/users')
      .send(user)
      .expect(400)

    const usersAtEnd = await helper.usersInDb()
    assert(response.body.error.includes('expected `username to be unique`'))

    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })
})


after(async () => {
  await mongoose.connection.close()
})