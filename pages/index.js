import React from 'react'
import Head from 'next/head'
import Image from 'next/image'
import AwesomeSlider from "react-awesome-slider";
import "react-awesome-slider/dist/styles.css";
import "react-awesome-slider/dist/captioned.css";
import styles from '../styles/Home.module.css'
import Modal from './Modal';

const buttonStyle = {
  padding: "15px",
  borderRadius: "50%",
  background: "red",
  opacity: 0.7,
  fontSize: "20px"
};

const headerStyle = {
  color:'white',
  position:"absolute",
  zIndex:4,
  top:'30%',
  left:'40%'
}

const contentStyle = {
  color:'white',
  textAlign:"center",
  top:'50%',
  left:'25%',
  position:"absolute",
  zIndex:4
}
  
const bgImg = {
  position: "fixed",
  zIndex: 3,
  left: 0,
  top: 0,
  width: "100%",
  height: "100%"
};

function sendEmail(email){
  const user = localStorage.getItem('user');
  if (!user) {
    alert('Пожалуйста, войдите в систему');
    return;
  }
  const body = `Здравствуйте, я нашел вашего питомца.%0A-----------%0AС уважением, ${user}`;
  window.open(`mailto:${email}?subject=Потерянный зверь&body=${body}`);
}

function Animal(props){
    if(!props.data) return <p>Loading</p>
    const {header,content,img} = props.data;
    return (
        <div>
          <h1 style={headerStyle}>{header}</h1> <br />
          <h2 style={contentStyle}>{content}</h2>
          <img
            style={bgImg}
            alt="Чара (моя собака)"
            src={img}
          />
        </div>
    );
}

export default function Home() {
  const [animals,setAnimals] = React.useState([]);
  const [showLoginModal, setShowLoginModal] = React.useState(false);
  const [showRegisterModal, setShowRegisterModal] = React.useState(false);
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [currentUser, setCurrentUser] = React.useState(null);

  React.useEffect(()=>{
    fetch('/animals.json').then(data=>data.json()).then(data=>setAnimals(data));
    
    // Проверяем, авторизован ли пользователь
    const user = localStorage.getItem('user');
    if (user) {
      setIsLoggedIn(true);
      setCurrentUser(user);
    }
  },[]);

  const handleLogin = (email, password) => {
    // Получаем список пользователей из localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      localStorage.setItem('user', user.name);
      setIsLoggedIn(true);
      setCurrentUser(user.name);
      setShowLoginModal(false);
      alert('Вход выполнен успешно!');
    } else {
      alert('Неверный email или пароль');
    }
  };

  const handleRegister = (name, surname, email, password) => {
    // Получаем список пользователей из localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Проверяем, не занят ли email
    if (users.some(u => u.email === email)) {
      alert('Пользователь с таким email уже существует');
      return;
    }
    
    // Добавляем нового пользователя
    const newUser = { name, surname, email, password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('user', name);
    
    setIsLoggedIn(true);
    setCurrentUser(name);
    setShowRegisterModal(false);
    alert('Регистрация прошла успешно!');
  };
  
  function logout(){
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setCurrentUser(null);
  }
  
  return (
    <div className={styles.container}>
      <Head>
        <title>Petto</title>
        <meta name="description" content="Социальная сеть для питомцев" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      
      <main className={styles.main}>
        <div style={{ position: 'absolute', top: 20, right: 20, zIndex: 10 }}>
          {!isLoggedIn ? (
            <>
              <button 
                onClick={() => setShowLoginModal(true)}
                style={{ marginRight: '10px', padding: '10px 20px' }}
              >
                Войти
              </button>
              <button 
                onClick={() => setShowRegisterModal(true)}
                style={{ padding: '10px 20px' }}
              >
                Регистрация
              </button>
            </>
          ) : (
            <>
              <span style={{ marginRight: '10px', color: 'white' }}>
                Привет, {currentUser}!
              </span>
              <button onClick={logout}>Выйти</button>
            </>
          )}
        </div>
        
        <h1>Petto</h1>
        <AwesomeSlider style={{ "--slider-height-percentage": "100%" }}>
          {
            animals.map((data,i)=><div key={i} style={{ zIndex: 2 }} onClick={()=>sendEmail(data?.email)}>
            <Animal data={data} />
          </div>)
          }
        </AwesomeSlider>
      </main>

      <footer className={styles.footer}>
        Petto, (c) 2022
      </footer>

      {/* Модальное окно входа */}
      {showLoginModal && (
        <Modal onClose={() => setShowLoginModal(false)}>
          <h2>Вход в систему</h2>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            handleLogin(formData.get('email'), formData.get('password'));
          }}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Email:</label>
              <input 
                type="email" 
                name="email" 
                required 
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Пароль:</label>
              <input 
                type="password" 
                name="password" 
                required 
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowLoginModal(false)}>Отмена</button>
              <button type="submit">Войти</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Модальное окно регистрации */}
      {showRegisterModal && (
        <Modal onClose={() => setShowRegisterModal(false)}>
          <h2>Регистрация</h2>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            handleRegister(
              formData.get('name'),
              formData.get('surname'),
              formData.get('email'),
              formData.get('password')
            );
          }}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Имя:</label>
              <input 
                type="text" 
                name="name" 
                required 
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Фамилия:</label>
              <input 
                type="text" 
                name="surname" 
                required 
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Email:</label>
              <input 
                type="email" 
                name="email" 
                required 
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Пароль:</label>
              <input 
                type="password" 
                name="password" 
                required 
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowRegisterModal(false)}>Отмена</button>
              <button type="submit">Зарегистрироваться</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}