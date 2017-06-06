/**
 * Created by benyue.liu on 2017/6/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from  '../../apis/metricSetApi';

class DimensionChartDataSource extends Component {

    render(){
        return (
            <div></div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {options} = this.props;
        this.dimensionChartDataRequest(options);
    }

    componentDidUpdate(nextProps){
        const {options} = this.props;
        if(!objectUtility.isEqualObj(nextProps.options,options)){
            this.dimensionChartDataRequest(options);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    dimensionChartDataRequest(params){
        const {setError,onUpdate} = this.props;
        const {timeFrom,timeTo,codes,limit,partId,id,dataSourceName,dimensionIds} = params || {};
        if(((!timeFrom || !timeTo) && !limit) || (!partId && !dimensionIds && !dimensionIds.length)){
            return false;
        }
        const options = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            codes: codes,
            limit: limit,
            modelId: partId,
            dimensionIds: dimensionIds,
            includeDimensionStatistic: true
        };
        metricSetApi.getDimensionMetricSet(options).then(({response,body}) => {
            if(this.isMountedFlag){
                onUpdate(body.metricSet,id,dataSourceName);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: DimensionChartDataSource,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});