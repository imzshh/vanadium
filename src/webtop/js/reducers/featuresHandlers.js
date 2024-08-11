/**
 * Created by jianglei on 2016/3/29.
 */
const handlers = {
    listRegionFeaturesSuccess(state, action) {
        return action.regionFeatures;
    },

    signoutSuccess() {
        return null;
    },
};

export default handlers;
