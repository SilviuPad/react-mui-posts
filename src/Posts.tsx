import { useState, useEffect, useMemo, useRef } from 'react';
import { Container, Typography, Card, CardContent, CircularProgress, Box, TextField, InputAdornment, Button, Pagination, IconButton, Chip, Collapse } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useDebounce } from './useDebounce';
import { PostCard } from './components/PostCard';

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

interface SearchTerm {
  value: string;
}

function Posts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<SearchTerm>({ value: '' });
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [favoritePosts, setFavoritePosts] = useState<Set<number>>(new Set());
  const [searchHistory, setSearchHistory] = useState<Set<string>>(new Set());
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newPostTitle, setNewPostTitle] = useState<string>('');
  const [newPostBody, setNewPostBody] = useState<string>('');
  const [nextId, setNextId] = useState<number>(101); // Start after existing posts
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const postsPerPage = 10;

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts');
        const data: Post[] = await response.json();
        setPosts(data);
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // const focusSearchInput = () => {
  //   searchInputRef.current?.focus();
  // };

  const toggleFavorite = (postId: number) => {
    setFavoritePosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
  };

  const addToSearchHistory = (term: string) => {
    if (term.trim()) {
      setSearchHistory(prev => new Set(prev).add(term.trim().toLowerCase()));
    }
  };

  const handleSearchSubmit = () => {
    addToSearchHistory(searchTerm.value);
  };

  const selectHistoryTerm = (term: string) => {
    setSearchTerm({ value: term });
  };

  const handleAddPost = () => {
    if (newPostTitle.trim() && newPostBody.trim()) {
      const newPost: Post = {
        id: nextId,
        userId: 1, // Default user ID
        title: newPostTitle.trim(),
        body: newPostBody.trim()
      };
      setPosts(prev => [newPost, ...prev]); // Add to beginning
      setNextId(prev => prev + 1);
      setNewPostTitle('');
      setNewPostBody('');
      setShowAddForm(false);
      setCurrentPage(1); // Go to first page to see new post
    }
  };

  const handleRemovePost = (postId: number) => {
    setPosts(prev => prev.filter(post => post.id !== postId));
    // Remove from favorites if it was favorited
    setFavoritePosts(prev => {
      const newSet = new Set(prev);
      newSet.delete(postId);
      return newSet;
    });
  };

  const handleCancelAdd = () => {
    setNewPostTitle('');
    setNewPostBody('');
    setShowAddForm(false);
  };

  const filteredPosts = useMemo(() => {
    if (!debouncedSearchTerm.value) return posts;

    return posts.filter(post =>
      post.title.toLowerCase().includes(debouncedSearchTerm.value.toLowerCase()) ||
      post.body.toLowerCase().includes(debouncedSearchTerm.value.toLowerCase())
    );
  }, [posts, debouncedSearchTerm]);

  const paginatedPosts = useMemo(() => {
    const startIndex = (currentPage - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    return filteredPosts.slice(startIndex, endIndex);
  }, [filteredPosts, currentPage, postsPerPage]);

  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [paginatedPosts]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography
          variant="h3"
          component="h1"
          gutterBottom
          align="center"
          id="posts-title"
          sx={{ flex: 1, mb: 0 }}
        >
          Posts
        </Typography>
        <Button
          variant="contained"
          startIcon={showAddForm ? <ExpandLessIcon /> : <AddIcon />}
          onClick={() => setShowAddForm(!showAddForm)}
          aria-label={showAddForm ? "Hide add post form" : "Show add post form"}
        >
          {showAddForm ? 'Cancel' : 'Add Post'}
        </Button>
      </Box>

      <Collapse in={showAddForm}>
        <Card sx={{ mb: 3, p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Add New Post
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              fullWidth
              label="Post Title"
              variant="outlined"
              value={newPostTitle}
              onChange={(e) => setNewPostTitle(e.target.value)}
              placeholder="Enter post title..."
              aria-label="New post title"
            />
            <TextField
              fullWidth
              label="Post Content"
              variant="outlined"
              multiline
              rows={4}
              value={newPostBody}
              onChange={(e) => setNewPostBody(e.target.value)}
              placeholder="Enter post content..."
              aria-label="New post content"
            />
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button
                variant="outlined"
                onClick={handleCancelAdd}
                aria-label="Cancel adding new post"
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleAddPost}
                disabled={!newPostTitle.trim() || !newPostBody.trim()}
                aria-label="Save new post"
              >
                Add Post
              </Button>
            </Box>
          </Box>
        </Card>
      </Collapse>

      <Box sx={{
        mb: 3,
        display: 'flex',
        gap: 2,
        alignItems: 'center',
        flexDirection: { xs: 'column', sm: 'row' }
      }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search posts by title or content..."
          value={searchTerm.value}
          onChange={(e) => setSearchTerm({ value: e.target.value })}
          onKeyPress={(e) => e.key === 'Enter' && handleSearchSubmit()}
          inputRef={searchInputRef}
          aria-label="Search posts by title or content"
          aria-describedby="search-results-info"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon aria-hidden="true" />
                </InputAdornment>
              ),
            },
          }}
        />
        <Button
          variant="outlined"
          onClick={handleSearchSubmit}
          sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          aria-label="Add current search term to search history"
        >
          Add to History
        </Button>
      </Box>

      {searchHistory.size > 0 && (
        <Box sx={{ mb: 3 }} role="region" aria-labelledby="search-history-label">
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 1 }}
            id="search-history-label"
          >
            Search History:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {Array.from(searchHistory).map((term) => (
              <Chip
                key={term}
                label={term}
                onClick={() => selectHistoryTerm(term)}
                variant="outlined"
                size="small"
                aria-label={`Search for ${term}`}
                tabIndex={0}
                onKeyPress={(e) => e.key === 'Enter' && selectHistoryTerm(term)}
              />
            ))}
          </Box>
        </Box>
      )}

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mb: 2 }}
        id="search-results-info"
        role="status"
        aria-live="polite"
      >
        Showing {paginatedPosts.length} of {filteredPosts.length} posts (Page {currentPage} of {totalPages}) • {favoritePosts.size} favorites
      </Typography>

      <Box
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
        role="region"
        aria-labelledby="posts-title"
        aria-describedby="search-results-info"
      >
        {paginatedPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            isFavorite={favoritePosts.has(post.id)}
            onToggleFavorite={toggleFavorite}
            onRemovePost={handleRemovePost}
          />
        ))}
      </Box>

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(_, page) => setCurrentPage(page)}
            color="primary"
            size="large"
            aria-label="Post pages navigation"
            getItemAriaLabel={(type, page, selected) => {
              if (type === 'page') {
                return `${selected ? 'Current page, ' : ''}page ${page}`;
              }
              if (type === 'previous') {
                return 'Go to previous page';
              }
              if (type === 'next') {
                return 'Go to next page';
              }
              return '';
            }}
          />
        </Box>
      )}

      {filteredPosts.length === 0 && debouncedSearchTerm.value && (
        <Box sx={{ textAlign: 'left', py: 2 }} role="status" aria-live="polite">
          <Typography variant="body1" color="text.secondary">
            No posts found matching "{searchTerm.value}"
          </Typography>
        </Box>
      )}
    </Container>
  );
}

export default Posts;