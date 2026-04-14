import React, { useState } from "react";
import "../styles/Login.css";
import { Link, useNavigate } from "react-router-dom";

import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";

import { auth } from "../firebase";

const Signup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    agree: false,
  });

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  // 🔹 INPUT CHANGE
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });

    setErrors({ ...errors, [name]: "" });
  };

  // 🔥 GOOGLE SIGNUP
  const handleGoogleSignup = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      const token = await result.user.getIdToken();
      console.log("GOOGLE SIGNUP TOKEN:", token);

      navigate("/onboarding");

    } catch (err) {
      alert(err.message);
    }
  };

  // 🔹 VALIDATION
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
      newErrors.password = "Minimum 6 characters required";
    }

    if (!formData.agree) {
      newErrors.agree = "Please accept the terms to continue";
    }

    return newErrors;
  };

  // 🔹 EMAIL SIGNUP
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      try {
        await createUserWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );

        setSuccessMessage("Account created successfully 🎉");

      } catch (error) {
        if (error.code === "auth/email-already-in-use") {
          setErrors({ email: "Email already registered" });
        } else {
          alert(error.message);
        }
      }
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Create your account</h2>
        <p className="subtitle">
          Welcome! Please fill in the details to get started.
        </p>

        {/* 🔥 GOOGLE BUTTON (THIS WAS MISSING) */}
        <button className="google-btn" onClick={handleGoogleSignup}>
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
        <form onSubmit={handleSubmit}>
          <label>Email address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email address"
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && <p className="error">{errors.email}</p>}

          <label>Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
          />
          {errors.password && <p className="error">{errors.password}</p>}

          <div className="terms">
            <input
              type="checkbox"
              name="agree"
              checked={formData.agree}
              onChange={handleChange}
            />
            <span>
              I agree to the <a href="#">Terms</a> and{" "}
              <a href="#">Privacy Policy</a>
            </span>
          </div>
          {errors.agree && <p className="error">{errors.agree}</p>}

          <button type="submit" className="continue-btn">
            Create account →
          </button>
        </form>

        <p className="signup">
          Already have an account? <Link to="/">Sign in</Link>
        </p>
      </div>

      {/* SUCCESS MODAL */}
      {successMessage && (
        <div
          className="success-modal-overlay"
          onClick={() => setSuccessMessage("")}
        >
          <div
            className="success-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>🎉 Success</h3>
            <p>{successMessage}</p>
            <button
              onClick={() => {
                setSuccessMessage("");
                navigate("/onboarding");
              }}
            >
              Continue →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Signup;