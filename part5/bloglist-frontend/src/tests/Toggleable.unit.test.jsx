import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import Toggleable from '../components/Toggleable.jsx'

describe('<Toggleable />', () => {
  beforeEach(() => {
    render(
      <Toggleable buttonLabel='Show'>
        <div>toggleable content</div>
      </Toggleable>
    )
  })

  test('Testi', () => {
    screen.getByText('toggleable content')
  })

  test('children is visible, after clicking show ', async () => {

    const element = screen.getByText('toggleable content')
    const user = userEvent.setup()
    const button = screen.getByText('Show')
    await user.click(button)

    expect(element).toBeVisible()
  })

})