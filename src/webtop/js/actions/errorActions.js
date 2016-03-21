export function setError(error) {
    return {
        type: 'setError',
        error: error
    };
}

export function clearError() {
    return {
        type: 'clearError'
    };
}