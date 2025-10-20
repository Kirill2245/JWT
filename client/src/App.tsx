import { useContext, useEffect, useState } from "react"
import LoginForm from "./components/LoginForm"
import { Context } from "./main"
import { observer } from "mobx-react-lite"
import type { IUser } from "./models/IUser";
import UserService from "./service/UserService";
const App: React.FC = observer(() => {
  const { store } = useContext(Context)
  const [users, setUsers] = useState<IUser[]>([])
  useEffect(() => {
    if (localStorage.getItem('token')) {
      store.checkAuth()
    }
    console.log(store, 'store')
  }, [store])
  const  getUsers = async() => {
    try{
      const response = await UserService.fetchUsers();
      setUsers(response.data);
    }
    catch(e){
      console.error(e)
    }
  }
  if (store.isLoading){
    return(
      <h1>Loading...</h1>
    )
  }
  if(!store.isAuth){
    return(
      <>
        <LoginForm/>
        <div>
          <button onClick={getUsers}>
            Get USers
          </button>
          {users.map(user => (<div key = {user.email}>{user.email}</div>))}
        </div>
      </>
    )
  }
  return (
    <div>
      <h1>{store.isAuth ? `Пользователь авторизован - ${store.user.email}` : 'Не авторизован'}</h1>
      <button onClick={() => store.logout()}>logout</button>
      <div>
        <button onClick={getUsers}>
          Get USers
        </button>
        {users.map(user => (<div key = {user.email}>{user.email}</div>))}
      </div>
    </div>
  )
})

export default App