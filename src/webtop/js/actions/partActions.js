/**
 * Created by benyue.liu on 2017/1/5.
 */
import * as partsApi from '../apis/partsApi';

export function listPartsRequest(callback) {
    return (dispatch) => {
        partsApi
            .listParts({
                excludePartRegions: false,
            })
            .then(({ response, body }) => {
                dispatch({
                    type: 'listPartCatalogSuccess',
                    partCatalog: body,
                });
                callback && callback(null, body);
            })
            .catch((error) => {
                dispatch({
                    type: 'setError',
                    error: error,
                });
                callback && callback(error);
            });
    };
}
