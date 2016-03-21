const handlers = {
    setError(state, action) {
        return action.error || null;
    },

    clearError(state, action) {
        return null;
    },
};

export default handlers;
