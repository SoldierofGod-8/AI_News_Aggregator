// services/bookmarks.ts

import { auth, db } from "../../lib/firebase";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  query,
  orderBy,
} from "firebase/firestore";

export type BookmarkArticle = {
  url: string;
  title: string;
  description: string;
  content: string;
  urlToImage: string;
  publishedAt: string;
  author: string;
  sourceName: string;
};

function requireUser() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return user;
}

function bookmarkDocId(url: string) {
  // make URL safe for Firestore doc id
  return encodeURIComponent(url);
}

export async function saveBookmark(article: BookmarkArticle) {
  const user = requireUser();

  const ref = doc(db, "users", user.uid, "bookmarks", bookmarkDocId(article.url));

  await setDoc(
    ref,
    {
      ...article,
      savedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function removeBookmark(url: string) {
  const user = requireUser();
  const ref = doc(db, "users", user.uid, "bookmarks", bookmarkDocId(url));
  await deleteDoc(ref);
}

export function listenToBookmarks(
  callback: (items: (BookmarkArticle & { id: string })[]) => void
) {
  const user = auth.currentUser;
  if (!user) {
    callback([]);
    return () => {};
  }

  const q = query(
    collection(db, "users", user.uid, "bookmarks"),
    orderBy("savedAt", "desc")
  );

  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as BookmarkArticle),
    }));
    callback(items);
  });
}