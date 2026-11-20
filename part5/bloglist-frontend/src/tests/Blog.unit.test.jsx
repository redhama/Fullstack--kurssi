import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import Blog from '../components/Blog'
import { beforeEach } from 'vitest'

describe('<Blog />', () => {
  const mockHandler = vi.fn()

  const testBlog = ({
    title: 'Test title',
    author: 'Test author',
    url: 'www.TestUrl.com',
    likes: 0
  })

  beforeEach(() => {
    mockHandler.mockClear()
    render(
      <Blog blog={testBlog} handleLiking={mockHandler}></Blog>
    )
  })

  test('Only render Title and Author by default', () => {
    const title = screen.getAllByText(testBlog.title, { exact: false })
    expect(title[0]).toBeVisible()

    const url = screen.queryByText(testBlog.url)
    expect(url).not.toBeVisible()
  })

  test('Shows title, author, url and likes when "Show" is clicked', async () => {
    const blog = screen.getAllByText(testBlog.title, { exact: false })
    expect(blog[1]).not.toBeVisible()

    const user = userEvent.setup()
    const showButton = screen.getByRole('button', { name: /show/i })
    await user.click(showButton)

    expect(blog[1]).toBeVisible()
  })

  test('when Like-button is pressed twice, it runs mock-function twice', async () => {
    const user = userEvent.setup()
    const showButton = screen.getByRole('button', { name: /show/i })
    await user.click(showButton)

    const likeButton = screen.getByRole('button', { name: /like/i })

    await user.click(likeButton)
    await user.click(likeButton)
    expect(mockHandler.mock.calls).toHaveLength(2)
  })
})
