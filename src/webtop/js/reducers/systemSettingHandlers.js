const handlers = {
    listSystemSettingSuccess(state, action){
        return action.systemSettings;
    },

    signoutSuccess() {
        return new DataTable();
    }
};
export default handlers;
