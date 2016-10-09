const handlers = {
    setError(state, action) {
        return action.error || null;
    },

    clearError(state, action) {
        return null;
    },

    signoutSuccess() {
        return new DataTable();
    }
};

export default handlers;
