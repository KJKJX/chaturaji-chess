import { useEffect, useState } from "react";
import Main from "../components/Main";
import AccountAuthForm from "../components/AccountAuthForm";
import AccountOverview from "../components/AccountOverview";
import ContentSubmissionForm from "../components/ContentSubmissionForm";
import AdminReviewQueue from "../components/AdminReviewQueue";
import AdminManagement from "../components/AdminManagement";
import {
  signIn,
  signOut,
  signUp,
  subscribeToAccount,
  submitContent,
} from "../services/accountService";
import { firebaseConfigured } from "../services/firebase";
import { getFriendlyErrorMessage } from "../services/errorMessages";

const authTabs = [
  { title: "log in" },
  { title: "sign up" },
  { title: "submit content", disabled: true },
];
const signedInTabs = [
  { title: "account" },
  { title: "submit content" },
];
const adminTabs = [
  ...signedInTabs,
  { title: "review submissions" },
  { title: "manage admins" },
];

const emptyContent = {
  quote: "",
  caption: "",
  description: "",
  link: "",
  title: "",
};

function AccountPage() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(firebaseConfigured);
  const [selectedTab, setSelectedTab] = useState("log in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [contentType, setContentType] = useState("quote");
  const [content, setContent] = useState(emptyContent);
  const [submittedContent, setSubmittedContent] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!firebaseConfigured) {
      return undefined;
    }

    return subscribeToAccount(
      (account) => {
        setUser(account);
        setAuthLoading(false);
        if (account) {
          setSelectedTab((currentTab) => {
            if (
              currentTab === "log in" ||
              currentTab === "sign up" ||
              ((currentTab === "review submissions" ||
                currentTab === "manage admins") &&
                !account.isAdmin)
            ) {
              return "account";
            }
            return currentTab;
          });
        } else {
          setSubmittedContent([]);
          setSelectedTab((currentTab) =>
            currentTab === "account" ||
            currentTab === "submit content" ||
            currentTab === "review submissions" ||
            currentTab === "manage admins"
              ? "log in"
              : currentTab,
          );
        }
      },
      (authError) => {
        setError(getFriendlyErrorMessage(authError, "load your account"));
        setAuthLoading(false);
      },
    );
  }, []);

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      if (selectedTab === "sign up") {
        await signUp({ email, password, username: username.trim() });
      } else {
        await signIn({ email, password });
      }
    } catch (authError) {
      setError(getFriendlyErrorMessage(authError, "authenticate"));
    } finally {
      setBusy(false);
    }
  }

  async function handleContentSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const submission = {
      type: contentType,
      date: new Date().toISOString(),
      caption: content.caption.trim(),
      description: content.description.trim(),
    };

    if (contentType === "quote") {
      submission.quote = content.quote.trim();
      submission.from = user.username;
    } else {
      submission.link = content.link.trim();
      submission.title = content.title.trim();
    }

    if (user?.preview) {
      setSubmittedContent((currentContent) => [...currentContent, submission]);
      setContent(emptyContent);
      setMessage(
        "Content added to this preview only. It was not published or saved.",
      );
      return;
    }

    setSaving(true);
    try {
      await submitContent(submission, user);
      setContent(emptyContent);
      setMessage("Content submitted for review. It will appear after approval.");
    } catch (submitError) {
      setError(getFriendlyErrorMessage(submitError, "submit this content"));
    } finally {
      setSaving(false);
    }
  }

  function startPreviewSession() {
    setUser({
      email: "preview@example.com",
      username: "PreviewUser",
      preview: true,
    });
    setSelectedTab("submit content");
    setError("");
    setMessage("");
  }

  async function handleSignOut() {
    setError("");
    setMessage("");
    if (user?.preview) {
      setUser(null);
      setSelectedTab("log in");
      setSubmittedContent([]);
      return;
    }

    try {
      await signOut();
    } catch (signOutError) {
      setError(getFriendlyErrorMessage(signOutError, "sign out"));
    }
  }

  function handleContentTypeChange(nextType) {
    setContentType(nextType);
    setError("");
    setMessage("");
  }

  function handleContentChange(update) {
    setContent((currentContent) =>
      typeof update === "function" ? update(currentContent) : update,
    );
    setError("");
    setMessage("");
  }

  function handleTabChange(tab) {
    if (tab === "submit content" && !user) {
      return;
    }
    setSelectedTab(tab);
    setError("");
    setMessage("");
  }

  return (
    <Main
      className={"!w-[60vw] !h-[40vw] !pb-[4vw]"}
      tabs={
        authLoading
          ? []
          : user
            ? user.isAdmin
              ? adminTabs
              : signedInTabs
            : authTabs
      }
      scrollable
      selectedTab={selectedTab}
      onTabClick={handleTabChange}
    >
      {authLoading && (
        <p className="text-[1.1vw] text-white/70">Checking your account...</p>
      )}
      {!authLoading &&
        (selectedTab === "log in" || selectedTab === "sign up") &&
        !user && (
        <AccountAuthForm
          mode={selectedTab}
          email={email}
          password={password}
          username={username}
          busy={busy}
          error={error}
          firebaseConfigured={firebaseConfigured}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onUsernameChange={setUsername}
          onSubmit={handleAuthSubmit}
          onPreview={startPreviewSession}
        />
      )}
      {!authLoading && selectedTab === "account" && user && (
        <AccountOverview user={user} onSignOut={handleSignOut} />
      )}
      {!authLoading && selectedTab === "submit content" && user && (
        <ContentSubmissionForm
          user={user}
          contentType={contentType}
          content={content}
          submittedContent={submittedContent}
          error={error}
          message={message}
          onContentTypeChange={handleContentTypeChange}
          onContentChange={handleContentChange}
          onSubmit={handleContentSubmit}
          onSignOut={handleSignOut}
          saving={saving}
        />
      )}
      {!authLoading && selectedTab === "review submissions" && user?.isAdmin && (
        <AdminReviewQueue onSignOut={handleSignOut} />
      )}
      {!authLoading && selectedTab === "manage admins" && user?.isAdmin && (
        <AdminManagement />
      )}
    </Main>
  );
}

export default AccountPage;
