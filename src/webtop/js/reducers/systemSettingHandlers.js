const handlers = {
    listSystemSettingSuccess(state, action) {
        return action.systemSettings;
    },

    signoutSuccess() {
        return null;
    },
};
export default handlers;
