import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Container, Typography, Box, Chip, CircularProgress, Divider, Accordion, AccordionSummary, AccordionDetails, Paper } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import api from '../api/axios';
import { useSettings } from '../context/SettingsContext';

const STATUS_COLOR = { PENDING: 'warning', CONFIRMED: 'info', SHIPPED: 'primary', DELIVERED: 'success', CANCELLED: 'error' };

export default function OrdersPage() {
  const { t } = useTranslation();
  const { formatPrice } = useSettings();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders?size=20').then(res => setOrders(res.data.content)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;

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
          <LibraryBooksIcon color="primary" />
          <Typography variant="h4" color="primary">{t('orders.title')}</Typography>
        </Box>
      </Paper>
      {orders.length === 0 ? (
        <Typography color="text.secondary" sx={{ mt: 4, textAlign: 'center' }}>{t('orders.empty')}</Typography>
      ) : orders.map((order) => (
        <Accordion key={order.id} sx={{ mb: 2, borderRadius: 2, '&:before': { display: 'none' } }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', flexWrap: 'wrap' }}>
              <Typography fontWeight={600}>{t('orders.order')} #{order.id}</Typography>
              <Chip label={t(`orders.status.${order.status}`)} color={STATUS_COLOR[order.status] || 'default'} size="small" />
              <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto' }}>
                {new Date(order.orderDate).toLocaleDateString(t('common.locale') === 'ru' ? 'ru-RU' : 'en-US')}
              </Typography>
              <Typography variant="h6" color="primary.main" fontWeight={700}>{formatPrice(order.total)}</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('orders.shippingTo')}: {order.shippingAddress}
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {order.orderItems?.map((item) => (
              <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
                <Box>
                  <Typography variant="body1">{item.bookTitle}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.quantity} {t('orders.pcs')} × {formatPrice(item.price)}
                  </Typography>
                </Box>
                <Typography fontWeight={600}>{formatPrice(item.price * item.quantity)}</Typography>
              </Box>
            ))}
            <Divider sx={{ mt: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
              <Typography variant="h6" color="primary.main">{t('orders.total')}: {formatPrice(order.total)}</Typography>
            </Box>
          </AccordionDetails>
        </Accordion>
      ))}
    </Container>
  );
}