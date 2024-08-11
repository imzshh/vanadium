import Dispatcher from './Dispatcher';

const dispatcher = new Dispatcher();

export function register(callback) {
    return dispatcher.register(callback);
}

export function unregister(id) {
    dispatcher.unregister(id);
}

export function dispatch(payload) {
    dispatcher.dispatch(payload);
}
