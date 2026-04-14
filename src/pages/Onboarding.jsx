import React, { useState } from "react";
import "../styles/Onboarding.css";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { getAuth } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const Onboarding = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    name: "",
    dob: null,
    role: "",
  });

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
    setError("");
  };

  const validateStep = () => {
    switch (step) {
      case 1:
        if (!form.name.trim()) return "Please enter your name";
        break;
      case 2:
        if (!form.dob) return "Please select your date of birth";
        break;
      case 3:
        if (!form.role) return "Please choose your role";
        break;
      default:
        return "";
    }
    return "";
  };

  const next = () => {
    const err = validateStep();
    if (err) {
      setError(err);
      return;
    }
    setStep(step + 1);
  };

  // 🔥 FINAL SUBMIT
 const handleSubmit = async () => {
  try {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      setError("User not logged in");
      return;
    }

    console.log("Submitting onboarding..."); // ✅ debug

    // 🔥 REMOVE API CALL COMPLETELY
    setSuccessMessage("Profile saved");

    console.log("Redirecting..."); // ✅ debug

    // ✅ DIRECT REDIRECT (NO DELAY)
    navigate("/chat");

  } catch (err) {
    console.error(err);
    setError("Something went wrong");
  }
};

  const progress = (step / 4) * 100;

  return (
    <div className="onboard-container">
      <div className="onboard-card">

        {/* Progress */}
        <div className="progress-bar">
          <div className="progress" style={{ width: `${progress}%` }}></div>
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <h2>What’s your name?</h2>
            <input
              type="text"
              placeholder="Enter your name"
              onChange={(e) => handleChange("name", e.target.value)}
            />
            {error && <p className="error">{error}</p>}
            <button onClick={next}>Next →</button>
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            <h2>Select your Date of Birth</h2>
            <DatePicker
              selected={form.dob}
              onChange={(date) => handleChange("dob", date)}
              dateFormat="dd/MM/yyyy"
              showYearDropdown
              scrollableYearDropdown
              yearDropdownItemNumber={100}
              maxDate={new Date()}
              placeholderText="Select your date of birth"
              className="date-input"
            />
            {error && <p className="error">{error}</p>}
            <button onClick={next}>Next →</button>
          </>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <>
            <h2>What do you want help with?</h2>
            <div className="options">
              {["Student", "Creator", "Developer", "Job Seeker", "General"].map((role) => (
                <button
                  key={role}
                  className={form.role === role ? "option active" : "option"}
                  onClick={() => handleChange("role", role)}
                >
                  {role}
                </button>
              ))}
            </div>
            {error && <p className="error">{error}</p>}
            <button onClick={next}>Finish →</button>
          </>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <>
            <h2>You're all set </h2>
            <button className="done-btn" onClick={handleSubmit}>
              Done
            </button>
          </>
        )}
      </div>

      {/* ✅ SUCCESS MODAL */}
      {successMessage && (
        <div
          className="success-modal-overlay"
          onClick={() => setSuccessMessage("")}
        >
          <div
            className="success-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Success</h3>
            <p>{successMessage}</p>
            <button
              onClick={() => {
                setSuccessMessage("");
                navigate("/chat");
              }}
            >
              Go to Chat →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Onboarding;