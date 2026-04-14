import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Container, Box, TextField, Button, Typography,
  Alert, Paper, CircularProgress
} from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import api from '../api/axios';

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Токен берём из URL: /reset-password?token=abc123...
  const token = searchParams.get('token');

  const [tokenValid, setTokenValid]   = useState(null); // null = проверяем
  const [form, setForm]               = useState({ newPassword: '', repeatPassword: '' });
  const [loading, setLoading]         = useState(false);
  const [success, setSuccess]         = useState(false);
  const [error, setError]             = useState('');

  // При загрузке страницы проверяем токен через API
  useEffect(() => {
    if (!token) { setTokenValid(false); return; }

    api.get(`/auth/reset-password/validate?token=${token}`)
      .then(res => setTokenValid(res.data.valid))
      .catch(() => setTokenValid(false));
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.repeatPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    if (form.newPassword.length < 8) {
      setError(t('auth.passwordTooShort'));
      return;
    }

    setLoading(true);
    setError('');
    try {
      await api.post('/auth/reset-password', {
        token,
        newPassword:    form.newPassword,
        repeatPassword: form.repeatPassword,
      });
      setSuccess(true);
      // Через 3 секунды редиректим на логин
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || t('auth.resetError'));
    } finally {
      setLoading(false);
    }
  };

  // Ждём проверки токена
  if (tokenValid === null) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 10 }}>
        <Paper elevation={3} sx={{ p: 4, borderRadius: 3 }}>

          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <MenuBookIcon color="primary" sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h5" fontWeight={700} color="primary">
              {t('auth.resetTitle')}
            </Typography>
          </Box>

          {/* Токен недействителен */}
          {!tokenValid && (
            <Box sx={{ textAlign: 'center' }}>
              <ErrorIcon sx={{ fontSize: 56, color: 'error.main', mb: 2 }} />
              <Alert severity="error" sx={{ mb: 2 }}>
                {t('auth.resetTokenInvalid')}
              </Alert>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {t('auth.resetTokenHint')}
              </Typography>
              <Button component={Link} to="/forgot-password" variant="contained" fullWidth>
                {t('auth.requestNewLink')}
              </Button>
            </Box>
          )}

          {/* Успешный сброс */}
          {tokenValid && success && (
            <Box sx={{ textAlign: 'center' }}>
              <CheckCircleIcon sx={{ fontSize: 56, color: 'success.main', mb: 2 }} />
              <Alert severity="success" sx={{ mb: 2 }}>
                {t('auth.resetSuccess')}
              </Alert>
              <Typography variant="body2" color="text.secondary">
                {t('auth.resetRedirect')}
              </Typography>
            </Box>
          )}

          {/* Форма ввода нового пароля */}
          {tokenValid && !success && (
            <Box component="form" onSubmit={handleSubmit}>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

              <TextField
                fullWidth required
                label={t('auth.newPassword')}
                type="password"
                value={form.newPassword}
                onChange={(e) => { setForm({ ...form, newPassword: e.target.value }); setError(''); }}
                margin="normal"
                autoFocus
                helperText={t('auth.passwordTooShort')}
              />
              <TextField
                fullWidth required
                label={t('auth.repeatPassword')}
                type="password"
                value={form.repeatPassword}
                onChange={(e) => { setForm({ ...form, repeatPassword: e.target.value }); setError(''); }}
                margin="normal"
              />

              <Button
                type="submit" fullWidth variant="contained"
                size="large" disabled={loading} sx={{ mt: 3, mb: 2 }}
              >
                {loading
                  ? <CircularProgress size={24} color="inherit" />
                  : t('auth.resetButton')}
              </Button>
            </Box>
          )}

        </Paper>
      </Box>
    </Container>
  );
}