export type BookSearchResult = {
  id: string;
  title: string;
  authors: string;
  publisher?: string;
  thumbnail?: string;
  isbn?: string;
  source: "kakao" | "google";
};
