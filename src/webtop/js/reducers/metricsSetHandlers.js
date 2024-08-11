/**
 * Created by jianglei on 2016/3/30.
 */
const handlers = {
    listMetricsSuccess(state, action) {
        return action.metrics;
    },

    signoutSuccess() {
        return null;
    },
};

export default handlers;
