import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  IconButton,
  Grid,
  MenuItem,
  CircularProgress
} from '@mui/material';
import { Edit, ArrowBack, Save, Close } from '@mui/icons-material';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import actionsBooks from 'app/actions/books';
import axios from 'misc/requests';
import config from 'config';
import pageURLs from 'constants/pagesURLs';
import * as pages from 'constants/pages';
import { useSnackbar } from 'notistack';

const Book = () => {
  const { formatMessage } = useIntl();
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();

  const isNew = !id || id === 'undefined';
  const [editMode, setEditMode] = useState(isNew);
  const { currentBook, isFetchingBook: loading } = useSelector(({ books }) => books);
  const location = useLocation();
  const [authors, setAuthors] = useState([]);
  const [book, setBook] = useState({
    title: '',
    authorId: '',
    isbn: '',
    publishedDate: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (currentBook) {
      setBook({
        authorId: currentBook.author?.id || '',
        isbn: currentBook.isbn || '',
        publishedDate: currentBook.publishDate ? currentBook.publishDate.substring(0, 10) : '',
        title: currentBook.title || '',
      });
    }
  }, [currentBook]);

  useEffect(() => {
    let isMounted = true;
    const fetchAuthors = async () => {
      const { BOOK_SERVICE } = config;
      try {
        const response = await axios.get(`${BOOK_SERVICE}/api/author`);
        if (isMounted) setAuthors(response || []);
      } catch (err) {
        console.error('Failed to fetch authors', err);
      }
    };

    const fetchBookData = () => {
      if (!isNew && id !== 'undefined') {
        dispatch(actionsBooks.fetchBook(id)).catch(() => {
          if (isMounted) {
            enqueueSnackbar(formatMessage({ id: 'book.fetch.error' }), { variant: 'error' });
            navigate(pageURLs[pages.books]);
          }
        });
      }
    };

    if (editMode || isNew) {
      fetchAuthors();
    }
    fetchBookData();
    return () => { isMounted = false; };
  }, [id, isNew, navigate, enqueueSnackbar, formatMessage, dispatch, editMode]);

  const validate = () => {
    const newErrors = {};
    if (!book.title) newErrors.title = formatMessage({ id: 'book.validation.required' });
    if (!book.authorId) newErrors.authorId = formatMessage({ id: 'book.validation.required' });
    if (!book.isbn) newErrors.isbn = formatMessage({ id: 'book.validation.required' });
    else if (!/^(\d{10}|\d{13})$/.test(book.isbn)) newErrors.isbn = formatMessage({ id: 'book.validation.isbn' });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    const { BOOK_SERVICE } = config;

    try {
      const payload = {
        authorId: book.authorId,
        isbn: book.isbn,
        publishDate: book.publishedDate ? new Date(book.publishedDate).toISOString() : null,
        title: book.title,
      };

      if (isNew) {
        await axios.post(`${BOOK_SERVICE}/api/book`, payload);
        enqueueSnackbar(formatMessage({ id: 'book.save.success' }), { variant: 'success' });
        navigate(`${pageURLs[pages.books]}${location.search}`);
      } else {
        await axios.put(`${BOOK_SERVICE}/api/book/${id}`, payload);
        enqueueSnackbar(formatMessage({ id: 'book.save.success' }), { variant: 'success' });
        setEditMode(false);
        dispatch(actionsBooks.fetchBook(id));
      }
    } catch (err) {
      enqueueSnackbar(formatMessage({ id: 'book.save.error' }), { variant: 'error' });
    }
  };

  const handleCancel = () => {
    if (isNew) {
      navigate(`${pageURLs[pages.books]}${location.search}`);
    } else {
      setEditMode(false);
      // Reset errors
      setErrors({});
      // Data will be re-fetched from currentBook via useEffect
      setBook(currentBook);
    }
  };

  const handleChange = (field) => (event) => {
    setBook({ ...book, [field]: event.target.value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  if (loading) {
    return <Box display="flex" justifyContent="center" p={5}><CircularProgress /></Box>;
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(`${pageURLs[pages.books]}${location.search}`)}>
          {formatMessage({ id: 'book.details.back' })}
        </Button>
        {!editMode && (
          <IconButton onClick={() => setEditMode(true)} color="primary">
            <Edit />
          </IconButton>
        )}
      </Box>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" mb={3}>
          {isNew 
            ? formatMessage({ id: 'book.details.create' }) 
            : editMode 
              ? formatMessage({ id: 'book.details.edit' }) 
              : formatMessage({ id: 'book.details.view' })}
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label={formatMessage({ id: 'book.field.title' })}
              value={book.title}
              onChange={handleChange('title')}
              disabled={!editMode}
              error={!!errors.title}
              helperText={errors.title}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            {editMode ? (
              <TextField
                fullWidth
                select
                label={formatMessage({ id: 'book.field.author' })}
                value={book.authorId}
                onChange={handleChange('authorId')}
                error={!!errors.authorId}
                helperText={errors.authorId}
              >
                {authors.map((author) => (
                  <MenuItem key={author.id} value={author.id}>
                    {author.firstName} {author.lastName}
                  </MenuItem>
                ))}
              </TextField>
            ) : (
              <TextField
                fullWidth
                label={formatMessage({ id: 'book.field.author' })}
                value={currentBook?.author ? `${currentBook.author.firstName} ${currentBook.author.lastName}` : ''}
                disabled
              />
            )}
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label={formatMessage({ id: 'book.field.isbn' })}
              value={book.isbn}
              onChange={handleChange('isbn')}
              disabled={!editMode}
              error={!!errors.isbn}
              helperText={errors.isbn}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              type="date"
              label={formatMessage({ id: 'book.field.publishedDate' })}
              value={book.publishedDate}
              onChange={handleChange('publishedDate')}
              disabled={!editMode}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>

        {editMode && (
          <Box mt={3} display="flex" justifyContent="flex-end" gap={2}>
            <Button onClick={handleCancel} startIcon={<Close />}>
              {formatMessage({ id: 'book.details.cancel' })}
            </Button>
            <Button variant="contained" color="primary" onClick={handleSave} startIcon={<Save />}>
              {isNew ? formatMessage({ id: 'book.details.create_btn' }) : formatMessage({ id: 'book.details.save' })}
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default Book;
