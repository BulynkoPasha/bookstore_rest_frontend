export function getBookTitle(book, language) {
    if (language === 'ru' && book?.titleRu) return book.titleRu;
    return book?.title || '';
  }
  
  export function getBookAuthor(book, language) {
    if (language === 'ru' && book?.authorRu) return book.authorRu;
    return book?.author || '';
  }
  
  export function getBookDescription(book, language) {
    if (language === 'ru' && book?.descriptionRu) return book.descriptionRu;
    return book?.description || '';
  }
  
  export function getCategoryName(category, language) {
    if (language === 'ru' && category?.nameRu) return category.nameRu;
    return category?.name || '';
  }

export function getCartLineTitleAuthor(item, language, booksById = {}) {
  const bookId = item?.bookId ?? item?.book?.id;
  const book =
    (bookId && booksById[bookId]) ||
    (item?.book && (item.book.title != null || item.book.titleRu != null) ? item.book : null);

  if (book) {
    return {
      title: getBookTitle(book, language),
      author: getBookAuthor(book, language),
    };
  }

  if (language === 'ru' && item?.bookTitleRu) {
    return {
      title: item.bookTitleRu,
      author: item.bookAuthorRu || item.bookAuthor || '',
    };
  }

  return {
    title: item?.bookTitle || '',
    author: item?.bookAuthor || '',
  };
}