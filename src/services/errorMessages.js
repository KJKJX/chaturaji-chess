export function getFriendlyErrorMessage(error, context = "complete this action") {
  const code = error?.code;

  if (code === "content/submission-limit-reached") {
    return error.message;
  }

  if (code === "permission-denied" || code === "firestore/permission-denied") {
    return "Firebase denied this request. Confirm the latest Firestore rules are published and that your account has permission for this action.";
  }

  if (code === "unavailable" || code === "deadline-exceeded") {
    return "Firebase is temporarily unavailable. Check your internet connection and try again.";
  }

  if (code === "aborted") {
    return "Another update happened at the same time. Refresh the page and try again.";
  }

  if (code === "resource-exhausted") {
    return "Firebase has reached a temporary usage limit. Wait a little while, then try again.";
  }

  if (code === "unauthenticated" || code === "auth/user-token-expired") {
    return "Your session has expired. Sign in again, then retry.";
  }

  if (code === "auth/invalid-email") {
    return "Enter a valid email address.";
  }

  if (code === "auth/email-already-in-use") {
    return "An account already uses this email. Try signing in instead.";
  }

  if (code === "auth/weak-password") {
    return "Choose a stronger password with at least 6 characters.";
  }

  if (
    code === "auth/invalid-credential" ||
    code === "auth/wrong-password" ||
    code === "auth/user-not-found"
  ) {
    return "The email or password is incorrect. Check your details and try again.";
  }

  if (code === "auth/too-many-requests") {
    return "There have been too many attempts. Wait a little while before trying again.";
  }

  if (code === "auth/network-request-failed") {
    return "Could not reach Firebase. Check your internet connection and try again.";
  }

  if (error?.message) {
    return error.message;
  }

  return `Could not ${context}. Please try again.`;
}
