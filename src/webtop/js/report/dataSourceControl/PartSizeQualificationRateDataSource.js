/**
 * Created by benyue.liu on 2017/6/5.
 */
import React, { Component } from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as qualificationRateApi from '../../apis/qualificationRateApi';

class PartSizeQualificationRateDataSource extends Component {
    render() {
        return null;
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { options } = this.props;
        this.partSizePassRateDataRequest(options);
    }

    componentDidUpdate(nextProps) {
        const { options } = this.props;
        if (!objectUtility.isEqualObj(nextProps.options, options)) {
            this.partSizePassRateDataRequest(options);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    partSizePassRateDataRequest(params) {
        const { onUpdate, setError } = this.props;
        const { dataSourceName, id, partId } = params || {};
        const options = this.setPassRateDataRequestParams(params);
        if (!options) {
            onUpdate(null, id, dataSourceName, 600, params);
            return;
        }
        onUpdate(null, id, dataSourceName, 100, params);
        qualificationRateApi
            .getQualificationRate(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    onUpdate(body.qualityStatistics, id, dataSourceName, 200, params);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    onUpdate(null, id, dataSourceName, 400, params);
                    setError(err);
                }
            });
    }

    setPassRateDataRequestParams(params) {
        const {
            countBy = 'byChar',
            partId,
            regionId,
            isTrendSelected,
            isSpecSelected,
            isRejectSelected,
            isUndeterminedSelected,
            timeFrom,
            timeTo,
            codes,
            limit,
        } = params || {};
        let options = null;
        if ((partId || regionId) && ((timeFrom && timeTo) || limit)) {
            let periodDate = new Date();
            options = {
                modelId: partId,
                regionId: regionId,
                reportGroupType: 'cycle',
                timeFrom: timeFrom,
                timeTo: timeTo,
                limit: limit,
                codes: codes,
                beginTime: periodDate,
                isTrendSelected: isTrendSelected,
                isSpecSelected: isSpecSelected,
                isRejectSelected: isRejectSelected,
                isUndeterminedSelected: isUndeterminedSelected,
                countBy: countBy,
            };
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: PartSizeQualificationRateDataSource,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
