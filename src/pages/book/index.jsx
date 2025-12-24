import React, { useMemo } from 'react';
import IntlProvider from 'misc/providers/IntlProvider';
import useLocationSearch from 'misc/hooks/useLocationSearch';
import getMessages from './intl';
import Book from './containers/Book';

const BookPage = (props) => {
  const { lang } = useLocationSearch();
  const messages = useMemo(() => getMessages(lang), [lang]);

  return (
    <IntlProvider messages={messages}>
      <Book {...props} />
    </IntlProvider>
  );
};

export default BookPage;
