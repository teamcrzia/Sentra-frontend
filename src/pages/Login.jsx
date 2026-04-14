import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Login.css";

import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "../firebase";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");

  // 🔹 Handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setErrors({ ...errors, [e.target.name]: "" });
    setErrorMessage("");
  };

  // 🔹 Validation
  const validate = () => {
    let newErrors = {};

    if (!formData.email) {
      newErrors.email = "Please enter your email";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Please enter your password";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    return newErrors;
  };

  // 🔥 EMAIL LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      try {
        const userCredential = await signInWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );

        const token = await userCredential.user.getIdToken();

        // 🔥 CHECK USER IN MONGODB
        const res = await fetch("http://127.0.0.1:8000/check-user", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (data.exists) {
          navigate("/chat");
        } else {
          setErrorMessage("Not registered. Please create an account");
          await auth.signOut(); // 🔥 important
          setTimeout(() => {
            navigate("/signup");
          }, 2000);
        }

      } catch (error) {
  if (
    error.code === "auth/user-not-found" ||
    error.code === "auth/invalid-credential"
  ) {
    setErrorMessage("Account not found. Please sign up");

  } else if (error.code === "auth/wrong-password") {
    setErrorMessage("Incorrect password");

  } else {
    setErrorMessage("Something went wrong. Try again.");
  }
}
    }
  };

  // 🔥 GOOGLE LOGIN
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      const token = await result.user.getIdToken();

      // 🔥 CHECK USER IN MONGODB
      const res = await fetch("http://127.0.0.1:8000/check-user", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.exists) {
  navigate("/chat");
} else {
  setErrorMessage("Not registered. Please create an account");

  // 🔥 SIGN OUT immediately (VERY IMPORTANT)
  await auth.signOut();

  // 🔥 redirect after delay
  setTimeout(() => {
    navigate("/signup");
  }, 2000);
}

    } catch (err) {
      setErrorMessage("Login failed. Try again.");
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Sign in</h2>
        <p className="subtitle">
          Welcome back! Please sign in to continue
        </p>

        {/* Google Button */}
        <button className="google-btn" onClick={handleGoogleLogin}>
          <img
            src="https://developers.google.com/identity/images/g-logo.png"
            alt="google"
          />
          Continue with Google
        </button>

        <div className="divider">
          <span></span>
          <p>or</p>
          <span></span>
        </div>

        {/* FORM */}
        <form onSubmit={handleLogin}>
          <input
            type="email"
            name="email"
            placeholder="Enter your email address"
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && <p className="error">{errors.email}</p>}

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
          />
          {errors.password && <p className="error">{errors.password}</p>}

          <button type="submit" className="continue-btn">
            Continue →
          </button>
        </form>

        <p className="signup">
          Don’t have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>

      {/* 🔥 ERROR MODAL */}
      {errorMessage && (
        <div
          className="error-modal-overlay"
          onClick={() => setErrorMessage("")}
        >
          <div
            className="error-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Login Failed</h3>
            <p>{errorMessage}</p>
            <button
  onClick={() => {
    setErrorMessage("");
    navigate("/signup"); // 🔥 redirect here
  }}
>
  OK
</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;