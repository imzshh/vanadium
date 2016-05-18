let clearErrorTimer;

export function setError(error) {
    return (dispatch) => {
        dispatch({
            type: 'setError',
            error: error
        });

        if (clearErrorTimer) {
            clearTimeout(clearErrorTimer);
        }
        clearErrorTimer = setTimeout(() => {
            dispatch({
                type: 'clearError'
            });
        }, 5000);
    };
}

export function clearError() {
    return {
        type: 'clearError'
    };
}