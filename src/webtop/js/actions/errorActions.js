import { message } from 'antd';

let clearErrorTimer;

export function setError(error) {
    return (dispatch) => {
        dispatch({
            type: 'setError',
            error: error,
        });
        error && message.error(error.message);
        if (clearErrorTimer) {
            clearTimeout(clearErrorTimer);
        }
        clearErrorTimer = setTimeout(() => {
            dispatch({
                type: 'clearError',
            });
        }, 5000);
    };
}

export function clearError() {
    return {
        type: 'clearError',
    };
}
