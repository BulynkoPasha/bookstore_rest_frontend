import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
    Container, Box, Typography, Grid, Paper, Divider,
    List, ListItem, ListItemIcon, ListItemText, Button, Chip
} from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SecurityIcon from '@mui/icons-material/Security';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import PaymentIcon from '@mui/icons-material/Payment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';

// Карточка-блок с иконкой
function InfoCard({ icon, title, children }) {
    return (
        <Paper elevation={2} sx={{ p: 3, height: '100%', borderRadius: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Box sx={{
                    p: 1, borderRadius: 2,
                    bgcolor: 'primary.main', color: 'white',
                    display: 'flex', alignItems: 'center',
                }}>
                    {icon}
                </Box>
                <Typography variant="h6" fontWeight={700}>{title}</Typography>
            </Box>
            {children}
        </Paper>
    );
}

export default function AboutPage() {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const isRu = i18n.language === 'ru';

    return (
        <Container maxWidth="lg" sx={{ py: 5 }}>

            {/* Заголовок */}
            <Box sx={{ textAlign: 'center', mb: 6 }}>
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                    <MenuBookIcon sx={{ fontSize: 64, color: 'primary.main' }} />
                </Box>
                <Typography variant="h3" fontWeight={700} color="primary" gutterBottom>
                    BookStore
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
                    {isRu
                        ? 'Ваш надёжный книжный магазин с широким выбором книг на русском и английском языках'
                        : 'Your trusted bookstore with a wide selection of books in Russian and English'}
                </Typography>
            </Box>

            {/* О нас */}
            <Paper elevation={0} sx={{ bgcolor: 'primary.main', borderRadius: 3, p: 4, mb: 4, color: 'white' }}>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                    {isRu ? 'Наша миссия' : 'Our Mission'}
                </Typography>
                <Typography variant="body1" sx={{ lineHeight: 1.9, opacity: 0.95 }}>
                    {isRu
                        ? 'Мы создали BookStore чтобы сделать хорошие книги доступными для каждого. Наш каталог охватывает художественную литературу, научно-популярные книги, биографии, книги по программированию, саморазвитию и многое другое. Мы верим что чтение меняет жизнь — и помогаем вам найти именно ту книгу, которая нужна сейчас.'
                        : 'We created BookStore to make great books accessible to everyone. Our catalog covers fiction, popular science, biographies, programming, self-help and much more. We believe reading changes lives — and we help you find exactly the book you need right now.'}
                </Typography>
            </Paper>

            {/* Блоки с информацией */}
            <Grid container spacing={3} sx={{ mb: 4 }}>

                {/* Доставка */}
                <Grid item xs={12} sm={6} md={3}>
                    <InfoCard icon={<LocalShippingIcon />} title={isRu ? 'Доставка' : 'Delivery'}>
                        <List dense disablePadding>
                            {(isRu ? [
                                'Беларусь: Белпочта, СДЭК',
                                'Россия: Почта России, СДЭК',
                                'Самовывоз из пунктов выдачи',
                                'Срок: 3–10 рабочих дней',
                            ] : [
                                'Belarus: Belposhta, CDEK',
                                'Russia: Russian Post, CDEK',
                                'Pickup from delivery points',
                                'Time: 3–10 business days',
                            ]).map((item) => (
                                <ListItem key={item} disableGutters sx={{ py: 0.3 }}>
                                    <ListItemIcon sx={{ minWidth: 28 }}>
                                        <CheckCircleIcon color="primary" sx={{ fontSize: 16 }} />
                                    </ListItemIcon>
                                    <ListItemText primary={item} primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItem>
                            ))}
                        </List>
                    </InfoCard>
                </Grid>

                {/* Оплата */}
                <Grid item xs={12} sm={6} md={3}>
                    <InfoCard icon={<PaymentIcon />} title={isRu ? 'Оплата' : 'Payment'}>
                        <List dense disablePadding>
                            {(isRu ? [
                                'Банковские карты (Visa, MC)',
                                'Белкарт',
                                'ЕРИП',
                                'Наличными при получении',
                            ] : [
                                'Bank cards (Visa, Mastercard)',
                                'Belkart',
                                'ERIP',
                                'Cash on delivery',
                            ]).map((item) => (
                                <ListItem key={item} disableGutters sx={{ py: 0.3 }}>
                                    <ListItemIcon sx={{ minWidth: 28 }}>
                                        <CheckCircleIcon color="primary" sx={{ fontSize: 16 }} />
                                    </ListItemIcon>
                                    <ListItemText primary={item} primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItem>
                            ))}
                        </List>
                    </InfoCard>
                </Grid>

                {/* Гарантии */}
                <Grid item xs={12} sm={6} md={3}>
                    <InfoCard icon={<SecurityIcon />} title={isRu ? 'Гарантии' : 'Guarantees'}>
                        <List dense disablePadding>
                            {(isRu ? [
                                'Возврат в течение 14 дней',
                                'Обмен бракованного товара',
                                'Защита персональных данных',
                                'Безопасные платежи',
                            ] : [
                                'Returns within 14 days',
                                'Exchange of defective items',
                                'Personal data protection',
                                'Secure payments',
                            ]).map((item) => (
                                <ListItem key={item} disableGutters sx={{ py: 0.3 }}>
                                    <ListItemIcon sx={{ minWidth: 28 }}>
                                        <CheckCircleIcon color="primary" sx={{ fontSize: 16 }} />
                                    </ListItemIcon>
                                    <ListItemText primary={item} primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItem>
                            ))}
                        </List>
                    </InfoCard>
                </Grid>

                {/* Поддержка */}
                <Grid item xs={12} sm={6} md={3}>
                    <InfoCard icon={<SupportAgentIcon />} title={isRu ? 'Поддержка' : 'Support'}>
                        <List dense disablePadding>
                            {(isRu ? [
                                'Пн–Пт: 9:00 – 18:00',
                                'Сб: 10:00 – 15:00',
                                'Вс: выходной',
                                'Ответ в течение 24 часов',
                            ] : [
                                'Mon–Fri: 9:00 – 18:00',
                                'Sat: 10:00 – 15:00',
                                'Sun: day off',
                                'Response within 24 hours',
                            ]).map((item) => (
                                <ListItem key={item} disableGutters sx={{ py: 0.3 }}>
                                    <ListItemIcon sx={{ minWidth: 28 }}>
                                        <CheckCircleIcon color="primary" sx={{ fontSize: 16 }} />
                                    </ListItemIcon>
                                    <ListItemText primary={item} primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItem>
                            ))}
                        </List>
                    </InfoCard>
                </Grid>
            </Grid>

            {/* Статистика */}
            <Paper elevation={1} sx={{ borderRadius: 3, p: 4, mb: 4 }}>
                <Typography variant="h5" fontWeight={700} gutterBottom align="center">
                    {isRu ? 'BookStore в цифрах' : 'BookStore in numbers'}
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    {[
                        { value: '50+', label: isRu ? 'Книг в каталоге' : 'Books in catalog' },
                        { value: '7', label: isRu ? 'Категорий' : 'Categories' },
                        { value: '2', label: isRu ? 'Языка интерфейса' : 'Interface languages' },
                        { value: '3', label: isRu ? 'Валюты' : 'Currencies' },
                    ].map((stat) => (
                        <Grid item xs={6} sm={3} key={stat.label}>
                            <Box sx={{ textAlign: 'center', py: 2 }}>
                                <Typography variant="h3" color="primary.main" fontWeight={800}>
                                    {stat.value}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
                            </Box>
                        </Grid>
                    ))}
                </Grid>
            </Paper>

            {/* Контакты */}
            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Paper elevation={1} sx={{ p: 3, borderRadius: 3, height: '100%' }}>
                        <Typography variant="h6" fontWeight={700} gutterBottom>
                            {isRu ? 'Контакты' : 'Contacts'}
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        <List disablePadding>
                            <ListItem disableGutters>
                                <ListItemIcon><PhoneIcon color="primary" /></ListItemIcon>
                                <ListItemText
                                    primary="+375 (29) 123-45-67"
                                    secondary={isRu ? 'Основной номер' : 'Main number'}
                                />
                            </ListItem>
                            <ListItem disableGutters>
                                <ListItemIcon><EmailIcon color="primary" /></ListItemIcon>
                                <ListItemText
                                    primary="support@bookstore.by"
                                    secondary={isRu ? 'Электронная почта' : 'Email'}
                                />
                            </ListItem>
                            <ListItem disableGutters>
                                <ListItemIcon><LocationOnIcon color="primary" /></ListItemIcon>
                                <ListItemText
                                    primary={isRu ? 'г. Минск, ул. Ленина, 1' : 'Minsk, Lenin St., 1'}
                                    secondary={isRu ? 'Юридический адрес' : 'Legal address'}
                                />
                            </ListItem>
                        </List>
                    </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Paper elevation={1} sx={{ p: 3, borderRadius: 3, height: '100%' }}>
                        <Typography variant="h6" fontWeight={700} gutterBottom>
                            {isRu ? 'Реквизиты' : 'Legal Info'}
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        <List disablePadding dense>
                            {(isRu ? [
                                ['Название', 'ООО «БукСтор»'],
                                ['УНП', '123456789'],
                                ['Банк', 'ОАО «АСБ Беларусбанк»'],
                                ['Р/с', 'BY12 AKBB 0000 0000 0000 0000 0000'],
                                ['Свидетельство', '№ 0123456 от 01.01.2024'],
                            ] : [
                                ['Company', 'BookStore LLC'],
                                ['Tax ID', '123456789'],
                                ['Bank', 'ASB Belarusbank'],
                                ['Account', 'BY12 AKBB 0000 0000 0000 0000 0000'],
                                ['Certificate', '№ 0123456 from 01.01.2024'],
                            ]).map(([label, value]) => (
                                <ListItem key={label} disableGutters sx={{ py: 0.5 }}>
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', gap: 1 }}>
                                                <Typography variant="body2" color="text.secondary" sx={{ minWidth: 110 }}>
                                                    {label}:
                                                </Typography>
                                                <Typography variant="body2" fontWeight={500}>{value}</Typography>
                                            </Box>
                                        }
                                    />
                                </ListItem>
                            ))}
                        </List>
                    </Paper>
                </Grid>
            </Grid>

            {/* CTA */}
            <Box sx={{ textAlign: 'center', mt: 5 }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                    {isRu ? 'Готовы начать читать?' : 'Ready to start reading?'}
                </Typography>
                <Button variant="contained" size="large" onClick={() => navigate('/')}
                    startIcon={<MenuBookIcon />} sx={{ mt: 1 }}>
                    {isRu ? 'Перейти в каталог' : 'Go to Catalog'}
                </Button>
            </Box>

        </Container>
    );
}