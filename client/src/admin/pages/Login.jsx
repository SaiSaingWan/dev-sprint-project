import { useState } from "react";
import { Button, Card, Icon, field } from "../components/ui";
import "../styles/login.css";

export default function LoginPreview() {
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

  function previewSubmit(event) {
    event.preventDefault();
    setNotice("This is a UI preview only. No credentials were checked or sent.");
  }

  return <main className="admin-theme admin-login">
    <div className="admin-login__shell">
      <a className="admin-login__brand" href="/admin.html?workspace-preview=1" aria-label="DevSprint Admin workspace preview">
        <span className="admin-login__mark"><Icon name="target" size={22} /></span>
        <span><strong>DEVSPRINT</strong><small>TEACHER WORKSPACE</small></span>
      </a>

      <Card className="admin-login__card">
        <div className="admin-login__intro">
          <span className="admin-login__eyebrow">WELCOME BACK</span>
          <h1>Sign in to DevSprint</h1>
          <p>Continue to your teaching workspace and assessments.</p>
        </div>

        <form className="admin-login__form" onSubmit={previewSubmit}>
          <label className="admin-login__label" htmlFor="admin-email">Email address</label>
          <input
            autoComplete="username"
            className={field}
            id="admin-email"
            name="email"
            placeholder="you@university.edu"
            required
            type="email"
          />

          <div className="admin-login__password-label">
            <label className="admin-login__label" htmlFor="admin-password">Password</label>
          </div>
          <div className="admin-login__password">
            <input
              autoComplete="current-password"
              className={field}
              id="admin-password"
              minLength={8}
              name="password"
              placeholder="Enter your password"
              required
              type={showPassword ? "text" : "password"}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="admin-login__toggle"
              onClick={() => setShowPassword(value => !value)}
              type="button"
            >
              <Icon name="eye" size={18} />
            </button>
          </div>

          <Button className="admin-login__submit" tone="gold" type="submit">
            Sign in <Icon name="arrow" size={17} />
          </Button>
          {notice && <p className="admin-login__notice" role="status">{notice}</p>}
        </form>

        <p className="admin-login__help">Need access? Contact your workspace administrator.</p>
      </Card>

      <p className="admin-login__preview-note">
        UI preview only · Authentication is not connected
      </p>
      <a className="admin-login__return" href="/admin.html?workspace-preview=1">Preview Admin workspace</a>
    </div>
  </main>;
}
