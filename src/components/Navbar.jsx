import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AppBar, Toolbar, Typography, Button, IconButton,
  Box, Menu, MenuItem, Avatar, Divider, Tooltip, Badge
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import TuneIcon from '@mui/icons-material/Tune';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import TranslateIcon from '@mui/icons-material/Translate';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { t } = useTranslation();
  const { isAuthenticated, user, logout, isAdmin, isManager } = useAuth();
  const { language, currency, changeLanguage, changeCurrency } = useSettings();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [userMenuEl, setUserMenuEl] = useState(null);
  const [settingsMenuEl, setSettingsMenuEl] = useState(null);

  const handleUserMenuOpen = (e) => setUserMenuEl(e.currentTarget);
  const handleUserMenuClose = () => setUserMenuEl(null);
  const handleSettingsMenuOpen = (e) => setSettingsMenuEl(e.currentTarget);
  const handleSettingsMenuClose = () => setSettingsMenuEl(null);
  const handleLogout = () => {
    handleUserMenuClose();
    logout();
    navigate('/');
  };

  return (
    <AppBar position="sticky" elevation={2}>
      <Toolbar sx={{ gap: 1, minHeight: 72 }}>
        {/* Логотип */}
        <AutoStoriesIcon sx={{ mr: 0.5, color: 'secondary.light' }} />
        <Typography
          variant="h6"
          component={Link} to="/"
          sx={{ flexGrow: 1, textDecoration: 'none', color: 'inherit', fontWeight: 700, letterSpacing: '0.02em' }}
        >
          BookStore
        </Typography>

        <Button color="inherit" component={Link} to="/">
          {t('nav.catalog')}
        </Button>
        <Button color="inherit" component={Link} to="/about">
          {t('nav.about')}
        </Button>

        <Tooltip title={`${t('settings.language')}: ${language.toUpperCase()} · ${t('settings.currency')}: ${currency}`}>
          <IconButton color="inherit" onClick={handleSettingsMenuOpen}>
            <TuneIcon />
          </IconButton>
        </Tooltip>
        <Menu
          anchorEl={settingsMenuEl}
          open={Boolean(settingsMenuEl)}
          onClose={handleSettingsMenuClose}
          PaperProps={{ sx: { minWidth: 240 } }}
        >
          <MenuItem disabled>
            <TranslateIcon fontSize="small" sx={{ mr: 1, opacity: 0.8 }} />
            {t('settings.language')}
          </MenuItem>
          <MenuItem
            selected={language === 'ru'}
            onClick={() => { changeLanguage('ru'); handleSettingsMenuClose(); }}
          >
            Русский (RU)
          </MenuItem>
          <MenuItem
            selected={language === 'en'}
            onClick={() => { changeLanguage('en'); handleSettingsMenuClose(); }}
          >
            English (EN)
          </MenuItem>
          <Divider />
          <MenuItem disabled>
            <PaymentsOutlinedIcon fontSize="small" sx={{ mr: 1, opacity: 0.8 }} />
            {t('settings.currency')}
          </MenuItem>
          {['USD', 'EUR', 'BYN'].map((curr) => (
            <MenuItem
              key={curr}
              selected={currency === curr}
              onClick={() => { changeCurrency(curr); handleSettingsMenuClose(); }}
            >
              {curr}
            </MenuItem>
          ))}
        </Menu>

        {isAuthenticated ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Button
              color="inherit"
              component={Link}
              to="/orders"
              startIcon={<ReceiptLongIcon />}
              sx={{ display: { xs: 'none', md: 'inline-flex' } }}
            >
              {t('nav.orders')}
            </Button>
            <Button
              color="inherit"
              component={Link}
              to="/profile"
              startIcon={<PersonOutlineIcon />}
              sx={{ display: { xs: 'none', md: 'inline-flex' } }}
            >
              {t('nav.profile')}
            </Button>
            {/* Кнопка менеджер-панели */}
            {(isManager && !isAdmin) && (
              <Tooltip title={t('nav.manager')}>
                <IconButton color="inherit" component={Link} to="/manager">
                  <ManageAccountsIcon />
                </IconButton>
              </Tooltip>
            )}
            {/* Кнопка админ-панели */}
            {isAdmin && (
              <Tooltip title={t('nav.admin')}>
                <IconButton color="inherit" component={Link} to="/admin">
                  <AdminPanelSettingsIcon />
                </IconButton>
              </Tooltip>
            )}

            {/* Корзина */}
            <IconButton color="inherit" component={Link} to="/cart">
              <Badge
                badgeContent={cartCount}
                color="secondary"
                overlap="circular"
                sx={{ '& .MuiBadge-badge': { fontWeight: 700 } }}
              >
                <ShoppingCartIcon />
              </Badge>
            </IconButton>

            {/* Меню пользователя */}
            <IconButton color="inherit" onClick={handleUserMenuOpen}>
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main', fontSize: 14 }}>
                {user?.email?.[0]?.toUpperCase()}
              </Avatar>
            </IconButton>

            <Menu anchorEl={userMenuEl} open={Boolean(userMenuEl)} onClose={handleUserMenuClose}>
              <MenuItem disabled sx={{ fontSize: 12, color: 'text.secondary' }}>
                {user?.email}
              </MenuItem>
              <Divider />
              <MenuItem component={Link} to="/profile" onClick={handleUserMenuClose}>
                {t('nav.profile')}
              </MenuItem>
              <MenuItem component={Link} to="/orders" onClick={handleUserMenuClose}>
                {t('nav.orders')}
              </MenuItem>
              {(isManager && !isAdmin) && (
                <MenuItem component={Link} to="/manager" onClick={handleUserMenuClose}>
                  {t('nav.manager')}
                </MenuItem>
              )}
              {isAdmin && (
                <MenuItem component={Link} to="/admin" onClick={handleUserMenuClose}>
                  {t('nav.admin')}
                </MenuItem>
              )}
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                {t('nav.logout')}
              </MenuItem>
            </Menu>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button color="inherit" component={Link} to="/login">{t('nav.login')}</Button>
            <Button variant="contained" color="secondary" component={Link} to="/register">
              {t('nav.register')}
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}