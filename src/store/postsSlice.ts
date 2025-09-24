import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Post, PostsState } from '../types';

const initialState: PostsState = {
  posts: [],
  loading: false,
  error: null,
  favoritePosts: new Set(),
  searchHistory: new Set(),
};

export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async () => {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts');
    if (!response.ok) {
      throw new Error('Failed to fetch posts');
    }
    const data: Post[] = await response.json();
    return data;
  }
);

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    toggleFavorite: (state, action: PayloadAction<number>) => {
      const postId = action.payload;
      const newFavorites = new Set(state.favoritePosts);
      if (newFavorites.has(postId)) {
        newFavorites.delete(postId);
      } else {
        newFavorites.add(postId);
      }
      state.favoritePosts = newFavorites;
    },
    addToSearchHistory: (state, action: PayloadAction<string>) => {
      const term = action.payload.trim().toLowerCase();
      if (term) {
        const newHistory = new Set(state.searchHistory);
        newHistory.add(term);
        state.searchHistory = newHistory;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload;
        state.error = null;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch posts';
      });
  },
});

export const { toggleFavorite, addToSearchHistory, clearError } = postsSlice.actions;
export default postsSlice.reducer;