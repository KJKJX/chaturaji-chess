import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Tab from "./Tab";
import { subscribeToPendingContent } from "../services/contentService";
import {
  getFriendlyErrorMessage,
  rejectPendingContent,
  updatePendingContent,
} from "../services/accountService";

const fieldClassName =
  "mt-[0.3vw] w-full rounded-[0.5vw] border border-white/20 bg-black/20 px-[0.8vw] py-[0.6vw] text-[1vw] text-white placeholder:text-white/30 outline-none";

function ReviewSubmission({ item, onActionComplete }) {
  const [draft, setDraft] = useState(item);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const hasGlobalSlot = /^(quote|game)_[12]$/.test(item.id);

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError("");
    setMessage("");
  }

  async function save(approve) {
    setSaving(true);
    setError("");
    setMessage("");
    const editableFields =
      item.type === "quote"
        ? ["quote", "from", "caption", "description"]
        : ["link", "title", "caption", "description"];
    const updates = Object.fromEntries(
      editableFields.map((field) => [field, String(draft[field] ?? "").trim()]),
    );

    try {
      await updatePendingContent(item.id, updates, approve);
      if (!approve) {
        setMessage("Changes saved. This content is still pending approval.");
      } else {
        onActionComplete(`${item.type} submission approved and published.`);
      }
    } catch (saveError) {
      setError(getFriendlyErrorMessage(saveError, "save this submission"));
    } finally {
      setSaving(false);
    }
  }

  async function reject() {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await rejectPendingContent(item.id);
      onActionComplete(
        `${item.type.charAt(0).toUpperCase()}${item.type.slice(1)} submission rejected. The submitter can replace it with a new submission.`,
      );
    } catch (rejectError) {
      setError(getFriendlyErrorMessage(rejectError, "reject this submission"));
    } finally {
      setSaving(false);
    }
  }

  const textArea = (field, label, rows = 3) => (
    <label className="block text-[1vw] text-white/70">
      {label}
      <textarea
        rows={rows}
        required
        maxLength={field === "description" ? 1000 : 500}
        value={draft[field] || ""}
        onChange={(event) => updateField(field, event.target.value)}
        className={`${fieldClassName} resize-y`}
      />
    </label>
  );
  const textInput = (field, label, type = "text", maxLength = 120) => (
    <label className="block text-[1vw] text-white/70">
      {label}
      <input
        type={type}
        required
        maxLength={maxLength}
        value={draft[field] || ""}
        onChange={(event) => updateField(field, event.target.value)}
        className={fieldClassName}
      />
    </label>
  );

  return (
    <article className="flex w-full flex-col gap-[0.8vw] rounded-[0.7vw] border border-white/15 bg-black/10 p-[1vw]">
      <div className="flex items-center justify-between gap-[1vw]">
        <div>
          <h2 className="text-[1.2vw] font-bold capitalize text-white/85">
            {item.type} submission
          </h2>
          <span className="text-[0.9vw] text-white/55">
            By {item.username} · {new Date(item.date).toLocaleDateString()}
          </span>
        </div>
        <Tab
          className="!min-h-0 !min-w-0 !scale-100 !text-[0.9vw]"
          onClick={() => setCollapsed((current) => !current)}
          ariaExpanded={!collapsed}
        >
          {collapsed ? "expand" : "collapse"}
        </Tab>
      </div>
      {!collapsed && (
        <>
          {item.type === "quote" ? (
            <>
              {textArea("quote", "Quote")}
              {textInput("from", "Attribution", "text", 80)}
            </>
          ) : (
            <>
              {textInput("link", "Game link", "url", 500)}
              {textInput("title", "Title")}
            </>
          )}
          {textInput("caption", "Caption", "text", 80)}
          {textArea("description", "Description", 4)}
          {!hasGlobalSlot && (
            <p className="text-[0.95vw] text-amber-100/80">
              This is an older submission outside the global limit. Reject it
              and ask the submitter to send it again before approving.
            </p>
          )}
          {error && (
            <p role="alert" className="text-[0.95vw] text-red-200">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="text-[0.95vw] text-emerald-200">
              {message}
            </p>
          )}
          <div className="flex flex-row justify-center gap-[3vw]">
            <Tab disabled={saving} onClick={() => save(false)}>
              save edits
            </Tab>
            {hasGlobalSlot && (
              <Tab disabled={saving} onClick={() => save(true)}>
                {saving ? "saving..." : "save & approve"}
              </Tab>
            )}
            <Tab disabled={saving} onClick={reject}>
              {saving ? "saving..." : "reject"}
            </Tab>
          </div>
        </>
      )}
    </article>
  );
}

function AdminReviewQueue({ onSignOut }) {
  const [pendingContent, setPendingContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    return subscribeToPendingContent(
      (content) => {
        setPendingContent(content);
        setError("");
        setLoading(false);
      },
      (subscriptionError) => {
        setError(
          getFriendlyErrorMessage(subscriptionError, "load submissions"),
        );
        setLoading(false);
      },
    );
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex w-full flex-col items-center gap-[1vw] px-[2vw]"
    >
      <div className="flex w-full items-center justify-between">
        <h1 className="text-[2vw] font-bold text-white/85">
          Review submissions
        </h1>
        <Tab onClick={onSignOut}>sign out</Tab>
      </div>
      <p className="text-[1vw] text-white/60">
        Edit, approve, or reject pending quotes and outstanding games.
      </p>
      {message && (
        <p role="status" className="text-center text-[0.95vw] text-emerald-200">
          {message}
        </p>
      )}
      {loading && <p className="text-[1vw] text-white/65">Loading queue...</p>}
      {error && (
        <p role="alert" className="text-center text-[0.95vw] text-red-200">
          Could not load the review queue: {error}
        </p>
      )}
      {!loading && !error && pendingContent.length === 0 && (
        <p className="text-[1vw] text-white/65">
          No content is waiting for review.
        </p>
      )}
      {pendingContent.map((item) => (
        <ReviewSubmission
          key={item.id}
          item={item}
          onActionComplete={setMessage}
        />
      ))}
    </motion.section>
  );
}

export default AdminReviewQueue;
