import { useIntl } from 'react-intl';
import React from 'react';
import Typography from 'components/Typography';
import Link from 'components/Link';
import pageURLs from 'constants/pagesURLs';
import * as pages from 'constants/pages';

function Default() {
  const { formatMessage } = useIntl();

  return (
    <div>
      <Typography>
        {formatMessage({ id: 'title' })}
      </Typography>
      <Link to={{ pathname: pageURLs[pages.books] }}>
        {formatMessage({ id: 'books.title' })}
      </Link>
    </div>
  );
}

export default Default;
