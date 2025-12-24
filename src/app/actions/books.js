import axios from 'misc/requests';
import config from 'config';
import {
  ERROR_RECEIVE_BOOKS,
  REQUEST_BOOKS,
  RECEIVE_BOOKS,
  REQUEST_BOOK,
  RECEIVE_BOOK,
  ERROR_RECEIVE_BOOK,
  DELETE_BOOK_SUCCESS
} from '../constants/actionTypes';

const requestBooks = () => ({
  type: REQUEST_BOOKS,
});

const receiveBooks = (data) => ({
  payload: data,
  type: RECEIVE_BOOKS,
});

const errorReceiveBooks = () => ({
  type: ERROR_RECEIVE_BOOKS,
});

const requestBook = () => ({
  type: REQUEST_BOOK,
});

const receiveBook = (data) => ({
  payload: data,
  type: RECEIVE_BOOK,
});

const errorReceiveBook = () => ({
  type: ERROR_RECEIVE_BOOK,
});

const fetchBooks = ({ title, authorId, isbn, page, size }) => (dispatch) => {
  const { BOOK_SERVICE } = config;
  dispatch(requestBooks());
  return axios.post(`${BOOK_SERVICE}/api/book/_list`, {
    authorId: authorId || null,
    isbn: isbn || null,
    page: page,
    size: size,
    title: title || null
  })
    .then(response => {
        dispatch(receiveBooks(response));
    })
    .catch(() => dispatch(errorReceiveBooks()));
};

const fetchBook = (id) => (dispatch) => {
    const { BOOK_SERVICE } = config;
    dispatch(requestBook());
    return axios.get(`${BOOK_SERVICE}/api/book/${id}`)
        .then(response => {
            dispatch(receiveBook(response));
            return response;
        })
        .catch((err) => {
            dispatch(errorReceiveBook());
            throw err;
        });
}

const deleteBook = (id) => (dispatch) => {
    const { BOOK_SERVICE } = config;
    return axios.delete(`${BOOK_SERVICE}/api/book/${id}`)
        .then(() => {
            dispatch({ type: DELETE_BOOK_SUCCESS, payload: id });
        });
}

const exportFunctions = {
  fetchBooks,
  fetchBook,
  deleteBook
};

export default exportFunctions;
