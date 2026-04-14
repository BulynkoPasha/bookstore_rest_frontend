import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Container, Box, Tabs, Tab, Typography, Grid, Paper,
  TextField, Button, CircularProgress, Alert, Avatar,
  Rating, IconButton, Snackbar, Divider, InputAdornment
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import Grow from '@mui/material/Grow';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { getBookTitle } from '../utils/bookUtils';
import BookCard from '../components/BookCard';

function TabPanel({ children, value, index }) {
  return value === index ? <Box sx={{ pt: 3 }}>{children}</Box> : null;
}

export default function ProfilePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { language, formatPrice } = useSettings();

  const [tab, setTab]           = useState(0);
  const [profile, setProfile]   = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [orders, setOrders]     = useState([]);
  const [reviews, setReviews]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [form, setForm] = useState({
    firstName: '', lastName: '', shippingAddress: '', phone: ''
  });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [profileRes, favRes, ordersRes, reviewsRes] = await Promise.all([
        api.get('/profile'),
        api.get('/profile/favorites'),
        api.get('/orders?size=50'),
        api.get('/profile/reviews?size=50'),
      ]);
      setProfile(profileRes.data);
      setFavorites(favRes.data);
      setOrders(ordersRes.data.content);
      setReviews(reviewsRes.data.content);
      setForm({
        firstName:       profileRes.data.firstName       || '',
        lastName:        profileRes.data.lastName        || '',
        shippingAddress: profileRes.data.shippingAddress || '',
        phone:           profileRes.data.phone           || '',
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneChange = (e) => {
    let val = e.target.value;
    if (val && !val.startsWith('+')) val = '+' + val;
    setForm({ ...form, phone: val });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.phone) payload.phone = '';
      const res = await api.put('/profile', payload);
      setProfile(res.data);
      setSnackbar({ open: true, message: t('profile.saveSuccess'), severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: t('profile.saveError'), severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFavorite = async (bookId) => {
    try {
      await api.delete(`/profile/favorites/${bookId}`);
      setFavorites(favorites.filter(b => b.id !== bookId));
    } catch {
      setSnackbar({ open: true, message: t('common.error'), severity: 'error' });
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/books/0/reviews/${reviewId}`);
      setReviews(reviews.filter(r => r.id !== reviewId));
    } catch {
      setSnackbar({ open: true, message: t('common.error'), severity: 'error' });
    }
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 3 },
          mb: 3,
          border: '1px solid',
          borderColor: 'divider',
          background: 'linear-gradient(145deg, #FFF9F2 0%, #F6EBDD 100%)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: 28 }}>
            {profile?.firstName?.[0]?.toUpperCase()}
          </Avatar>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AccountCircleIcon color="primary" />
              <Typography variant="h4" color="primary">
                {profile?.firstName} {profile?.lastName}
              </Typography>
            </Box>
            <Typography variant="body1" color="text.secondary">{user?.email}</Typography>
            {profile?.phone && (
              <Typography variant="body2" color="text.secondary">
                {profile.phone}
              </Typography>
            )}
          </Box>
        </Box>
      </Paper>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile>
          <Tab label={t('profile.favorites')} icon={<FavoriteIcon />} iconPosition="start" />
          <Tab label={t('profile.orders')} />
          <Tab label={t('profile.reviews')} />
          <Tab label={t('profile.settings')} icon={<PersonIcon />} iconPosition="start" />
        </Tabs>
      </Box>

      {/* Вкладка 0 — Избранное */}
      <TabPanel value={tab} index={0}>
        {favorites.length === 0 ? (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            {t('profile.noFavorites')}
          </Typography>
        ) : (
          <Grid container spacing={3}>
            {favorites.map((book) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={book.id}>
                <Box sx={{ position: 'relative' }}>
                  <BookCard book={book} />
                  <IconButton
                    onClick={() => handleRemoveFavorite(book.id)}
                    sx={{ position: 'absolute', top: 8, right: 8,
                      bgcolor: 'white', boxShadow: 2,
                      '&:hover': { bgcolor: 'error.light' } }}>
                    <FavoriteIcon color="error" />
                  </IconButton>
                </Box>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Вкладка 1 — История заказов */}
      <TabPanel value={tab} index={1}>
        {orders.length === 0 ? (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            {t('orders.empty')}
          </Typography>
        ) : orders.map((order) => (
          <Paper key={order.id} sx={{ p: 3, mb: 2, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
              <Typography fontWeight={600}>{t('orders.order')} #{order.id}</Typography>
              <Typography variant="body2" color="text.secondary">
                {new Date(order.orderDate).toLocaleDateString()}
              </Typography>
              <Typography color="primary.main" fontWeight={700}>{formatPrice(order.total)}</Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />
            {order.orderItems?.map((item) => (
              <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                <Typography variant="body2">{item.bookTitle} × {item.quantity}</Typography>
                <Typography variant="body2" fontWeight={600}>{formatPrice(item.price * item.quantity)}</Typography>
              </Box>
            ))}
          </Paper>
        ))}
      </TabPanel>

      {/* Вкладка 2 — Мои отзывы */}
      <TabPanel value={tab} index={2}>
        {reviews.length === 0 ? (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            {t('profile.noReviews')}
          </Typography>
        ) : reviews.map((review) => (
          <Paper key={review.id} sx={{ p: 3, mb: 2, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Box sx={{ flexGrow: 1 }}>
                <Typography fontWeight={600} gutterBottom>
                  {language === 'ru' && review.bookTitleRu ? review.bookTitleRu : review.bookTitle}
                </Typography>
                <Rating value={review.rating} readOnly size="small" />
                {review.comment && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {review.comment}
                  </Typography>
                )}
                <Typography variant="caption" color="text.secondary">
                  {new Date(review.createdAt).toLocaleDateString()}
                </Typography>
              </Box>
              <IconButton color="error" onClick={() => handleDeleteReview(review.id)}>
                <DeleteIcon />
              </IconButton>
            </Box>
          </Paper>
        ))}
      </TabPanel>

      {/* Вкладка 3 — Настройки профиля */}
      <TabPanel value={tab} index={3}>
        <Paper sx={{ p: 4, maxWidth: 500, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" gutterBottom>{t('profile.settings')}</Typography>
          <Box component="form" onSubmit={handleSaveProfile}>
            <TextField
              fullWidth required label={t('auth.firstName')} value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              margin="normal"
            />
            <TextField
              fullWidth label={t('auth.lastName')} value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              margin="normal"
            />
            <TextField
              fullWidth label={t('auth.shippingAddress')} value={form.shippingAddress}
              onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
              margin="normal" multiline rows={2}
            />
            <TextField
              fullWidth
              label={t('auth.phone')}
              value={form.phone}
              onChange={handlePhoneChange}
              margin="normal"
              placeholder="+375291234567"
              helperText={t('auth.phoneHint')}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIcon color="action" fontSize="small" />
                  </InputAdornment>
                )
              }}
            />
            <Button type="submit" variant="contained" size="large"
              disabled={saving} sx={{ mt: 3 }}>
              {saving ? <CircularProgress size={24} color="inherit" /> : t('profile.save')}
            </Button>
          </Box>
        </Paper>
      </TabPanel>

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