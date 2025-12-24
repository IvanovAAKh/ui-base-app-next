

import React, { useEffect, useState, useCallback } from 'react';
import { useIntl } from 'react-intl';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Button,
  TextField,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Tooltip
} from '@mui/material';
import { Delete, Add, FilterList } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import actionsBooks from 'app/actions/books';
import pageURLs from 'constants/pagesURLs';
import * as pages from 'constants/pages';
import { useSnackbar } from 'notistack';

const Books = () => {
  const { formatMessage } = useIntl();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();

  const { list: books, totalPages } = useSelector(({ books }) => books);

  // URL State
  const queryParams = new URLSearchParams(location.search);
  const [page, setPage] = useState(parseInt(queryParams.get('page') || '0', 10));
  const [rowsPerPage, setRowsPerPage] = useState(parseInt(queryParams.get('size') || '10', 10));
  const [filterTitle, setFilterTitle] = useState(queryParams.get('title') || '');
  const [filterAuthorId, setFilterAuthorId] = useState(queryParams.get('authorId') || '');
  const [filterIsbn, setFilterIsbn] = useState(queryParams.get('isbn') || '');
  const [showFilters, setShowFilters] = useState(false);

  // Delete Dialog State
  const [deleteId, setDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const fetchBooks = useCallback(() => {
    dispatch(actionsBooks.fetchBooks({
      title: filterTitle,
      authorId: filterAuthorId,
      isbn: filterIsbn,
      page: page,
      size: rowsPerPage
    })).catch(() => {
      enqueueSnackbar(formatMessage({ id: 'books.fetch.error', defaultMessage: 'Error fetching books' }), { variant: 'error' });
    });
  }, [page, rowsPerPage, filterTitle, filterAuthorId, filterIsbn, dispatch, enqueueSnackbar, formatMessage]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set('page', page);
    params.set('size', rowsPerPage);
    if (filterTitle) params.set('title', filterTitle);
    if (filterAuthorId) params.set('authorId', filterAuthorId);
    if (filterIsbn) params.set('isbn', filterIsbn);
    navigate({ search: params.toString() }, { replace: true });
  }, [page, rowsPerPage, filterTitle, filterAuthorId, filterIsbn, navigate]);

  const handleDelete = async () => {
    try {
      await dispatch(actionsBooks.deleteBook(deleteId));
      enqueueSnackbar(formatMessage({ id: 'books.delete.success' }), { variant: 'success' });
      setDeleteId(null);
    } catch (error) {
      setDeleteError(formatMessage({ id: 'books.delete.error' }));
    }
  };

  const handleAddClick = () => {
    navigate(`${pageURLs[pages.book]}${location.search}`);
  };

  const handleRowClick = (id) => {
    if (id) {
      navigate(`${pageURLs[pages.book]}/${id}${location.search}`);
    }
  };

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">{formatMessage({ id: 'books.title' })}</Typography>
        <Box>
          <Button
            startIcon={<FilterList />}
            onClick={() => setShowFilters(!showFilters)}
            variant="outlined"
            sx={{ mr: 1 }}
          >
            {formatMessage({ id: 'books.filter' })}
          </Button>
          <Button
            startIcon={<Add />}
            onClick={handleAddClick}
            variant="contained"
            color="primary"
          >
            {formatMessage({ id: 'books.add' })}
          </Button>
        </Box>
      </Box>

      {showFilters && (
        <Box mb={2} component={Paper} p={2} display="flex" gap={2} flexWrap="wrap">
          <TextField
            label={formatMessage({ id: 'books.filter.title' })}
            value={filterTitle}
            onChange={(e) => { setFilterTitle(e.target.value); setPage(0); }}
            variant="outlined"
            size="small"
          />
          <TextField
            label={formatMessage({ id: 'books.filter.isbn' })}
            value={filterIsbn}
            onChange={(e) => { setFilterIsbn(e.target.value); setPage(0); }}
            variant="outlined"
            size="small"
          />
          <TextField
            label={formatMessage({ id: 'books.filter.authorId' })}
            value={filterAuthorId}
            onChange={(e) => { setFilterAuthorId(e.target.value); setPage(0); }}
            variant="outlined"
            size="small"
          />
        </Box>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{formatMessage({ id: 'books.table.title' })}</TableCell>
              <TableCell>{formatMessage({ id: 'books.table.isbn' })}</TableCell>
              <TableCell align="right">{formatMessage({ id: 'books.table.actions' })}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {books.length > 0 ? books.map((book) => (
              <TableRow
                key={book.id || book.isbn}
                hover
                onClick={() => handleRowClick(book.id)}
                sx={{ cursor: 'pointer', '&:hover .delete-btn': { visibility: 'visible' } }}
              >
                <TableCell>{book.title}</TableCell>
                <TableCell>{book.isbn}</TableCell>
                <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                  <Tooltip title={formatMessage({ id: 'books.delete.confirm.title' })}>
                    <IconButton
                      className="delete-btn"
                      sx={{ visibility: 'hidden' }}
                      onClick={() => { setDeleteId(book.id); setDeleteError(null); }}
                      color="error"
                    >
                      <Delete />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={3} align="center">
                  {formatMessage({ id: 'books.no_data' })}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={totalPages * rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          labelRowsPerPage={formatMessage({ id: 'books.pagination.rowsPerPage' })}
        />
      </TableContainer>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>{formatMessage({ id: 'books.delete.confirm.title' })}</DialogTitle>
        <DialogContent>
          <Typography>{formatMessage({ id: 'books.delete.confirm.message' })}</Typography>
          {deleteError && <Typography color="error" mt={2}>{deleteError}</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>{formatMessage({ id: 'book.details.cancel' })}</Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            {formatMessage({ id: 'books.delete.confirm.title' })}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Books;