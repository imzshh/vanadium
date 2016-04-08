/**
 * Created by jianglei on 2016/3/29.
 */
import * as regionApi from '../apis/regionFeaturesApi';
import DataTable from '../utilities/DataTable';

export function listRegionFeaturesRequest(type = 'region', id = 0) {
    return dispatch => {
        regionApi.listRegionFeatures(type, id).then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error,
                    });
                    return;
                }
                dispatch({
                    type: 'listRegionFeaturesSuccess',
                    regionFeatures: [new DataTable(body.listRegionFeatures), body.codes]
                });
            }
        );
    };
}
