import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { firebaseConfigured, requireFirebase } from "./firebase";

export function subscribeToPublishedContent(onContent, onError) {
  if (!firebaseConfigured) {
    return () => {};
  }

  const { db } = requireFirebase();
  const publishedContentQuery = query(
    collection(db, "content"),
    where("status", "==", "published"),
  );

  return onSnapshot(
    publishedContentQuery,
    (snapshot) => {
      const content = snapshot.docs
        .map((contentDocument) => ({
          ...contentDocument.data(),
          id: contentDocument.id,
        }))
        .sort((left, right) => new Date(right.date) - new Date(left.date));
      onContent(
        ["quote", "game"].flatMap((type) =>
          content.filter((item) => item.type === type).slice(0, 2),
        ),
      );
    },
    onError,
  );
}

export function subscribeToPendingContent(onContent, onError) {
  const { db } = requireFirebase();
  const pendingContentQuery = query(
    collection(db, "content"),
    where("status", "==", "pending"),
  );

  return onSnapshot(
    pendingContentQuery,
    (snapshot) => {
      const content = snapshot.docs
        .map((contentDocument) => ({
          ...contentDocument.data(),
          id: contentDocument.id,
        }))
        .sort((left, right) => new Date(left.date) - new Date(right.date));
      onContent(content);
    },
    onError,
  );
}
