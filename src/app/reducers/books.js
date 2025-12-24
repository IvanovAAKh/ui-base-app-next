import {
  RECEIVE_BOOKS,
  REQUEST_BOOKS,
  ERROR_RECEIVE_BOOKS,
  REQUEST_BOOK,
  RECEIVE_BOOK,
  ERROR_RECEIVE_BOOK,
  DELETE_BOOK_SUCCESS
} from '../constants/actionTypes';

const initialState = {
    list: [],
    totalPages: 0,
    isFetching: false,
    currentBook: null,
    isFetchingBook: false,
};

export default function Reducer(state = initialState, action){
    switch(action.type){
        case REQUEST_BOOKS:
            return {
                ...state,
                isFetching: true,
            };
        case RECEIVE_BOOKS:
            return {
                ...state,
                isFetching: false,
                list: action.payload.books || [],
                totalPages: action.payload.totalPages || 0,
            };
        case ERROR_RECEIVE_BOOKS:
            return {
                ...state,
                isFetching: false,
            };
        case REQUEST_BOOK:
            return {
                ...state,
                isFetchingBook: true,
                currentBook: null,
            };
        case RECEIVE_BOOK:
            return {
                ...state,
                isFetchingBook: false,
                currentBook: action.payload,
            };
        case ERROR_RECEIVE_BOOK:
            return {
                ...state,
                isFetchingBook: false,
            };
        case DELETE_BOOK_SUCCESS:
            return {
                ...state,
                list: state.list.filter(book => book.id !== action.payload),
            };
        default:
            return state;
    }
}
