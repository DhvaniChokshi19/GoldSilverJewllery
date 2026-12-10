import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axiosInstance from "../api/axios";
import { GoogleLogin } from "@react-oauth/google";
import { Sparkles, User, Phone, UserPlus } from "lucide-react";
import rightimg from "../assets/bg1.jpg";
import { saveAuthSession } from "../utils/auth";
import { Badge, Button, Card, Input } from "../Components/ui";

const SignupPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (
      !formData.username ||
      !formData.mobile ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Please fill in all details");
      setLoading(false);
      return;
    }
    if (formData.username.length < 3) {
      setError("Username must be at least 3 characters long");
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const response = await axiosInstance.post("/api/register", {
        username: formData.username,
        mobile: formData.mobile,
        password: formData.password,
      });
      if (response.data.success) {
        saveAuthSession(response.data);
        navigate("/");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const response = await axiosInstance.post("/api/google", {
        credential: credentialResponse.credential,
      });
      if (response.data.success) {
        saveAuthSession(response.data);
        navigate("/");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Google sign-up failed. Please try again."
      );
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 bg-ivory-canvas">
      <Card variant="elevated" className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2">
        
        {/* Left Side Imagery */}
        <div className="hidden md:block relative bg-espresso-950">
          <img className="w-full h-full object-cover" src={rightimg} alt="Jewellery Craft" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-8 flex flex-col justify-end text-white">
            <span className="text-xs uppercase tracking-wider text-gold-300 font-bold">
              Heritage Jewellers
            </span>
            <h3 className="text-2xl font-heading font-bold text-white mt-1">
              Chokshi Bapulal Amthabhai & Sons
            </h3>
            <p className="text-xs text-silver-300 mt-1">
              BIS 916 & 999 Hallmarked jewellery with live daily bullion pricing.
            </p>
          </div>
        </div>

        {/* Right Side Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <Badge tone="gold" size="md" icon={<Sparkles className="w-3.5 h-3.5 text-gold-500" />} className="mb-2">
              Create Account
            </Badge>
            <h2 className="text-3xl font-heading font-bold text-ink">
              Join GSJ Jewellers
            </h2>
            <p className="text-xs text-ink-muted mt-1 mb-5">
              Create an account for personalized quotes, wishlist, and rate alerts.
            </p>

            {error && (
              <div role="alert" className="mb-4 p-3 bg-garnet-50 border border-garnet-200 text-garnet-700 rounded-xl text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <Input
                label="Full Name"
                type="text"
                name="username"
                placeholder="e.g. Ramesh Patel"
                value={formData.username}
                onChange={handleChange}
                autoComplete="name"
                leftIcon={<User className="w-4 h-4" />}
                required
              />

              <Input
                label="Mobile Number"
                type="tel"
                name="mobile"
                placeholder="10-digit mobile number"
                value={formData.mobile}
                onChange={handleChange}
                maxLength="10"
                autoComplete="tel"
                leftIcon={<Phone className="w-4 h-4" />}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Password"
                  type="password"
                  name="password"
                  placeholder="Min 6 chars"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <Input
                  label="Confirm Password"
                  type="password"
                  name="confirmPassword"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                leftIcon={<UserPlus className="w-4 h-4" />}
                className="w-full mt-2"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </Button>
            </form>

            <div className="flex items-center gap-3 my-4">
              <hr className="flex-1 border-hairline" />
              <span className="text-[11px] text-espresso-400 font-medium">or register with</span>
              <hr className="flex-1 border-hairline" />
            </div>

            <div className="flex justify-center mb-4">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError("Google sign-up failed")}
                text="signup_with"
                shape="rectangular"
                theme="outline"
              />
            </div>
          </div>

          <p className="text-center text-xs text-ink-muted pt-2">
            Already have an account?{" "}
            <Link to="/login" className="text-ink-gold font-bold hover:underline">
              Sign in here
            </Link>
          </p>
        </div>

      </Card>
    </div>
  );
};

export default SignupPage;
