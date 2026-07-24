import { useState } from "react";
import Login from "./pages/login";
import Dashboard from "./pages/Dashboard";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);

  console.log("loggedIn:", loggedIn);

  return loggedIn ? (
    <Dashboard />
  ) : (
    <Login
      onLogin={() => {
        console.log("Login button clicked");
        setLoggedIn(true);
      }}
    />
  );
}

export default App;