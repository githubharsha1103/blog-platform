import { useState } from "react";
import Login from "./Login";
import Register from "./Register";
import Posts from "./Posts";
import { ThemeProvider } from "./contexts/ThemeContext";
import "./index-tailwind.css";

function App() {
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("token")
  );
  const [authView, setAuthView] = useState("login");

  return (
    <ThemeProvider>
      <div className="App">
        {loggedIn ? (
          <Posts onLogout={() => setLoggedIn(false)} />
        ) : (
          authView === "login" ? (
            <Login onLogin={() => setLoggedIn(true)} onSwitch={() => setAuthView("register")} />
          ) : (
            <Register onSwitch={() => setAuthView("login")} />
          )
        )}
      </div>
    </ThemeProvider>
  );
}

export default App;
