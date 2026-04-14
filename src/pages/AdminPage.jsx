import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Container, Box, Tabs, Tab, Typography, Paper, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Select, MenuItem, FormControl,
  InputLabel, Chip, CircularProgress, Snackbar, Alert,
  Grid, Checkbox, ListItemText, InputAdornment, Pagination,
  Collapse
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import HistoryIcon from '@mui/icons-material/History';
import PeopleIcon from '@mui/icons-material/People';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import api from '../api/axios';
import { useSettings } from '../context/SettingsContext';
import { getBookTitle, getBookAuthor, getCategoryName } from '../utils/bookUtils';

const STATUS_COLOR = {
  PENDING: 'warning', CONFIRMED: 'info', SHIPPED: 'primary',
  DELIVERED: 'success', CANCELLED: 'error'
};
const ALL_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];


// Цвет для типа действия в аудит логе
/**
 * Форматирует строку деталей аудит лога:
 * - Конвертирует числа после "total:" в нужную валюту
 * - Статусы заказов оставляем как есть (PENDING, CONFIRMED и т.д.) —
 *   они уже переведены отдельно через t(`orders.status.X`)
 */
function formatAuditDetails(details, formatPrice) {
  if (!details) return '—';
  // Ищем паттерн "total: 62.97" и заменяем на отформатированную цену
  return details.replace(/total:\s*([\d.]+)/g, (_, num) => {
    return 'total: ' + formatPrice(parseFloat(num));
  });
}

const ACTION_COLOR = {
  BOOK_CREATED: 'success', BOOK_UPDATED: 'info', BOOK_DELETED: 'error',
  ORDER_STATUS_CHANGED: 'warning', USER_REGISTERED: 'primary',
  REVIEW_DELETED: 'error', CATEGORY_CREATED: 'success',
  CATEGORY_UPDATED: 'info', CATEGORY_DELETED: 'error',
};

function TabPanel({ children, value, index }) {
  return value === index ? <Box sx={{ pt: 3 }}>{children}</Box> : null;
}

// ===== Диалог книги =====
function BookDialog({ open, onClose, book, categories, language, onSaved }) {
  const { t } = useTranslation();
  const empty = {
    title: '', titleRu: '', author: '', authorRu: '',
    isbn: '', price: '', description: '', descriptionRu: '',
    coverImage: '', publishedYear: '', categoryIds: []
  };
  const [form, setForm]     = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');

  useEffect(() => {
    setError('');
    setForm(book ? {
      title:         book.title         || '',
      titleRu:       book.titleRu       || '',
      author:        book.author        || '',
      authorRu:      book.authorRu      || '',
      isbn:          book.isbn          || '',
      price:         book.price         || '',
      description:   book.description   || '',
      descriptionRu: book.descriptionRu || '',
      coverImage:    book.coverImage    || '',
      publishedYear: book.publishedYear || '',
      categoryIds:   book.categories?.map(c => c.id) || [],
    } : empty);
  }, [book, open]);

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSave = async () => {
    if (!form.title || !form.author || !form.isbn || !form.price) {
      setError('Заполните обязательные поля: название, автор, ISBN, цена');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        publishedYear: form.publishedYear ? parseInt(form.publishedYear) : null
      };
      book
        ? await api.put(`/admin/books/${book.id}`, payload)
        : await api.post('/admin/books', payload);
      onSaved();
      onClose();
    } catch (e) {
      setError(e.response?.data?.message || t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{book ? t('admin.editBook') : t('admin.addBook')}</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2, mt: 1 }}>{error}</Alert>}
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth required label={`${t('admin.title_field')} (EN)`} value={form.title} onChange={set('title')} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label={`${t('admin.title_field')} (RU)`} value={form.titleRu} onChange={set('titleRu')} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth required label={`${t('admin.author')} (EN)`} value={form.author} onChange={set('author')} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label={`${t('admin.author')} (RU)`} value={form.authorRu} onChange={set('authorRu')} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth required label={t('admin.isbn')} value={form.isbn} onChange={set('isbn')} inputProps={{ maxLength: 13 }} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth required label={t('admin.price')} type="number" value={form.price} onChange={set('price')} inputProps={{ min: 0, step: 0.01 }} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField fullWidth label="Год издания" type="number" value={form.publishedYear} onChange={set('publishedYear')} inputProps={{ min: 1000, max: 2099 }} placeholder="2024" />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth multiline rows={2} label={`${t('admin.description')} (EN)`} value={form.description} onChange={set('description')} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth multiline rows={2} label={`${t('admin.description')} (RU)`} value={form.descriptionRu} onChange={set('descriptionRu')} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label={t('admin.coverImage')} value={form.coverImage} onChange={set('coverImage')} placeholder="https://example.com/cover.jpg" />
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>{t('admin.categories')}</InputLabel>
              <Select multiple value={form.categoryIds} label={t('admin.categories')}
                onChange={(e) => setForm(p => ({ ...p, categoryIds: e.target.value }))}
                renderValue={(selected) =>
                  categories.filter(c => selected.includes(c.id)).map(c => getCategoryName(c, language)).join(', ')
                }>
                {categories.map((cat) => (
                  <MenuItem key={cat.id} value={cat.id}>
                    <Checkbox checked={form.categoryIds.includes(cat.id)} />
                    <ListItemText primary={getCategoryName(cat, language)} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button variant="contained" onClick={handleSave} disabled={saving}>
          {saving ? <CircularProgress size={20} /> : t('admin.saveBook')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ===== Строка заказа с раскрывающимися книгами =====
function OrderRow({ order, t, formatPrice, onStatusChange }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <TableRow hover>
        <TableCell>#{order.id}</TableCell>
        <TableCell>
          <Typography variant="body2" fontWeight={600}>
            {order.userFirstName} {order.userLastName}
          </Typography>
          <Typography variant="caption" color="text.secondary">{order.userEmail}</Typography>
          {order.userPhone && (
            <Typography variant="caption" color="text.secondary" display="block">
              {order.userPhone}
            </Typography>
          )}
        </TableCell>
        <TableCell>
          {/* Кнопка раскрыть книги */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography variant="body2" fontWeight={600}>
              {formatPrice(order.total)}
            </Typography>
            <IconButton size="small" onClick={() => setExpanded(!expanded)}>
              {expanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
            </IconButton>
          </Box>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {order.shippingAddress}
          </Typography>
        </TableCell>
        <TableCell>
          {/* Дата и время заказа */}
          <Typography variant="body2">
            {new Date(order.orderDate).toLocaleDateString()}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {new Date(order.orderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Typography>
        </TableCell>
        <TableCell>
          <FormControl size="small" fullWidth>
            <Select value={order.status} onChange={(e) => onStatusChange(order.id, e.target.value)}>
              {ALL_STATUSES.map(s => (
                <MenuItem key={s} value={s}>
                  <Chip label={t(`orders.status.${s}`)} color={STATUS_COLOR[s]} size="small" />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </TableCell>
      </TableRow>

      {/* Раскрывающаяся строка с книгами заказа */}
      <TableRow>
        <TableCell colSpan={6} sx={{ py: 0 }}>
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box sx={{ py: 1.5, px: 2, bgcolor: 'grey.50', borderRadius: 1, my: 0.5 }}>
              <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                {t('cart.items')} ({order.orderItems?.length || 0}):
              </Typography>
              {order.orderItems?.map((item) => (
                <Box key={item.id}
                  sx={{ display: 'flex', justifyContent: 'space-between', py: 0.3, alignItems: 'center' }}>
                  <Typography variant="body2">
                    {item.bookTitle}
                    <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                      × {item.quantity}
                    </Typography>
                  </Typography>
                  <Typography variant="body2" fontWeight={600} color="primary.main">
                    {formatPrice(item.price * item.quantity)}
                  </Typography>
                </Box>
              ))}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, borderTop: '1px solid', borderColor: 'divider', pt: 0.5 }}>
                <Typography variant="body2" fontWeight={700}>
                  {t('orders.total')}: {formatPrice(order.total)}
                </Typography>
              </Box>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

// ===== Форма редактирования пользователя =====
function EditUserForm({ user, t, onSave, onClose }) {
  const [form, setForm] = useState({
    firstName:       user.firstName       || '',
    lastName:        user.lastName        || '',
    shippingAddress: user.shippingAddress || '',
    phone:           user.phone           || '',
    isAdmin:         user.roles?.includes('ROLE_ADMIN')   || false,
    isManager:       user.roles?.includes('ROLE_MANAGER') || false,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Строим массив ролей из флагов
      const roles = ['ROLE_USER'];
      if (form.isAdmin)   roles.push('ROLE_ADMIN');
      if (form.isManager) roles.push('ROLE_MANAGER');
      await onSave({ ...form, roles });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {user.email}
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth required label={t('auth.firstName')}
            value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth label={t('auth.lastName')}
            value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
        </Grid>
        <Grid item xs={12}>
          <TextField fullWidth label={t('auth.phone')}
            value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+375291234567" />
        </Grid>
        <Grid item xs={12}>
          <TextField fullWidth multiline rows={2} label={t('auth.shippingAddress')}
            value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })} />
        </Grid>

        {/* Роль Администратор */}
        <Grid item xs={12} sm={6}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2,
            border: '1px solid', borderColor: form.isAdmin ? 'error.main' : 'divider',
            borderRadius: 2, cursor: 'pointer', transition: 'all 0.2s' }}
            onClick={() => setForm({ ...form, isAdmin: !form.isAdmin })}>
            <AdminPanelSettingsIcon color={form.isAdmin ? 'error' : 'disabled'} />
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="body2" fontWeight={600}>Admin</Typography>
              <Typography variant="caption" color="text.secondary">
                {form.isAdmin ? t('admin.isAdmin') : t('admin.makeAdmin')}
              </Typography>
            </Box>
            <Chip label={form.isAdmin ? 'ON' : 'OFF'}
              color={form.isAdmin ? 'error' : 'default'} size="small" />
          </Box>
        </Grid>

        {/* Роль Менеджер */}
        <Grid item xs={12} sm={6}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2,
            border: '1px solid', borderColor: form.isManager ? 'warning.main' : 'divider',
            borderRadius: 2, cursor: 'pointer', transition: 'all 0.2s' }}
            onClick={() => setForm({ ...form, isManager: !form.isManager })}>
            <AdminPanelSettingsIcon color={form.isManager ? 'warning' : 'disabled'} />
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="body2" fontWeight={600}>Manager</Typography>
              <Typography variant="caption" color="text.secondary">
                {form.isManager ? t('admin.isManager') : t('admin.makeManager')}
              </Typography>
            </Box>
            <Chip label={form.isManager ? 'ON' : 'OFF'}
              color={form.isManager ? 'warning' : 'default'} size="small" />
          </Box>
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', gap: 2, mt: 3, justifyContent: 'flex-end' }}>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button type="submit" variant="contained" disabled={saving}>
          {saving ? <CircularProgress size={20} /> : t('common.save')}
        </Button>
      </Box>
    </Box>
  );
}

// ===== Главная страница =====
export default function AdminPage() {
  const { t } = useTranslation();
  const { language, formatPrice } = useSettings();

  const [tab, setTab]               = useState(0);
  const [books, setBooks]           = useState([]);
  const [orders, setOrders]         = useState([]);
  const [auditLogs, setAuditLogs]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [auditLoading, setAuditLoading] = useState(false);
  const [bookDialog, setBookDialog] = useState({ open: false, book: null });
  const [snackbar, setSnackbar]     = useState({ open: false, message: '', severity: 'success' });

  const [bookSearch, setBookSearch]     = useState('');
  const [sortBy, setSortBy]             = useState('title');
  const [orderSearch, setOrderSearch]   = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [bookPage, setBookPage]               = useState(1);
  const [bookTotalPages, setBookTotalPages]   = useState(1);
  const [orderPage, setOrderPage]             = useState(1);
  const [orderTotalPages, setOrderTotalPages] = useState(1);
  const [auditPage, setAuditPage]             = useState(1);
  const [auditTotalPages, setAuditTotalPages] = useState(1);

  const [users, setUsers]           = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersSearch, setUsersSearch]   = useState('');
  const [userPage, setUserPage]         = useState(1);
  const [userTotalPages, setUserTotalPages] = useState(1);
  const [editUserDialog, setEditUserDialog] = useState({ open: false, user: null });
  const USERS_PER_PAGE = 20;

  const BOOKS_PER_PAGE  = 15;
  const ORDERS_PER_PAGE = 20;
  const AUDIT_PER_PAGE  = 30;

  useEffect(() => { fetchAll(); }, []);

  // Загружаем аудит только при первом переходе на вкладку
  useEffect(() => {
    if (tab === 2 && auditLogs.length === 0) fetchAudit(1);
    if (tab === 3 && users.length === 0) fetchUsers(1);
  }, [tab]);

  const fetchBooks = async (page = 1) => {
    try {
      const res = await api.get(`/admin/books?page=${page - 1}&size=${BOOKS_PER_PAGE}&sort=id,desc`);
      setBooks(res.data.content);
      setBookTotalPages(res.data.totalPages);
    } catch (e) { console.error(e); }
  };

  const fetchOrders = async (page = 1) => {
    try {
      const res = await api.get(`/admin/orders?page=${page - 1}&size=${ORDERS_PER_PAGE}&sort=id,desc`);
      setOrders(res.data.content);
      setOrderTotalPages(res.data.totalPages);
    } catch (e) { console.error(e); }
  };

  const fetchUsers = async (page = 1) => {
    setUsersLoading(true);
    try {
      const res = await api.get(`/admin/users?page=${page - 1}&size=${USERS_PER_PAGE}&sort=id,asc`);
      setUsers(res.data.content);
      setUserTotalPages(res.data.totalPages);
    } catch (e) { console.error(e); }
    finally { setUsersLoading(false); }
  };

  const fetchAudit = async (page = 1) => {
    setAuditLoading(true);
    try {
      const res = await api.get(`/admin/audit?page=${page - 1}&size=${AUDIT_PER_PAGE}&sort=performedAt,desc`);
      setAuditLogs(res.data.content);
      setAuditTotalPages(res.data.totalPages);
    } catch (e) { console.error(e); }
    finally { setAuditLoading(false); }
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [catsRes] = await Promise.all([api.get('/categories')]);
      setCategories(catsRes.data);
      await Promise.all([fetchBooks(bookPage), fetchOrders(orderPage)]);
    } finally { setLoading(false); }
  };

  const filteredBooks = useMemo(() => {
    let result = [...books];
    if (bookSearch.trim()) {
      const q = bookSearch.toLowerCase();
      result = result.filter(b =>
        b.title?.toLowerCase().includes(q) ||
        b.titleRu?.toLowerCase().includes(q) ||
        b.author?.toLowerCase().includes(q) ||
        b.authorRu?.toLowerCase().includes(q) ||
        b.isbn?.includes(q)
      );
    }
    result.sort((a, b) => {
      if (sortBy === 'title')  return getBookTitle(a, language).localeCompare(getBookTitle(b, language));
      if (sortBy === 'author') return getBookAuthor(a, language).localeCompare(getBookAuthor(b, language));
      if (sortBy === 'price')  return parseFloat(a.price) - parseFloat(b.price);
      return 0;
    });
    return result;
  }, [books, bookSearch, sortBy, language]);

  const filteredOrders = useMemo(() => {
    let result = [...orders];
    if (statusFilter !== 'ALL') result = result.filter(o => o.status === statusFilter);
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase();
      result = result.filter(o =>
        o.userEmail?.toLowerCase().includes(q) ||
        o.userFirstName?.toLowerCase().includes(q) ||
        o.userLastName?.toLowerCase().includes(q) ||
        String(o.id).includes(q)
      );
    }
    return result;
  }, [orders, statusFilter, orderSearch]);

  const handleDeleteUser = async (id, email) => {
    if (!window.confirm(`${t('admin.deleteUserConfirm')}: ${email}?`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      await fetchUsers(userPage);
      setSnackbar({ open: true, message: t('admin.userDeleted'), severity: 'success' });
    } catch (e) {
      setSnackbar({ open: true, message: e.response?.data?.message || t('common.error'), severity: 'error' });
    }
  };

  const handleDeleteBook = async (id) => {
    if (!window.confirm(t('common.confirm') + '?')) return;
    try {
      await api.delete(`/admin/books/${id}`);
      await fetchBooks(bookPage);
      setSnackbar({ open: true, message: t('admin.bookDeleted'), severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: t('common.error'), severity: 'error' });
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      const res = await api.patch(`/admin/orders/${orderId}/status`, { status });
      setOrders(orders.map(o => o.id === orderId ? res.data : o));
      setSnackbar({ open: true, message: t('admin.statusUpdated'), severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: t('common.error'), severity: 'error' });
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" color="primary" gutterBottom>{t('admin.title')}</Typography>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label={`${t('admin.books')} (${books.length})`} />
          <Tab label={`${t('admin.orders')} (${orders.length})`} />
          <Tab label={t('audit.title')} icon={<HistoryIcon />} iconPosition="start" />
          <Tab label={`${t('admin.users')}`} icon={<PeopleIcon />} iconPosition="start" />
        </Tabs>
      </Box>

      {/* ===== Вкладка 0 — Книги ===== */}
      <TabPanel value={tab} index={0}>
        <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField size="small" placeholder={t('home.searchPlaceholder')}
            value={bookSearch} onChange={(e) => setBookSearch(e.target.value)} sx={{ minWidth: 280 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }} />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t('admin.sortBy')}</InputLabel>
            <Select value={sortBy} label={t('admin.sortBy')} onChange={(e) => setSortBy(e.target.value)}>
              <MenuItem value="title">{t('admin.sortByTitle')}</MenuItem>
              <MenuItem value="author">{t('admin.sortByAuthor')}</MenuItem>
              <MenuItem value="price">{t('admin.sortByPrice')}</MenuItem>
            </Select>
          </FormControl>
          <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
            {filteredBooks.length === books.length ? `${t('admin.totalBooks')}: ${books.length}` : `${t('admin.shownOf')}: ${filteredBooks.length} ${t('admin.of')} ${books.length}`}
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setBookDialog({ open: true, book: null })}>
            {t('admin.addBook')}
          </Button>
        </Box>

        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                <TableCell sx={{ color: 'white', width: 50 }}>ID</TableCell>
                <TableCell sx={{ color: 'white' }}>{t('admin.title_field')}</TableCell>
                <TableCell sx={{ color: 'white' }}>{t('admin.author')}</TableCell>
                <TableCell sx={{ color: 'white', width: 60 }}>{t('admin.year')}</TableCell>
                <TableCell sx={{ color: 'white', width: 100 }}>{t('admin.price')}</TableCell>
                <TableCell sx={{ color: 'white' }}>{t('admin.categories')}</TableCell>
                <TableCell sx={{ color: 'white', width: 100 }} align="right"></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBooks.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>{t('home.notFound')}</TableCell></TableRow>
              ) : filteredBooks.map((book) => (
                <TableRow key={book.id} hover>
                  <TableCell>{book.id}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{getBookTitle(book, language)}</Typography>
                  </TableCell>
                  <TableCell>{getBookAuthor(book, language)}</TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">{book.publishedYear || '—'}</Typography>
                  </TableCell>
                  <TableCell>{formatPrice(book.price)}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {book.categories?.map(c => (
                        <Chip key={c.id} label={getCategoryName(c, language)} size="small" color="primary" variant="outlined" />
                      ))}
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" color="primary" onClick={() => setBookDialog({ open: true, book })}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDeleteBook(book.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {bookTotalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Pagination count={bookTotalPages} page={bookPage}
              onChange={(_, val) => { setBookPage(val); fetchBooks(val); }} color="primary" />
          </Box>
        )}
      </TabPanel>

      {/* ===== Вкладка 1 — Заказы ===== */}
      <TabPanel value={tab} index={1}>
        <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField size="small" placeholder={t('admin.searchOrders')}
            value={orderSearch} onChange={(e) => setOrderSearch(e.target.value)} sx={{ minWidth: 260 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }} />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{t('admin.statusFilter')}</InputLabel>
            <Select value={statusFilter} label={t('admin.statusFilter')} onChange={(e) => setStatusFilter(e.target.value)}>
              <MenuItem value="ALL">{t('admin.allStatuses')}</MenuItem>
              {ALL_STATUSES.map(s => (
                <MenuItem key={s} value={s}>
                  <Chip label={t(`orders.status.${s}`)} color={STATUS_COLOR[s]} size="small" />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Typography variant="body2" color="text.secondary">
            {t('admin.shownOf')}: {filteredOrders.length} {t('admin.of')} {orders.length}
          </Typography>
        </Box>

        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'primary.main' }}>
                <TableCell sx={{ color: 'white', width: 60 }}>ID</TableCell>
                <TableCell sx={{ color: 'white' }}>{t('admin.user')}</TableCell>
                {/* Итого — при клике на стрелку раскрываются книги */}
                <TableCell sx={{ color: 'white', width: 120 }}>{t('orders.total')}</TableCell>
                <TableCell sx={{ color: 'white' }}>{t('orders.shippingTo')}</TableCell>
                <TableCell sx={{ color: 'white', width: 110 }}>{t('admin.dateTime')}</TableCell>
                <TableCell sx={{ color: 'white', width: 180 }}>Статус</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>{t('admin.ordersNotFound')}</TableCell></TableRow>
              ) : filteredOrders.map((order) => (
                <OrderRow
                  key={order.id}
                  order={order}
                  t={t}
                  formatPrice={formatPrice}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {orderTotalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
            <Pagination count={orderTotalPages} page={orderPage}
              onChange={(_, val) => { setOrderPage(val); fetchOrders(val); }} color="primary" />
          </Box>
        )}
      </TabPanel>

      {/* ===== Вкладка 2 — Аудит лог ===== */}
      <TabPanel value={tab} index={2}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('audit.title')} 
        </Typography>

        {auditLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
        ) : auditLogs.length === 0 ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>{t('audit.empty')}</Typography>
        ) : (
          <>
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'primary.main' }}>
                    <TableCell sx={{ color: 'white', width: 180 }}>{t('audit.action')}</TableCell>
                    <TableCell sx={{ color: 'white' }}>{t('audit.entity')}</TableCell>
                    <TableCell sx={{ color: 'white' }}>{t('audit.performedBy')}</TableCell>
                    <TableCell sx={{ color: 'white', width: 140 }}>{t('audit.performedAt')}</TableCell>
                    <TableCell sx={{ color: 'white' }}>{t('audit.details')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {auditLogs.map((log) => (
                    <TableRow key={log.id} hover>
                      <TableCell>
                        <Chip
                          label={t(`audit.${log.action}`) || log.action}
                          color={ACTION_COLOR[log.action] || 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>{log.entityTitle}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {t(`audit.${log.entityType}`) || log.entityType} #{log.entityId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{log.performedBy}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(log.performedAt).toLocaleDateString()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(log.performedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {formatAuditDetails(log.details, formatPrice)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {auditTotalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                <Pagination count={auditTotalPages} page={auditPage}
                  onChange={(_, val) => { setAuditPage(val); fetchAudit(val); }} color="primary" />
              </Box>
            )}
          </>
        )}
      </TabPanel>

      {/* ===== Вкладка 3 — Пользователи ===== */}
      <TabPanel value={tab} index={3}>
        <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
          <TextField size="small" placeholder={t('admin.searchUsers')}
            value={usersSearch} onChange={(e) => setUsersSearch(e.target.value)} sx={{ minWidth: 280 }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }} />
          <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }}>
            {t('admin.totalBooks')}: {users.length}
          </Typography>
        </Box>

        {usersLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
        ) : (
          <>
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'primary.main' }}>
                    <TableCell sx={{ color: 'white', width: 60 }}>ID</TableCell>
                    <TableCell sx={{ color: 'white' }}>Email</TableCell>
                    <TableCell sx={{ color: 'white' }}>{t('auth.firstName')}</TableCell>
                    <TableCell sx={{ color: 'white' }}>{t('auth.phone')}</TableCell>
                    <TableCell sx={{ color: 'white' }}>{t('auth.shippingAddress')}</TableCell>
                    <TableCell sx={{ color: 'white', width: 130 }}>{t('admin.roles')}</TableCell>
                    <TableCell sx={{ color: 'white', width: 100 }} align="right"></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users
                    .filter(u => {
                      if (!usersSearch.trim()) return true;
                      const q = usersSearch.toLowerCase();
                      return u.email?.toLowerCase().includes(q) ||
                             u.firstName?.toLowerCase().includes(q) ||
                             u.lastName?.toLowerCase().includes(q);
                    })
                    .map((user) => (
                    <TableRow key={user.id} hover>
                      <TableCell>{user.id}</TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>{user.email}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{user.firstName} {user.lastName}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color={user.phone ? 'text.primary' : 'text.disabled'}>
                          {user.phone || t('admin.noPhone')}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ maxWidth: 180 }}>
                        <Typography variant="body2" color={user.shippingAddress ? 'text.primary' : 'text.disabled'}
                          sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {user.shippingAddress || t('admin.noAddress')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {user.roles?.map(role => (
                            <Chip
                              key={role}
                              label={role === 'ROLE_ADMIN' ? 'Admin' : role === 'ROLE_MANAGER' ? 'Manager' : 'User'}
                              color={role === 'ROLE_ADMIN' ? 'error' : role === 'ROLE_MANAGER' ? 'warning' : 'primary'}
                              size="small"
                              variant={role === 'ROLE_USER' ? 'outlined' : 'filled'}
                            />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" color="primary"
                          onClick={() => setEditUserDialog({ open: true, user })}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error"
                          onClick={() => handleDeleteUser(user.id, user.email)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {userTotalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                <Pagination count={userTotalPages} page={userPage}
                  onChange={(_, val) => { setUserPage(val); fetchUsers(val); }} color="primary" />
              </Box>
            )}
          </>
        )}
      </TabPanel>

      {/* Диалог редактирования пользователя */}
      <Dialog open={editUserDialog.open} onClose={() => setEditUserDialog({ open: false, user: null })} maxWidth="sm" fullWidth>
        <DialogTitle>{t('admin.editUser')}</DialogTitle>
        <DialogContent>
          {editUserDialog.user && (
            <EditUserForm
              user={editUserDialog.user}
              t={t}
              onSave={async (data) => {
                try {
                  await api.put(`/admin/users/${editUserDialog.user.id}`, data);
                  await fetchUsers(userPage);
                  setEditUserDialog({ open: false, user: null });
                  setSnackbar({ open: true, message: t('admin.userSaved'), severity: 'success' });
                } catch (e) {
                  setSnackbar({ open: true, message: e.response?.data?.message || t('common.error'), severity: 'error' });
                }
              }}
              onClose={() => setEditUserDialog({ open: false, user: null })}
            />
          )}
        </DialogContent>
      </Dialog>

      <BookDialog
        open={bookDialog.open}
        onClose={() => setBookDialog({ open: false, book: null })}
        book={bookDialog.book}
        categories={categories}
        language={language}
        onSaved={() => {
          fetchBooks(bookPage);
          setSnackbar({ open: true, message: t('admin.bookSaved'), severity: 'success' });
        }}
      />

      <Snackbar open={snackbar.open} autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Container>
  );
}