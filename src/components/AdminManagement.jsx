import { useState } from "react";
import { motion } from "motion/react";
import Tab from "./Tab";
import {
  getFriendlyErrorMessage,
  updateAccountAdminRole,
} from "../services/accountService";

const fieldClassName =
  "mt-[0.3vw] w-full rounded-[0.5vw] border border-white/20 bg-black/20 px-[0.8vw] py-[0.6vw] text-[1vw] text-white placeholder:text-white/30 outline-none";

function AdminManagement() {
  const [identifier, setIdentifier] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function setRole(isAdmin) {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const account = await updateAccountAdminRole(identifier, isAdmin);
      const accountName = account.username
        ? `@${account.username} (${account.uid})`
        : account.uid;
      setMessage(
        `${accountName} ${isAdmin ? "is now an admin." : "is no longer an admin."}`,
      );
      setIdentifier("");
    } catch (roleError) {
      setError(getFriendlyErrorMessage(roleError, "change admin access"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex w-full flex-col items-center gap-[1vw] px-[3vw]"
    >
      <h1 className="text-[2vw] font-bold text-white/85">Manage admins</h1>
      <p className="max-w-[44vw] text-center text-[1vw] text-white/60">
        Enter an account username or Firebase UID to grant or remove admin
        access. New accounts start without admin permissions.
      </p>
      <label className="w-full max-w-[36vw] text-[1vw] text-white/70">
        Username or Firebase UID
        <input
          autoComplete="off"
          value={identifier}
          onChange={(event) => {
            setIdentifier(event.target.value);
            setError("");
            setMessage("");
          }}
          className={fieldClassName}
          placeholder="username or UID"
        />
      </label>
      {error && (
        <p role="alert" className="text-center text-[0.95vw] text-red-200">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-center text-[0.95vw] text-emerald-200">
          {message}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-[3vw]">
        <Tab
          disabled={saving || !identifier.trim()}
          onClick={() => setRole(true)}
        >
          {saving ? "saving..." : "make admin"}
        </Tab>
        <Tab
          disabled={saving || !identifier.trim()}
          onClick={() => setRole(false)}
        >
          {saving ? "saving..." : "remove admin"}
        </Tab>
      </div>
    </motion.section>
  );
}

export default AdminManagement;
