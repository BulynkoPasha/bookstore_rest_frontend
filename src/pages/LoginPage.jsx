import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Container, Box, TextField, Button, Typography,
    Alert, Paper, CircularProgress, InputAdornment, IconButton
} from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(form.email, form.password);
            navigate('/');
        } catch {
            setError(t('auth.wrongCredentials'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="xs">
            <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Paper
                    elevation={0}
                    sx={{ p: 4, width: '100%', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
                >
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                        <MenuBookIcon color="primary" sx={{ fontSize: 48, mb: 1 }} />
                        <Typography variant="h5" fontWeight={700} color="primary">
                            {t('auth.loginTitle')}
                        </Typography>
                    </Box>

                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    <Box component="form" onSubmit={handleSubmit}>
                        <TextField
                            fullWidth
                            required
                            label={t('auth.email')}
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            margin="normal"
                            autoFocus
                            autoComplete="email"
                            inputProps={{
                                autoCapitalize: 'none',
                                autoCorrect: 'off',
                                spellCheck: false,
                            }}
                        />

                        <TextField
                            fullWidth
                            required
                            label={t('auth.password')}
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            value={form.password}
                            onChange={handleChange}
                            margin="normal"
                            autoComplete="current-password"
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

                        <Box sx={{ textAlign: 'right', mt: 0.5, mb: 1 }}>
                            <Link
                                to="/forgot-password"
                                style={{ color: '#8B5E3C', fontSize: '0.875rem', textDecoration: 'none' }}
                            >
                                {t('auth.forgotPassword')}
                            </Link>
                        </Box>

                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            size="large"
                            disabled={loading}
                            sx={{ mt: 1, mb: 2 }}
                        >
                            {loading ? <CircularProgress size={24} color="inherit" /> : t('auth.loginButton')}
                        </Button>

                        <Typography variant="body2" align="center" color="text.secondary">
                            {t('auth.noAccount')}{' '}
                            <Link to="/register" style={{ color: '#8B5E3C', fontWeight: 600, textDecoration: 'none' }}>
                                {t('auth.registerButton')}
                            </Link>
                        </Typography>
                    </Box>
                </Paper>
            </Box>
        </Container>
    );
}