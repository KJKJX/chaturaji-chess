import { motion } from "motion/react";
import Tab from "./Tab";

function AccountAuthForm({
  mode,
  email,
  password,
  username,
  busy,
  error,
  firebaseConfigured,
  onEmailChange,
  onPasswordChange,
  onUsernameChange,
  onSubmit,
  onPreview,
}) {
  return (
    <motion.section
      key={mode}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex w-full flex-col items-center gap-[1vw] px-[3vw]"
    >
      <h1 className="text-[2vw] font-bold capitalize text-white/85">{mode}</h1>
      <p className="text-center text-[1vw] text-white/60">
        {firebaseConfigured
          ? "Sign in or create an account to submit Chaturaji content."
          : "Firebase is not configured. Add your project settings to .env.local before using authentication."}
      </p>
      <form
        onSubmit={onSubmit}
        className="flex w-[30vw] flex-col items-center gap-[0.8vw]"
      >
        <label className="w-full text-[1vw] text-white/70">
          Email
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
            className="mt-[0.3vw] w-full rounded-[0.5vw] border border-white/20 bg-black/20 px-[0.8vw] py-[0.6vw] text-[1vw] text-white outline-none"
          />
        </label>
        {mode === "sign up" && (
          <label className="w-full text-[1vw] text-white/70">
            Username
            <input
              type="text"
              autoComplete="username"
              pattern="[A-Za-z0-9_]+"
              minLength={3}
              maxLength={24}
              required
              value={username}
              onChange={(event) => onUsernameChange(event.target.value)}
              title="Use 3–24 letters, numbers, or underscores."
              className="mt-[0.3vw] w-full rounded-[0.5vw] border border-white/20 bg-black/20 px-[0.8vw] py-[0.6vw] text-[1vw] text-white outline-none"
            />
          </label>
        )}
        <label className="w-full text-[1vw] text-white/70">
          Password
          <input
            type="password"
            autoComplete={
              mode === "sign up" ? "new-password" : "current-password"
            }
            minLength={mode === "sign up" ? 6 : undefined}
            required
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            className="mt-[0.3vw] w-full rounded-[0.5vw] border border-white/20 bg-black/20 px-[0.8vw] py-[0.6vw] text-[1vw] text-white outline-none"
          />
        </label>
        <Tab className="mt-[0.5vw]" disabled={busy}>
          {busy ? "please wait..." : mode}
        </Tab>
      </form>
      {!firebaseConfigured && (
        <>
          <div className="my-[0.3vw] h-px w-[30vw] bg-white/15" />
          <p className="text-[0.9vw] text-white/55">
            Preview the signed-in content form without Firebase:
          </p>
          <Tab onClick={onPreview}>Preview signed-in view</Tab>
        </>
      )}
      {error && (
        <p role="alert" className="text-center text-[0.95vw] text-red-200">
          {error}
        </p>
      )}
    </motion.section>
  );
}

export default AccountAuthForm;
