import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";
import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { requireFirebase } from "./firebase";
import { getFriendlyErrorMessage } from "./errorMessages";

function accountFromAuthUser(authUser, profile = {}) {
  return {
    uid: authUser.uid,
    email: authUser.email,
    username:
      profile.username ||
      authUser.displayName ||
      authUser.email?.split("@")[0] ||
      "Player",
    isAdmin: profile.isAdmin === true,
  };
}

export function subscribeToAccount(onAccount, onError) {
  const { auth, db } = requireFirebase();
  let unsubscribeProfile = () => {};

  const unsubscribeAuth = onAuthStateChanged(
    auth,
    (authUser) => {
      unsubscribeProfile();
      if (!authUser) {
        onAccount(null);
        return;
      }

      unsubscribeProfile = onSnapshot(
        doc(db, "users", authUser.uid),
        (profileSnapshot) => {
          if (auth.currentUser?.uid !== authUser.uid) {
            return;
          }
          onAccount(
            accountFromAuthUser(
              authUser,
              profileSnapshot.exists() ? profileSnapshot.data() : {},
            ),
          );
        },
        onError,
      );
    },
    onError,
  );

  return () => {
    unsubscribeProfile();
    unsubscribeAuth();
  };
}

export async function signIn({ email, password }) {
  const { auth } = requireFirebase();
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function signUp({ email, password, username }) {
  const { auth, db } = requireFirebase();
  const normalizedUsername = username.trim();

  if (!/^[a-zA-Z0-9_]{3,24}$/.test(normalizedUsername)) {
    throw new Error(
      "Username must be 3–24 characters and use only letters, numbers, or underscores.",
    );
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );

  try {
    await updateProfile(credential.user, { displayName: normalizedUsername });
    const usernameKey = normalizedUsername.toLowerCase();
    const usernameReference = doc(db, "usernames", usernameKey);
    const profileReference = doc(db, "users", credential.user.uid);

    await runTransaction(db, async (transaction) => {
      const usernameSnapshot = await transaction.get(usernameReference);
      if (usernameSnapshot.exists()) {
        throw new Error("That username is already taken.");
      }

      transaction.set(usernameReference, {
        uid: credential.user.uid,
        username: normalizedUsername,
        createdAt: serverTimestamp(),
      });
      transaction.set(profileReference, {
        uid: credential.user.uid,
        email: credential.user.email,
        username: normalizedUsername,
        isAdmin: false,
        createdAt: serverTimestamp(),
      });
    });
  } catch (error) {
    try {
      await deleteUser(credential.user);
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        `${error.message} Firebase could not roll back the new authentication account: ${rollbackError.message}`,
        { cause: rollbackError },
      );
    }

    throw error;
  }
}

export async function signOut() {
  const { auth } = requireFirebase();
  await firebaseSignOut(auth);
}

export async function submitContent(content, account) {
  const { db } = requireFirebase();
  const submission = {
    ...content,
    uid: account.uid,
    username: account.username,
    status: "pending",
    createdAt: serverTimestamp(),
  };

  const typeSlots = [1, 2].map((slot) => `${content.type}_${slot}`);
  const slotReferences = typeSlots.map((slotId) =>
    doc(db, "submissionSlots", slotId),
  );

  await runTransaction(db, async (transaction) => {
    const slotSnapshots = await Promise.all(
      slotReferences.map((reference) => transaction.get(reference)),
    );
    const availableSlot = slotSnapshots.findIndex(
      (snapshot) =>
        !snapshot.exists() || snapshot.data().status === "available",
    );

    if (availableSlot === -1) {
      const typeLabel =
        content.type === "quote" ? "quotes" : "outstanding games";
      const limitError = new Error(
        `The site already has 2 active ${typeLabel} across all users. If a submission is still pending, an admin can reject it to free a slot; published submissions keep their slots.`,
      );
      limitError.code = "content/submission-limit-reached";
      throw limitError;
    }

    const slotId = typeSlots[availableSlot];
    const contentReference = doc(db, "content", slotId);
    transaction.set(contentReference, submission);
    transaction.set(slotReferences[availableSlot], {
      contentId: slotId,
      type: content.type,
      uid: account.uid,
      status: "pending",
    });
  });
}

export async function updatePendingContent(contentId, updates, approve = false) {
  const { db } = requireFirebase();
  const isQuotaSlot = /^(quote|game)_[12]$/.test(contentId);
  if (approve && !isQuotaSlot) {
    throw new Error(
      "This older submission does not have a global slot. Reject it and ask the submitter to send it again so it counts toward the site-wide limit.",
    );
  }

  const contentReference = doc(db, "content", contentId);
  const changes = {
    ...updates,
    ...(approve ? { status: "published" } : {}),
  };

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(contentReference);
    if (!snapshot.exists()) {
      throw new Error("This submission no longer exists.");
    }
    if (snapshot.data().status !== "pending") {
      throw new Error("This submission is no longer waiting for review.");
    }

    let slotReference;
    let slotSnapshot;
    if (isQuotaSlot) {
      slotReference = doc(db, "submissionSlots", contentId);
      slotSnapshot = await transaction.get(slotReference);
    }

    transaction.update(contentReference, changes);
    if (approve && slotSnapshot?.exists()) {
      transaction.update(slotReference, { status: "published" });
    }
  });
}

export async function rejectPendingContent(contentId) {
  const { db } = requireFirebase();
  const contentReference = doc(db, "content", contentId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(contentReference);
    if (!snapshot.exists()) {
      throw new Error("This submission no longer exists.");
    }
    if (snapshot.data().status !== "pending") {
      throw new Error("This submission is no longer waiting for review.");
    }

    const isQuotaSlot = /^(quote|game)_[12]$/.test(contentId);
    let slotReference;
    let slotSnapshot;
    if (isQuotaSlot) {
      slotReference = doc(db, "submissionSlots", contentId);
      slotSnapshot = await transaction.get(slotReference);
    }

    transaction.update(contentReference, { status: "rejected" });
    if (slotSnapshot?.exists()) {
      transaction.update(slotReference, { status: "available", uid: null });
    }
  });
}

export async function updateAccountAdminRole(identifier, isAdmin) {
  const { db } = requireFirebase();
  const normalizedIdentifier = identifier.trim();
  if (!normalizedIdentifier) {
    throw new Error("Enter the account username or Firebase UID.");
  }

  const usernameSnapshot = await getDoc(
    doc(db, "usernames", normalizedIdentifier.toLowerCase()),
  );
  const uid = usernameSnapshot.exists()
    ? usernameSnapshot.data().uid
    : normalizedIdentifier;
  const profileReference = doc(db, "users", uid);
  const profileSnapshot = await getDoc(profileReference);

  if (!profileSnapshot.exists()) {
    throw new Error("No account was found with that username or UID.");
  }

  await updateDoc(profileReference, { isAdmin });
  return {
    uid,
    username: profileSnapshot.data().username,
    isAdmin,
  };
}

export { getFriendlyErrorMessage };
