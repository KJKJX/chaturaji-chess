import { motion } from "motion/react";
import Tab from "./Tab";

const fieldClassName =
  "mt-[0.3vw] w-full rounded-[0.5vw] border border-white/20 bg-black/20 px-[0.8vw] py-[0.6vw] text-[1vw] text-white placeholder:text-white/30 outline-none";

function ContentSubmissionForm({
  user,
  contentType,
  content,
  submittedContent,
  error,
  message,
  saving,
  onContentTypeChange,
  onContentChange,
  onSubmit,
  onSignOut,
}) {
  const updateField = (field) => (event) =>
    onContentChange((current) => ({ ...current, [field]: event.target.value }));

  return (
    <motion.section
      key="submit-content"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex h-full w-full flex-col items-center gap-[1vw] px-[3vw]"
    >
      <div className="flex w-full items-center justify-between">
        <h1 className="text-[2vw] font-bold text-white/85">Submit content</h1>
        <Tab onClick={onSignOut}>sign out</Tab>
      </div>
      <p className="text-center text-[1vw] text-white/60">
        {user.preview
          ? "Preview mode: submissions stay in memory and are cleared when you end the session."
          : "Submissions are reviewed before publishing. The site accepts up to 2 active quotes and 2 active outstanding games total across everyone. Rejecting a pending submission frees its spot."}
      </p>
      <form
        onSubmit={onSubmit}
        className="flex w-full flex-col items-center gap-[0.8vw]"
      >
        <label className="w-full text-[1vw] text-white/70">
          Content type
          <select
            value={contentType}
            onChange={(event) => onContentTypeChange(event.target.value)}
            className={fieldClassName}
          >
            <option value="quote">Quote</option>
            <option value="game">Outstanding game</option>
          </select>
        </label>
        {contentType === "quote" ? (
          <>
            <label className="w-full text-[1vw] text-white/70">
              Quote
              <textarea
                required
                maxLength={500}
                rows={3}
                value={content.quote}
                onChange={updateField("quote")}
                placeholder="Enter the quote..."
                className={`${fieldClassName} resize-none`}
              />
            </label>
            <label className="w-full text-[1vw] text-white/70">
              Caption
              <input
                type="text"
                required
                maxLength={80}
                value={content.caption}
                onChange={updateField("caption")}
                placeholder="Short heading for the quote"
                className={fieldClassName}
              />
            </label>
            <label className="w-full text-[1vw] text-white/70">
              Description
              <textarea
                required
                maxLength={1000}
                rows={3}
                value={content.description}
                onChange={updateField("description")}
                placeholder="Add context for the quote..."
                className={`${fieldClassName} resize-none`}
              />
            </label>
          </>
        ) : (
          <>
            <label className="w-full text-[1vw] text-white/70">
              Chaturaji game link
              <input
                type="url"
                required
                value={content.link}
                onChange={updateField("link")}
                placeholder="https://www.chess.com/variants/chaturaji/game/..."
                className={fieldClassName}
              />
            </label>
            <label className="w-full text-[1vw] text-white/70">
              Title
              <input
                type="text"
                required
                maxLength={120}
                value={content.title}
                onChange={updateField("title")}
                placeholder="Title for the game"
                className={fieldClassName}
              />
            </label>
            <label className="w-full text-[1vw] text-white/70">
              Caption
              <input
                type="text"
                required
                maxLength={80}
                value={content.caption}
                onChange={updateField("caption")}
                placeholder="Short heading for the game"
                className={fieldClassName}
              />
            </label>
            <label className="w-full text-[1vw] text-white/70">
              Description
              <textarea
                required
                maxLength={1000}
                rows={3}
                value={content.description}
                onChange={updateField("description")}
                placeholder="Describe what makes this game worth viewing..."
                className={`${fieldClassName} resize-none`}
              />
            </label>
          </>
        )}
        <div className="flex w-full justify-end pb-[1vw]">
          <Tab disabled={saving}>
            {saving
              ? "submitting..."
              : user.preview
                ? "save preview content"
                : "submit content"}
          </Tab>
        </div>
      </form>
      {error && (
        <p role="alert" className="text-center text-[0.95vw] text-red-200">
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="text-center text-[1.3vw] my-[1vw] text-emerald-200"
        >
          {message}
        </p>
      )}
      {submittedContent.length > 0 && (
        <div className="w-full border-t border-white/15 pt-[0.8vw]">
          <h2 className="mb-[0.5vw] text-[1vw] text-white/70">
            Preview submissions
          </h2>
          <ul className="space-y-[0.6vw] text-[0.95vw] text-white/65">
            {submittedContent.map((item, index) => (
              <li key={`${item.type}-${item.date}-${index}`}>
                <strong className="capitalize">{item.type}</strong>
                {item.type === "quote"
                  ? `: “${item.quote}”`
                  : `: ${item.title}`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.section>
  );
}

export default ContentSubmissionForm;
