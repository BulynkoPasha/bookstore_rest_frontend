import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Container, Typography, Button, Box, Chip, Divider,
  Rating, TextField, Paper, CircularProgress, Avatar,
  Snackbar, Alert, IconButton, Tooltip, Grow
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';
import { getBookTitle, getBookAuthor, getCategoryName, getBookDescription } from '../utils/bookUtils';

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { formatPrice, language } = useSettings();

  const [book, setBook]             = useState(null);
  const [reviews, setReviews]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [newReview, setNewReview]   = useState({ rating: 5, comment: '' });
  const [snackbar, setSnackbar]     = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookRes, reviewsRes] = await Promise.all([
          api.get(`/books/${id}`),
          api.get(`/books/${id}/reviews?size=20`),
        ]);
        setBook(bookRes.data);
        setReviews(reviewsRes.data.content);
        if (isAuthenticated) {
          const favRes = await api.get('/profile/favorites');
          setIsFavorite(favRes.data.some(b => b.id === bookRes.data.id));
        }
      } catch { navigate('/'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      await addToCart(book.id, 1);
      setSnackbar({ open: true, message: t('home.addedToCart'), severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: t('home.cartError'), severity: 'error' });
    }
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      if (isFavorite) {
        await api.delete(`/profile/favorites/${book.id}`);
        setIsFavorite(false);
      } else {
        await api.post(`/profile/favorites/${book.id}`);
        setIsFavorite(true);
      }
    } catch {
      setSnackbar({ open: true, message: t('common.error'), severity: 'error' });
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      const res = await api.post(`/books/${id}/reviews`, newReview);
      setReviews([res.data, ...reviews]);
      setNewReview({ rating: 5, comment: '' });
      setSnackbar({ open: true, message: t('book.reviewAdded'), severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.message || t('book.reviewError'), severity: 'error' });
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  if (!book) return null;

  const avgRating   = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
  const title       = getBookTitle(book, language);
  const author      = getBookAuthor(book, language);
  const description = getBookDescription(book, language);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 3 }}>
        {t('book.back')}
      </Button>

      <Box sx={{ display: 'flex', gap: 4, flexDirection: { xs: 'column', md: 'row' }, alignItems: 'flex-start' }}>
        <Box sx={{ width: { xs: '100%', md: 360 }, flexShrink: 0 }}>
          {book.coverImage ? (
            <Box component="img" src={book.coverImage} alt={title}
              sx={{ width: '100%', height: 520, objectFit: 'cover', borderRadius: 2, boxShadow: 3 }} />
          ) : (
            <Box sx={{ width: '100%', height: 520, bgcolor: 'primary.main', borderRadius: 2, p: 3, position: 'relative' }}>
              <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.28 }}>
                <MenuBookOutlinedIcon sx={{ fontSize: 92, color: 'white' }} />
              </Box>
              <Typography
                variant="subtitle1"
                color="white"
                align="center"
                sx={{
                  position: 'absolute',
                  left: 16,
                  right: 16,
                  bottom: 18,
                  fontWeight: 600,
                  lineHeight: 1.25,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {title}
              </Typography>
            </Box>
          )}
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            {book.categories?.map((cat) => (
              <Chip key={cat.id} label={getCategoryName(cat, language)} color="primary" />
            ))}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <Typography variant="h4" gutterBottom sx={{ flexGrow: 1 }}>{title}</Typography>
            <Tooltip title={isFavorite ? t('book.removeFromFavorites') : t('book.addToFavorites')}>
              <IconButton onClick={handleToggleFavorite} color={isFavorite ? 'error' : 'default'} size="large">
                {isFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
              </IconButton>
            </Tooltip>
          </Box>

          <Typography
            variant="h6"
            color="text.secondary"
            gutterBottom
            sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
          >
            {author}{book.publishedYear ? ` · ${book.publishedYear}` : ''}
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {t('book.isbn')}: {book.isbn}
          </Typography>

          {reviews.length > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 2 }}>
              <Rating value={avgRating} precision={0.5} readOnly />
              <Typography variant="body2" color="text.secondary">
                {avgRating.toFixed(1)} ({reviews.length} {t('book.reviews')})
              </Typography>
            </Box>
          )}

          <Typography variant="h4" color="primary.main" fontWeight={700} sx={{ my: 2 }}>
            {formatPrice(book.price)}
          </Typography>

          <Button variant="contained" size="large" startIcon={<ShoppingCartIcon />}
            onClick={handleAddToCart} sx={{ mb: 3 }}>
            {t('book.addToCart')}
          </Button>

          {description && (
            <>
              <Divider sx={{ my: 2 }} />
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{
                  lineHeight: 1.8,
                  display: '-webkit-box',
                  WebkitLineClamp: 12,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {description}
              </Typography>
            </>
          )}
        </Box>
      </Box>

      {/* Отзывы */}
      <Box sx={{ mt: 6 }}>
        <Typography variant="h5" gutterBottom fontWeight={600}>
          {t('book.addReview')} ({reviews.length})
        </Typography>
        <Divider sx={{ mb: 3 }} />

        {isAuthenticated && (
          <Paper sx={{ p: 3, mb: 4, bgcolor: 'background.default' }}>
            <Typography variant="h6" gutterBottom>{t('book.addReview')}</Typography>
            <Box component="form" onSubmit={handleSubmitReview}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" gutterBottom>{t('book.rating')}:</Typography>
                <Rating value={newReview.rating}
                  onChange={(_, val) => setNewReview({ ...newReview, rating: val })} size="large" />
              </Box>
              <TextField fullWidth multiline rows={3} label={t('book.yourReview')}
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                sx={{ mb: 2 }} />
              <Button type="submit" variant="contained">{t('book.publish')}</Button>
            </Box>
          </Paper>
        )}

        {reviews.length === 0 ? (
          <Typography color="text.secondary">{t('book.noReviews')}</Typography>
        ) : reviews.map((review) => (
          <Paper key={review.id} sx={{ p: 3, mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: 14 }}>
                {review.userFirstName?.[0]}
              </Avatar>
              <Box>
                <Typography variant="subtitle2">{review.userFirstName}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(review.createdAt).toLocaleDateString()}
                </Typography>
              </Box>
              <Rating value={review.rating} readOnly size="small" sx={{ ml: 'auto' }} />
            </Box>
            {review.comment && (
              <Typography variant="body2" color="text.secondary">{review.comment}</Typography>
            )}
          </Paper>
        ))}
      </Box>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2600}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        TransitionComponent={Grow}
      >
        <Alert variant="filled" elevation={6} severity={snackbar.severity} sx={{ borderRadius: 2 }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}