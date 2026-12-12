
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./auth-form.module.css";
import { apiRequest } from "@/lib/api";

type AuthResponse = {
  success: boolean;
  message: string;
  token: string;
  customer: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
};

type AuthFormProps = {
  mode: "login" | "register";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (isRegister && password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";

      const payload = isRegister
        ? { name, email, phone: phone || undefined, password }
        : { email, password };

      const response = await apiRequest<AuthResponse>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (!response.token) {
        throw new Error("Authentication token was not received.");
      }

      window.localStorage.setItem("rupsha_token", response.token);
      window.localStorage.setItem(
        "rupsha_customer",
        JSON.stringify(response.customer)
      );

      router.push("/");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.background} />

      <Link href="/" className={styles.brand}>
        <span className={styles.brandSymbol}>R</span>
        <span>
          <strong>RUPSHA</strong>
          <small>WOVEN WITH HERITAGE</small>
        </span>
      </Link>

      <section className={styles.card}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>
            {isRegister ? "BECOME A PART OF RUPSHA" : "WELCOME BACK"}
          </span>

          <h1>
            {isRegister ? "Create Your Account" : "Welcome Back"}
          </h1>

          <p>
            {isRegister
              ? "Begin your journey into timeless elegance and heritage."
              : "Sign in to continue your journey with RUPSHA."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {isRegister && (
            <label className={styles.field}>
              <span>Full Name</span>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={80}
                autoComplete="name"
                required
              />
            </label>
          )}

          <label className={styles.field}>
            <span>Email Address</span>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>

          {isRegister && (
            <label className={styles.field}>
              <span>Phone Number <small>(Optional)</small></span>
              <input
                type="tel"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                maxLength={20}
                autoComplete="tel"
              />
            </label>
          )}

          <label className={styles.field}>
            <span>Password</span>
            <input
              type="password"
              placeholder={isRegister ? "Minimum 8 characters" : "Enter your password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={isRegister ? 8 : undefined}
              maxLength={72}
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
            />
          </label>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className={styles.submit}
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Sign In"}
          </button>
        </form>

        <div className={styles.switch}>
          {isRegister ? (
            <>
              Already have an account?{" "}
              <Link href="/login">Sign In</Link>
            </>
          ) : (
            <>
              New to RUPSHA?{" "}
              <Link href="/register">Create an Account</Link>
            </>
          )}
        </div>

        <Link href="/" className={styles.back}>
          Return to the Collection
        </Link>
      </section>

      <p className={styles.footer}>
        RUPSHA · WOVEN WITH HERITAGE
      </p>
    </main>
  );
}
