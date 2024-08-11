/**
 * Created by benyue.liu on 2017/6/5.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as typeUtility from '../../utilities/typeUtility';
import * as metricSetApi from '../../apis/metricSetApi';

class DimensionChartDataSource extends Component {
    render() {
        return null;
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { options } = this.props;
        this.dimensionChartDataRequest(options);
    }

    componentDidUpdate(nextProps) {
        const { options, onUpdateDataSourceName } = this.props;
        const { timeFrom, timeTo, codes, limit, partId, dimensionIds, dataSourceName } = options || {};
        const nextOptions = nextProps.options || {};
        const isUpdateData =
            timeFrom != nextOptions.timeFrom ||
            timeTo != nextOptions.timeTo ||
            codes != nextOptions.codes ||
            limit != nextOptions.limit ||
            partId != nextOptions.partId ||
            !this.isEqualDimensionIds(dimensionIds, nextOptions.dimensionIds);
        if (isUpdateData) {
            this.dimensionChartDataRequest(options);
        }
        if (dataSourceName != nextOptions.dataSourceName) {
            onUpdateDataSourceName && onUpdateDataSourceName(dataSourceName);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    isEqualDimensionIds(dimensionIds, nextDimensionIds) {
        let isEqual = true;
        if (typeUtility.isArray(dimensionIds) && typeUtility.isArray(nextDimensionIds)) {
            if (dimensionIds.length == nextDimensionIds.length) {
                dimensionIds.forEach((id) => {
                    if (nextDimensionIds.indexOf(id) == -1) {
                        isEqual = false;
                    }
                });
            } else {
                isEqual = false;
            }
        } else {
            if (dimensionIds != nextDimensionIds) {
                isEqual = false;
            }
        }
        return isEqual;
    }

    dimensionChartDataRequest(params) {
        const { setError, onUpdate } = this.props;
        const { id, dataSourceName, partId } = params || {};
        const options = this.setDimensionChartDataRequestParams(params);
        if (!options) {
            onUpdate(null, id, dataSourceName, 600, params);
            return false;
        }
        onUpdate(null, id, dataSourceName, 100, params);
        metricSetApi
            .getDimensionMetricSet(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    onUpdate(body.metricSet, id, dataSourceName, 200, params);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    onUpdate(null, id, dataSourceName, 400, params);
                    setError(err);
                }
            });
    }

    setDimensionChartDataRequestParams(params) {
        const { timeFrom, timeTo, codes, limit, partId, dimensionIds } = params || {};
        if (((!timeFrom || !timeTo) && !limit) || (!partId && (!dimensionIds || !dimensionIds.length))) {
            return null;
        }
        return {
            timeFrom: timeFrom,
            timeTo: timeTo,
            codes: codes,
            limit: limit,
            modelId: partId,
            dimensionIds: dimensionIds,
            includeDimensionStatistic: true,
        };
    }
}

export default reduxUtility.connectComponent({
    component: DimensionChartDataSource,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
