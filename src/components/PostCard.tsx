import { Card, CardContent, Typography, IconButton, Box } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import DeleteIcon from '@mui/icons-material/Delete';

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

interface PostCardProps {
  post: Post;
  isFavorite: boolean;
  onToggleFavorite: (postId: number) => void;
  onRemovePost: (postId: number) => void;
}

export function PostCard({ post, isFavorite, onToggleFavorite, onRemovePost }: PostCardProps) {
  return (
    <Card elevation={2} role="article">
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
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton
              onClick={() => onToggleFavorite(post.id)}
              color={isFavorite ? "error" : "default"}
              size="small"
              aria-label={
                isFavorite
                  ? `Remove post "${post.title}" from favorites`
                  : `Add post "${post.title}" to favorites`
              }
              aria-describedby={`post-title-${post.id}`}
            >
              {isFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
            </IconButton>
            <IconButton
              onClick={() => onRemovePost(post.id)}
              color="error"
              size="small"
              aria-label={`Delete post "${post.title}"`}
              aria-describedby={`post-title-${post.id}`}
            >
              <DeleteIcon />
            </IconButton>
          </Box>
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
  );
}