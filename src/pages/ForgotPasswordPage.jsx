import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Container, Box, TextField, Button, Typography,
  Alert, Paper, CircularProgress
} from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import EmailIcon from '@mui/icons-material/Email';
import api from '../api/axios';

export default function ForgotPasswordPage() {
  const { t, i18n } = useTranslation();
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', {
        email,
        language: i18n.language, // передаём язык чтобы письмо пришло на нужном языке
      });
      setSent(true); // показываем сообщение об успехе
    } catch {
      setError(t('auth.forgotError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 10, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper elevation={3} sx={{ p: 4, width: '100%', borderRadius: 3 }}>

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <MenuBookIcon color="primary" sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h5" fontWeight={700} color="primary">
              {t('auth.forgotTitle')}
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
              {t('auth.forgotSubtitle')}
            </Typography>
          </Box>

          {/* Успешная отправка */}
          {sent ? (
            <Box sx={{ textAlign: 'center' }}>
              <EmailIcon sx={{ fontSize: 56, color: 'primary.main', mb: 2 }} />
              <Alert severity="success" sx={{ mb: 2 }}>
                {t('auth.forgotSent')}
              </Alert>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {t('auth.forgotSentHint')}
              </Typography>
              <Button component={Link} to="/login" variant="outlined" fullWidth>
                {t('auth.backToLogin')}
              </Button>
            </Box>
          ) : (
            <Box component="form" onSubmit={handleSubmit}>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

              <TextField
                fullWidth required
                label={t('auth.email')}
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                margin="normal"
                autoFocus
              />

              <Button
                type="submit" fullWidth variant="contained"
                size="large" disabled={loading} sx={{ mt: 2, mb: 2 }}
              >
                {loading
                  ? <CircularProgress size={24} color="inherit" />
                  : t('auth.forgotSendButton')}
              </Button>

              <Typography variant="body2" align="center" color="text.secondary">
                <Link to="/login" style={{ color: '#2E7D32', fontWeight: 600 }}>
                  {t('auth.backToLogin')}
                </Link>
              </Typography>
            </Box>
          )}
        </Paper>
      </Box>
    </Container>
  );
}