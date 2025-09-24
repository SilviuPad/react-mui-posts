export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export interface SearchTerm {
  value: string;
}

export interface PostsState {
  posts: Post[];
  loading: boolean;
  error: string | null;
  favoritePosts: Set<number>;
  searchHistory: Set<string>;
}