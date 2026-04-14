import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Container, Box, TextField, Button, Typography,
  Alert, Paper, CircularProgress, Grid, InputAdornment, IconButton
} from '@mui/material';
import PhoneIcon from '@mui/icons-material/Phone';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register, login } = useAuth();

  const [form, setForm] = useState({
    email: '', password: '', repeatPassword: '',
    firstName: '', lastName: '', shippingAddress: '', phone: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handlePhoneChange = (e) => {
    let val = e.target.value;
    if (val && !val.startsWith('+')) val = '+' + val;
    setForm({ ...form, phone: val });
    setError('');
  };

  const validatePhone = (phone) => {
    if (!phone) return true;
    return /^\+[1-9]\d{6,14}$/.test(phone);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.repeatPassword) { setError(t('auth.passwordMismatch')); return; }
    if (form.password.length < 8) { setError(t('auth.passwordTooShort')); return; }
    if (!validatePhone(form.phone)) { setError(t('auth.phoneInvalid')); return; }

    setLoading(true);
    try {
      const payload = {
        ...form,
        email: form.email.trim().toLowerCase(),
      };
      if (!payload.phone) delete payload.phone;

      await register(payload);
      await login(payload.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || t('auth.registerError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 6, mb: 4 }}>
        <Paper elevation={0} sx={{ p: 4, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <MenuBookIcon color="primary" sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h5" fontWeight={700} color="primary">
              {t('auth.registerTitle')}
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required label={t('auth.firstName')} name="firstName"
                  value={form.firstName} onChange={handleChange} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label={t('auth.lastName')} name="lastName"
                  value={form.lastName} onChange={handleChange} />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label={t('auth.email')}
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  inputProps={{
                    autoCapitalize: 'none',
                    autoCorrect: 'off',
                    spellCheck: false,
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label={t('auth.password')}
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                          aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label={t('auth.repeatPassword')}
                  name="repeatPassword"
                  type={showRepeatPassword ? 'text' : 'password'}
                  value={form.repeatPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowRepeatPassword((prev) => !prev)}
                          edge="end"
                          aria-label={showRepeatPassword ? 'Скрыть пароль' : 'Показать пароль'}
                        >
                          {showRepeatPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField fullWidth label={t('auth.shippingAddress')} name="shippingAddress"
                  value={form.shippingAddress} onChange={handleChange}
                  placeholder={t('auth.shippingAddressPlaceholder')} />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label={t('auth.phone')}
                  name="phone"
                  value={form.phone}
                  onChange={handlePhoneChange}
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
              </Grid>
            </Grid>

            <Button type="submit" fullWidth variant="contained"
              size="large" disabled={loading} sx={{ mt: 3, mb: 2 }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : t('auth.registerButton')}
            </Button>

            <Typography variant="body2" align="center" color="text.secondary">
              {t('auth.hasAccount')}{' '}
              <Link to="/login" style={{ color: '#8B5E3C', fontWeight: 600, textDecoration: 'none' }}>
                {t('auth.loginButton')}
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}