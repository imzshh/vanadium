/**
 * Created by benyue.liu on 2017/6/15.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from  '../../apis/metricSetApi';

class TendencyChartDataSource extends Component {

    render(){
        return (
            <div></div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {options} = this.props;
        this.tendencyChartDataRequest(options);
    }

    componentDidUpdate(nextProps){
        const {options} = this.props;
        if(!objectUtility.isEqualObj(nextProps.options,options)){
            this.tendencyChartDataRequest(options);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    tendencyChartDataRequest(params){
        const {setError,onUpdate} = this.props;
        const {timeFrom,timeTo,codes,limit,id,dataSourceName,dimensionId} = params || {};
        if(((!timeFrom || !timeTo) && !limit) || !dimensionId){
            return false;
        }
        const options = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            codes: codes,
            limit: limit,
            dimensionIds: [parseInt(dimensionId,10)],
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
    component: TendencyChartDataSource,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});