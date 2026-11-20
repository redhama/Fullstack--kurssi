import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'

import NewBlog from '../components/newBlog'

describe('<NewBlog />', () => {
  const createBlog = vi.fn()

  beforeEach(() => {
    createBlog.mockClear()
    render(
      <NewBlog createBlog={ createBlog }/>
    )
  })

  test('returns correct information on create newBlog', async () => {
    screen.debug()
    const user = userEvent.setup()

    const title = screen.getByLabelText('title:')
    await user.type(title, 'testTitle')

    const author = screen.getByLabelText('author:')
    await user.type(author, 'testAuthor')

    const url = screen.getByLabelText('url:')
    await user.type(url, 'www.testUrl.com')

    const submit = screen.getByRole('button')
    await user.click(submit)

    expect(createBlog.mock.calls).toHaveLength(1)
    expect(createBlog.mock.calls[0][0].title).toBe('testTitle')
    expect(createBlog.mock.calls[0][0].author).toBe('testAuthor')
    expect(createBlog.mock.calls[0][0].url).toBe('www.testUrl.com')
  })
})
