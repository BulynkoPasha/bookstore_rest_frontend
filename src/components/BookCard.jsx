import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardActions, CardMedia, Typography, Button, Chip, Box, Snackbar, Alert, Grow } from '@mui/material';
import LibraryAddIcon from '@mui/icons-material/LibraryAdd';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';
import { getBookTitle, getBookAuthor, getCategoryName } from '../utils/bookUtils';

export default function BookCard({ book }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { formatPrice, language } = useSettings();
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      await addToCart(book.id, 1);
      setSnackbar({ open: true, message: t('home.addedToCart'), severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: t('home.cartError'), severity: 'error' });
    }
  };

  const title  = getBookTitle(book, language);
  const author = getBookAuthor(book, language);

  return (
    <>
      <Card
        sx={{
          height: '100%', display: 'flex', flexDirection: 'column',
          cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s',
          overflow: 'hidden',
          '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 },
        }}
        onClick={() => navigate(`/books/${book.id}`)}
      >
        {book.coverImage ? (
          <CardMedia component="img" height="200" image={book.coverImage} alt={title} />
        ) : (
          <Box sx={{ height: 200, bgcolor: 'primary.main', display: 'flex',
            alignItems: 'center', justifyContent: 'center', p: 2 }}>
            <Typography variant="h6" color="white" align="center"
              sx={{
                fontStyle: 'italic',
                lineHeight: 1.25,
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                wordBreak: 'break-word',
              }}
            >
              {title}
            </Typography>
          </Box>
        )}
        <CardContent sx={{ flexGrow: 1 }}>
          <Box sx={{ display: 'flex', gap: 0.5, mb: 1, flexWrap: 'wrap' }}>
            {book.categories?.map((cat) => (
              <Chip key={cat.id} label={getCategoryName(cat, language)} size="small" color="primary" variant="outlined" />
            ))}
          </Box>
          <Typography
            variant="h6"
            gutterBottom
            sx={{
              fontSize: '1rem',
              lineHeight: 1.3,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {title}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            gutterBottom
            sx={{
              minHeight: 20,
              display: '-webkit-box',
              WebkitLineClamp: 1,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {author}{book.publishedYear ? ` · ${book.publishedYear}` : ''}
          </Typography>
          <Typography variant="h6" color="primary.main" sx={{ fontWeight: 700, mt: 1 }}>
            {formatPrice(book.price)}
          </Typography>
        </CardContent>
        <CardActions sx={{ px: 2, pb: 2 }}>
          <Button variant="contained" fullWidth startIcon={<LibraryAddIcon />} onClick={handleAddToCart}>
            {t('home.addToCart')}
          </Button>
        </CardActions>
      </Card>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={2600}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        TransitionComponent={Grow}
      >
        <Alert
          variant="filled"
          elevation={6}
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}