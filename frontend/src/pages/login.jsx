import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const handleLogin = () => {
    // We'll add real authentication later.
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-600 to-indigo-700 flex items-center justify-center">

      <div className="bg-white p-8 rounded-2xl shadow-2xl w-96">

        <h1 className="text-3xl font-bold text-center text-blue-700">
          AI Career Copilot
        </h1>

        <p className="text-center text-gray-500 mt-2 mb-8">
          Welcome Back 👋
        </p>

        <div className="mb-4">
          <label className="font-medium">Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            className="w-full mt-2 p-3 border rounded-lg"
          />
        </div>

        <div className="mb-6">
          <label className="font-medium">Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            className="w-full mt-2 p-3 border rounded-lg"
          />
        </div>

        <button
          onClick={handleLogin}
          className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700"
        >
          Login
        </button>

      </div>

    </div>
  );
}

export default Login;