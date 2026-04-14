import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Container, Grid, Typography, TextField, Box,
  Pagination, InputAdornment,
  Chip, Stack, Paper, Slider, FormControl, InputLabel, Select, MenuItem, Skeleton, Divider
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LocalLibraryIcon from '@mui/icons-material/LocalLibrary';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import ReplayIcon from '@mui/icons-material/Replay';
import BookCard from '../components/BookCard';
import api from '../api/axios';
import { useSettings } from '../context/SettingsContext';
import { getCategoryName } from '../utils/bookUtils';

export default function HomePage() {
  const { t } = useTranslation();
  const { language, currency, convertPrice } = useSettings();

  const [books, setBooks]             = useState([]);
  const [categories, setCategories]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null); // null = все категории
  const [page, setPage]               = useState(1);
  const [totalPages, setTotalPages]   = useState(1);
  const [sortBy, setSortBy]           = useState('none');
  const [priceRange, setPriceRange]   = useState([0, 200]);
  const [priceLimits, setPriceLimits] = useState([0, 200]);
  const [loadError, setLoadError]     = useState('');
  const [reloadTick, setReloadTick]   = useState(0);
  const pageSize = 8;

  // Загружаем категории один раз при монтировании
  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data));
  }, []);

  const fetchAllPages = async (urlBuilder, signal) => {
    const first = await api.get(urlBuilder(0), { signal });
    const firstData = first.data;
    let combined = [...(firstData.content || [])];
    const pages = firstData.totalPages || 1;
    for (let p = 1; p < pages; p += 1) {
      const next = await api.get(urlBuilder(p), { signal });
      combined = combined.concat(next.data.content || []);
    }
    return combined;
  };

  // Загружаем книги (все страницы) при изменении фильтров поиска/категории
  useEffect(() => {
    const controller = new AbortController();
    const fetchBooks = async () => {
      setLoading(true);
      setLoadError('');
      try {
        let all = [];
        if (selectedCategory) {
          all = await fetchAllPages((p) => `/categories/${selectedCategory}/books?page=${p}&size=100`, controller.signal);
        } else if (search.trim()) {
          const q = encodeURIComponent(search.trim());
          all = await fetchAllPages((p) => `/books/search?query=${q}&page=${p}&size=100`, controller.signal);
        } else {
          all = await fetchAllPages((p) => `/books?page=${p}&size=100`, controller.signal);
        }

        setBooks(all);
        const prices = all.map((b) => convertPrice(b.price)).filter((p) => Number.isFinite(p));
        if (prices.length > 0) {
          const min = Math.floor(Math.min(...prices));
          const max = Math.ceil(Math.max(...prices));
          setPriceLimits([min, max]);
          setPriceRange([min, max]);
        } else {
          setPriceLimits([0, 200]);
          setPriceRange([0, 200]);
        }
      } catch (e) {
        if (e?.name !== 'CanceledError' && e?.name !== 'AbortError') {
          setLoadError(t('common.error'));
          console.error(e);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    const timer = setTimeout(fetchBooks, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, selectedCategory, convertPrice, reloadTick, t]);

  useEffect(() => {
    setPage(1);
  }, [sortBy, priceRange, selectedCategory, search]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setSelectedCategory(null); // сброс категории при поиске
    setPage(1);
  };

  const handleCategoryClick = (categoryId) => {
    // Повторный клик на ту же категорию — снимает фильтр
    setSelectedCategory(prev => prev === categoryId ? null : categoryId);
    setSearch('');
    setPage(1);
  };

  const getBookRating = (book) => Number(book.averageRating ?? book.rating ?? 0);
  const getBookYear = (book) => Number(book.publishedYear ?? 0);
  const formatFilterPrice = (value) => {
    const amount = Number(value).toFixed(2);
    if (currency === 'BYN') return `${amount} Br`;
    if (currency === 'EUR') return `€ ${amount}`;
    return `$ ${amount}`;
  };

  const filteredBooks = [...books]
    .filter((b) => {
      const converted = convertPrice(b.price);
      return converted >= priceRange[0] && converted <= priceRange[1];
    })
    .sort((a, b) => {
      if (sortBy === 'none') return 0;
      if (sortBy === 'priceAsc') return Number(a.price) - Number(b.price);
      if (sortBy === 'priceDesc') return Number(b.price) - Number(a.price);
      if (sortBy === 'ratingDesc') return getBookRating(b) - getBookRating(a);
      return getBookYear(b) - getBookYear(a) || Number(b.id) - Number(a.id);
    });

  const pageStart = (page - 1) * pageSize;
  const visibleBooks = filteredBooks.slice(pageStart, pageStart + pageSize);

  useEffect(() => {
    setTotalPages(Math.max(1, Math.ceil(filteredBooks.length / pageSize)));
  }, [filteredBooks.length]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Заголовок */}
      <Paper
        elevation={0}
        sx={{
          mb: 4,
          textAlign: 'center',
          p: { xs: 2.5, md: 4 },
          border: '1px solid',
          borderColor: 'divider',
          background: 'linear-gradient(145deg, #FFF9F2 0%, #F6EBDD 100%)',
        }}
      >
        <LocalLibraryIcon sx={{ fontSize: 42, color: 'primary.main', mb: 1 }} />
        <Typography variant="h4" gutterBottom color="primary">{t('home.title')}</Typography>
        <Typography variant="body1" color="text.secondary">{t('home.subtitle')}</Typography>
      </Paper>

      <Box>
        <Box
          sx={{
            width: { xs: '100%', md: 280 },
            mr: { md: 3 },
            mb: 3,
            float: { md: 'left' },
          }}
        >
          <Paper sx={{ p: 2, border: '1px solid', borderColor: 'divider', position: { md: 'sticky' }, top: { md: 88 } }}>
            <Typography variant="h6" color="primary" sx={{ mb: 1 }}>{t('home.filters')}</Typography>
            <TextField
              fullWidth
              size="small"
              placeholder={t('home.searchPlaceholder')}
              value={search}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="primary" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />

            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              {t('home.priceRange')}: {formatFilterPrice(priceRange[0])} - {formatFilterPrice(priceRange[1])}
            </Typography>
            <Slider
              value={priceRange}
              min={priceLimits[0]}
              max={priceLimits[1]}
              onChange={(_, newValue) => setPriceRange(newValue)}
              valueLabelDisplay="auto"
              disableSwap
              sx={{ mb: 2 }}
            />

            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <InputLabel id="sort-label">{t('home.sortLabel')}</InputLabel>
              <Select
                labelId="sort-label"
                value={sortBy}
                label={t('home.sortLabel')}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <MenuItem value="none">{t('home.sortNone')}</MenuItem>
                <MenuItem value="newest">{t('home.sortNewest')}</MenuItem>
                <MenuItem value="priceAsc">{t('home.sortPriceAsc')}</MenuItem>
                <MenuItem value="priceDesc">{t('home.sortPriceDesc')}</MenuItem>
                <MenuItem value="ratingDesc">{t('home.sortRatingDesc')}</MenuItem>
              </Select>
            </FormControl>

            <Divider sx={{ mb: 1.5 }} />
            <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('home.genres')}</Typography>
            <Stack spacing={1}>
              <Chip
                label={t('home.allCategories')}
                color={selectedCategory === null ? 'primary' : 'default'}
                variant={selectedCategory === null ? 'filled' : 'outlined'}
                onClick={() => { setSelectedCategory(null); setSearch(''); setPage(1); }}
                sx={{ justifyContent: 'flex-start', fontWeight: selectedCategory === null ? 700 : 400 }}
              />
              {categories.map((cat) => (
                <Chip
                  key={cat.id}
                  label={getCategoryName(cat, language)}
                  color={selectedCategory === cat.id ? 'primary' : 'default'}
                  variant={selectedCategory === cat.id ? 'filled' : 'outlined'}
                  onClick={() => handleCategoryClick(cat.id)}
                  sx={{ justifyContent: 'flex-start', fontWeight: selectedCategory === cat.id ? 700 : 400 }}
                />
              ))}
            </Stack>
          </Paper>
        </Box>

      {/* Список книг */}
      {loading ? (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
              xl: 'repeat(4, minmax(0, 1fr))',
            },
            gap: 3,
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <Box key={i}>
              <Paper sx={{ p: 1.5 }}>
                <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2, mb: 1.5 }} />
                <Skeleton variant="text" width="65%" />
                <Skeleton variant="text" width="45%" />
                <Skeleton variant="text" width="35%" sx={{ mb: 1 }} />
                <Skeleton variant="rounded" height={36} />
              </Paper>
            </Box>
          ))}
        </Box>
      ) : loadError ? (
        <Paper sx={{ p: 4, textAlign: 'center', border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>{loadError}</Typography>
          <Button variant="outlined" startIcon={<ReplayIcon />} onClick={() => setReloadTick((v) => v + 1)}>
            {t('common.retry')}
          </Button>
        </Paper>
      ) : visibleBooks.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <MenuBookOutlinedIcon sx={{ fontSize: 52, color: 'text.disabled', mb: 1 }} />
          <Typography variant="h6" color="text.secondary">{t('home.notFound')}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {t('home.emptyHint')}
          </Typography>
        </Box>
      ) : (
        <>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                lg: 'repeat(3, minmax(0, 1fr))',
                xl: 'repeat(4, minmax(0, 1fr))',
              },
              gap: 3,
            }}
          >
            {visibleBooks.map((book) => (
              <Box key={book.id}>
                <BookCard book={book} />
              </Box>
            ))}
          </Box>

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, clear: 'both' }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(_, val) => setPage(val)}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </>
      )}
        <Box sx={{ clear: 'both' }} />
      </Box>
    </Container>
  );
}