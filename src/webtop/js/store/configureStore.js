import {
    applyMiddleware,
    createStore,
    combineReducers
} from 'redux';
import thunkMiddleware from 'redux-thunk';
import * as reducers from '../reducers';
import loggerMiddleware from '../middlewares/logger';

const reducer = combineReducers(reducers);
const createStoreWithMiddlewares = applyMiddleware(
    thunkMiddleware,
    loggerMiddleware
)(createStore);

export default function configureStore(initialState) {
  return createStoreWithMiddlewares(reducer, initialState);
}