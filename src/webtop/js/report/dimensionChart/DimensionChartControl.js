/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import DimensionChart from './DimensionChart';

class DimensionChartControl extends Component {

    render(){
        const {zIndex,componentState} = this.props;
        const {controlType,top,left,dimensionId,timeFrom,timeTo,limit,chartType,isShowNullValue} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left};
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const chartParams = {dimensionId,timeFrom,timeTo,limit};
        const chartConfig = {chartType,isShowNullValue};
        if(controlType != 'two'){
            return (
                <div style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <DimensionChart componentState={componentState} params={chartParams} chartConfig={chartConfig}
                                    onLoaded={this.handleListenDimensionChartMounted.bind(this)}/>
                </div>
            )
        }
        return (
            <div style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <DimensionChart componentState={componentState} chartConfig={chartConfig} params={chartParams}/>
            </div>
        )
    }

    handleListenDimensionChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(){
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }
}
export default reduxUtility.connectComponent({
    component: DimensionChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
