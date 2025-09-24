import { useState, useEffect, useMemo, useRef } from 'react';
import { Container, Typography, Card, CardContent, CircularProgress, Box, TextField, InputAdornment, Button, Pagination, IconButton, Chip } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { useDebounce } from './useDebounce';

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
      <Typography
        variant="h3"
        component="h1"
        gutterBottom
        align="center"
        id="posts-title"
      >
        Posts
      </Typography>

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
          <Card key={post.id} elevation={2} role="article">
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Typography
                  variant="h5"
                  component="h2"
                  gutterBottom
                  sx={{ flex: 1, mr: 2 }}
                  id={`post-title-${post.id}`}
                >
                  {post.title}
                </Typography>
                <IconButton
                  onClick={() => toggleFavorite(post.id)}
                  color={favoritePosts.has(post.id) ? "error" : "default"}
                  size="small"
                  aria-label={
                    favoritePosts.has(post.id)
                      ? `Remove post "${post.title}" from favorites`
                      : `Add post "${post.title}" to favorites`
                  }
                  aria-describedby={`post-title-${post.id}`}
                >
                  {favoritePosts.has(post.id) ? <FavoriteIcon /> : <FavoriteBorderIcon />}
                </IconButton>
              </Box>
              <Typography
                variant="body1"
                color="text.secondary"
                aria-describedby={`post-title-${post.id}`}
              >
                {post.body}
              </Typography>
            </CardContent>
          </Card>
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