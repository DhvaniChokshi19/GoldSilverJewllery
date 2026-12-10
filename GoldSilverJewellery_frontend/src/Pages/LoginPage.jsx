import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axiosInstance from "../api/axios";
import { GoogleLogin } from "@react-oauth/google";
import { Sparkles, Phone, Lock, LogIn } from "lucide-react";
import { saveAuthSession } from "../utils/auth";
import { Badge, Button, Card, Input } from "../Components/ui";

const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    mobile: "",
    password: "",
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

    if (!formData.mobile || !formData.password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(formData.mobile)) {
      setError("Please enter a valid 10-digit mobile number");
      setLoading(false);
      return;
    }

    try {
      const response = await axiosInstance.post("/api/login", {
        mobile: formData.mobile,
        password: formData.password,
      });
      if (response.data.success) {
        saveAuthSession(response.data);
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const response = await axiosInstance.post('/api/google', {
        credential: credentialResponse.credential,
      });
      if (response.data.success) {
        saveAuthSession(response.data);
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Google Login failed");
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 bg-ivory-canvas">
      <Card variant="elevated" className="w-full max-w-md p-8">
        
        {/* Header */}
        <div className="text-center mb-6">
          <Badge tone="gold" size="md" icon={<Sparkles className="w-3.5 h-3.5 text-gold-500" />} className="mb-2">
            Customer Portal
          </Badge>
          <h2 className="text-3xl font-heading font-bold text-ink">
            Welcome Back
          </h2>
          <p className="text-xs text-ink-muted mt-1">
            Sign in to access your inquiries, orders, and saved items.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-4 p-3 bg-garnet-50 border border-garnet-200 text-garnet-700 rounded-xl text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="10-Digit Mobile Number"
            type="tel"
            id="mobile"
            name="mobile"
            placeholder="e.g. 9825567478"
            value={formData.mobile}
            onChange={handleChange}
            maxLength="10"
            autoComplete="tel"
            leftIcon={<Phone className="w-4 h-4" />}
            required
          />

          <Input
            label="Password"
            type="password"
            id="password"
            name="password"
            placeholder="Enter password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
            leftIcon={<Lock className="w-4 h-4" />}
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            leftIcon={<LogIn className="w-4 h-4" />}
            className="w-full mt-2"
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <hr className="flex-1 border-hairline" />
          <span className="text-[11px] text-espresso-400 font-medium">or continue with</span>
          <hr className="flex-1 border-hairline" />
        </div>

        {/* Google Sign-in */}
        <div className="flex justify-center mb-5">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError("Google login failed")}
            text="signin_with"
            shape="rectangular"
            theme="outline"
          />
        </div>

        <p className="text-center text-xs text-ink-muted">
          Don't have an account?{" "}
          <Link to="/signup" className="text-ink-gold font-bold hover:underline">
            Register here
          </Link>
        </p>

      </Card>
    </div>
  );
};

export default LoginPage;
