/**
 * Created by benyue.liu on 2017/6/5.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as qualificationRateApi from  '../../apis/qualificationRateApi';

class PartSizeQualificationRateDataSource extends Component {

    render(){
        return (
            <div></div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {options} = this.props;
        this.partSizePassRateDataRequest(options);
    }

    componentDidUpdate(nextProps){
        const {options} = this.props;
        if(!objectUtility.isEqualObj(nextProps.options,options)){
            this.partSizePassRateDataRequest(options);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    partSizePassRateDataRequest(params){
        const {onUpdate,setError} = this.props;
        const {partId,regionId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,
            timeFrom,timeTo,codes,limit,dataSourceName,id} = params || {};
        if ((partId || regionId) && ((timeFrom && timeTo) || limit)) {
            let periodDate = new Date();
            const options = {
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
                isUndeterminedSelected: isUndeterminedSelected
            };
            qualificationRateApi.getQualificationRate(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    onUpdate(body.qualityStatistics,id,dataSourceName);
                }
            }).catch(err => {
                if(this.isMountedFlag) {
                    setError(err);
                }
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: PartSizeQualificationRateDataSource,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});