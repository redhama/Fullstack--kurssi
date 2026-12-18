import Notification from './Notification'
import Toggleable from './Toggleable'
import LoginForm from './Login'

const LoginScreen = ({ notificationMessage, notificationColor, handleLogin }) => (
  <div>
    <h2>Log in to application</h2>
    <Notification message={notificationMessage} notificationColor={notificationColor}></Notification>
    <Toggleable buttonLabel="User login">
      <LoginForm handleLogin={handleLogin}/>
    </Toggleable>
  </div>
)

export default LoginScreen