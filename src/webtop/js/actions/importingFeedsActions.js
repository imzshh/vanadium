/**
 * Created by benyue.liu on 2016/5/5.
 */
import * as importingFeedsApi from '../apis/importingFeedsApi';

export function listImportFeedsRequest() {
    return dispatch => {
        importingFeedsApi.listImportFeeds().then(({response, body}) => {
                const err = body.error;
                if (err) {
                    dispatch({
                        type: 'setErrorMessage',
                        error: body.error
                    });
                    return;
                }
                dispatch({
                    type: 'listImportFeedsSuccess',
                    importFeedList: body.importFeeds
                });
            }
        );
    };
}