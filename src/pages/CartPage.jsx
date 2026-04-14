import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Container, Typography, Box, Paper, Button, IconButton, Divider, CircularProgress, TextField, Alert,
  FormControl, FormLabel, RadioGroup, FormControlLabel, Radio,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import LocalMallIcon from '@mui/icons-material/LocalMall';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import api from '../api/axios';
import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';
import { getCartLineTitleAuthor } from '../utils/bookUtils';

export const PAYMENT_METHOD = {
  CASH: 'CASH',
  CARD_ON_DELIVERY: 'CARD_ON_DELIVERY',
  CARD_ONLINE: 'CARD_ONLINE',
};

/** Стабильный порядок строк — сервер может вернуть позиции в другом порядке после изменения количества */
function sortCartItems(list) {
  return [...list].sort((a, b) => {
    const ba = a.bookId ?? a.book?.id ?? 0;
    const bb = b.bookId ?? b.book?.id ?? 0;
    if (ba !== bb) return ba - bb;
    return (a.id ?? 0) - (b.id ?? 0);
  });
}

export default function CartPage() {
  const { t } = useTranslation();
  const { formatPrice, language } = useSettings();
  const { refreshCart } = useCart();
  const navigate = useNavigate();
  const [cart, setCart]             = useState(null);
  const [cartBooksById, setCartBooksById] = useState({});
  const cartBooksByIdRef = useRef({});
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [address, setAddress] = useState('');
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHOD.CASH);

  useEffect(() => { fetchCart(); }, []);
  useEffect(() => {
    const fetchDefaultAddress = async () => {
      try {
        const res = await api.get('/profile');
        const profileAddress = res.data?.shippingAddress?.trim();
        if (profileAddress) setAddress((prev) => prev || profileAddress);
      } catch {
        // Если профиль не загрузился, просто оставляем поле пустым.
      }
    };
    fetchDefaultAddress();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      const data = res.data;
      setCart(data);
      const items = data?.cartItems || [];
      const embedded = {};
      const idsToFetch = new Set();
      for (const line of items) {
        const bid = line.bookId ?? line.book?.id;
        if (!bid) continue;
        const emb = line.book && (line.book.title != null || line.book.titleRu != null);
        if (emb) embedded[bid] = line.book;
        else idsToFetch.add(bid);
      }
      const prev = cartBooksByIdRef.current;
      const merged = { ...prev, ...embedded };
      const missing = [...idsToFetch].filter((id) => !merged[id]);
      if (missing.length > 0) {
        const pairs = await Promise.all(
          missing.map(async (bookId) => {
            try {
              const b = await api.get(`/books/${bookId}`);
              return [bookId, b.data];
            } catch {
              return null;
            }
          })
        );
        for (const pair of pairs) {
          if (pair) merged[pair[0]] = pair[1];
        }
      }
      cartBooksByIdRef.current = merged;
      setCartBooksById(merged);
      await refreshCart();
    } catch {
      setError(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (itemId, qty) => {
    if (qty < 1) return;
    try {
      await api.put(`/cart/items/${itemId}?quantity=${qty}`);
      await fetchCart();
    } catch {
      setError(t('cart.quantityError'));
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await api.delete(`/cart/items/${itemId}`);
      await fetchCart();
    } catch {
      setError(t('cart.removeError'));
    }
  };

  const handlePlaceOrder = async () => {
    if (!address.trim()) { setError(t('cart.addressRequired')); return; }
    setOrdering(true);
    try {
      await api.post('/orders', {
        shippingAddress: address,
        paymentMethod,
      });
      setSuccess(t('cart.orderSuccess'));
      setTimeout(() => navigate('/orders'), 2000);
    } catch { setError(t('cart.orderError')); }
    finally { setOrdering(false); }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;

  const items = sortCartItems(cart?.cartItems || []);
  const total = items.reduce((sum, item) => sum + item.bookPrice * item.quantity, 0);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <LocalMallIcon color="primary" />
          <Typography variant="h4" color="primary">{t('cart.title')}</Typography>
        </Box>
      </Paper>
      {error   && <Alert severity="error"   sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {items.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <ShoppingBagIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>{t('cart.empty')}</Typography>
          <Button variant="contained" onClick={() => navigate('/')}>{t('cart.toCatalog')}</Button>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' }, alignItems: 'flex-start' }}>
          <Box sx={{ flexGrow: 1 }}>
            {items.map((item) => {
              const { title, author } = getCartLineTitleAuthor(item, language, cartBooksById);
              return (
              <Paper key={item.id} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 76,
                      borderRadius: 1.5,
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      textAlign: 'center',
                      px: 1,
                      flexShrink: 0,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'inherit',
                        lineHeight: 1.2,
                        textAlign: 'center',
                        display: '-webkit-box',
                        WebkitLineClamp: 4,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        wordBreak: 'break-word',
                      }}
                    >
                      {title}
                    </Typography>
                  </Box>
                  <Box sx={{ flexGrow: 1, minWidth: 180 }}>
                    <Typography
                      variant="subtitle1"
                      fontWeight={700}
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>{author}</Typography>
                    <Typography variant="body1" color="primary.main" fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>
                      {formatPrice(item.bookPrice)}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, border: '1px solid', borderColor: 'divider', borderRadius: 999, px: 0.5 }}>
                    <IconButton size="small" onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}>
                      <RemoveIcon fontSize="small" />
                    </IconButton>
                    <Typography sx={{ minWidth: 22, textAlign: 'center', fontWeight: 700 }}>{item.quantity}</Typography>
                    <IconButton size="small" onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}>
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  <Box sx={{ minWidth: 120, textAlign: 'right' }}>
                    <Typography variant="subtitle1" fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>
                      {formatPrice(item.bookPrice * item.quantity)}
                    </Typography>
                    <IconButton onClick={() => handleRemoveItem(item.id)} color="error" size="small" sx={{ mt: 0.5 }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </Paper>
            );
            })}
          </Box>

          <Box sx={{ width: { xs: '100%', md: 320 }, position: { md: 'sticky' }, top: { md: 92 } }}>
            <Paper sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h6" gutterBottom>{t('cart.checkout')}</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography>{t('cart.total')} ({totalQuantity} {t('cart.items')}):</Typography>
                <Typography variant="h6" color="primary.main" fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>{formatPrice(total)}</Typography>
              </Box>
              <FormControl component="fieldset" sx={{ mb: 2, width: '100%' }}>
                <FormLabel component="legend" sx={{ mb: 1, typography: 'subtitle2', color: 'text.primary' }}>
                  {t('cart.paymentMethod')}
                </FormLabel>
                <RadioGroup
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <FormControlLabel
                    value={PAYMENT_METHOD.CASH}
                    control={<Radio size="small" />}
                    label={t('cart.paymentCash')}
                  />
                  <FormControlLabel
                    value={PAYMENT_METHOD.CARD_ON_DELIVERY}
                    control={<Radio size="small" />}
                    label={t('cart.paymentCardDelivery')}
                  />
                  <FormControlLabel
                    value={PAYMENT_METHOD.CARD_ONLINE}
                    control={<Radio size="small" />}
                    label={t('cart.paymentCardOnline')}
                  />
                </RadioGroup>
              </FormControl>
              <TextField fullWidth label={t('cart.shippingAddress')} multiline rows={2}
                value={address} onChange={(e) => setAddress(e.target.value)} sx={{ mb: 2 }} required />
              <Button fullWidth variant="contained" size="large" onClick={handlePlaceOrder} disabled={ordering}>
                {ordering ? <CircularProgress size={24} color="inherit" /> : t('cart.placeOrder')}
              </Button>
            </Paper>
          </Box>
        </Box>
      )}
    </Container>
  );
}