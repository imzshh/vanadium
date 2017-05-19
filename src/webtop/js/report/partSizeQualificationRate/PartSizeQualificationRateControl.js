/**
 * Created by benyue.liu on 2017/5/10.
 */
import React, {Component, PropTypes} from 'react';
import DateTime from '../../utilities/DateTime';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import PartSizeQualificationRateChart from './PartSizeQualificationRateChart';

class PartSizeQualificationRateControl extends Component {

    render() {
        const {component, zIndex,componentState} = this.props;
        const {top,left,width,height,showFormatter,isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,
            isUndeterminedSelected,timeFrom,timeTo,codes,limit} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const params = {isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,
            isUndeterminedSelected,timeFrom,timeTo,codes,limit};
        const config = {showFormatter};
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <PartSizeQualificationRateChart componentState={componentState} params={params} chartConfig={config}
                                                onDataLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <PartSizeQualificationRateChart componentState={componentState} params={params} chartConfig={config}
                                                onDataChange={this.handleGetDataSource.bind(this)}/>
            </div>
        )
    }

    handleListenChartMounted(){
        console.log('part');
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleGetDataSource(qualityStatistics){
        const {onDataChange} = this.props;
        const {dataSourceName} = objectUtility.integratedReportComponentData(this.props);
        // const sourceData = {
        //     timeFrom: '',
        //     timeTo: '',
        //     cycles: [{
        //         time: '2017-05-18 34:55:55'
        //     }]
        // };
        const sourceData = [{
            time: '2017-05-18 34:55:55',
            name: '样本信息'
        }];
        if(qualityStatistics){
            let timeFrom,timeTo;
            qualityStatistics.forEach((item,index) => {
                const {beginTime,target} = item || {};
                const {detail} = target || {};
                const {extraAttributes} = detail || {};
                const {week} = extraAttributes || {};
                if(index === 0){
                    timeFrom = beginTime ? DateTime.parse(beginTime).toString() : beginTime;
                }else if(index === qualityStatistics.length - 1){
                    timeTo = beginTime ? DateTime.parse(beginTime).toString() : beginTime;
                }
            });
            sourceData.timeFrom = timeFrom;
            sourceData.timeTo = timeTo;
        }
        onDataChange && onDataChange({
            name: dataSourceName,
            data: sourceData
        });
    }

    handleSelectCurrentComponent() {
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }
}

export default reduxUtility.connectComponent({
    component: PartSizeQualificationRateControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});