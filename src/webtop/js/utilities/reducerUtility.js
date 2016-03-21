import * as typeUtility from './typeUtility';
import DataTable from './DataTable';

export function createReducer(initialState, handlers) {
  return (state, action) => {
    if (typeUtility.isUndefined(state)) {
      return initialState;
    }

    const handler = handlers[action.type];
    if (!handler) {
      return state;
    }

    return handler(state, action);
  }
}

export function createDataTableReducer(handlers) {
  return createReducer(new DataTable(), handlers);
}
