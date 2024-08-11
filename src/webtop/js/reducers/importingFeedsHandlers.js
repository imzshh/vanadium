/**
 * Created by benyue.liu on 2016/5/5.
 */
const handlers = {
    listImportFeedsSuccess(state, action) {
        return action.importFeedList;
    },

    signoutSuccess() {
        return null;
    },
};
export default handlers;
