/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import DimensionChart from './DimensionChart';

class DimensionChartControl extends Component {

    render(){
        const {selected,componentState,dataSource} = this.props;
        const {controlType,top,left,dimensionId,timeFrom,timeTo,limit,chartType,DataSourceName,isShowNullValue,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,zIndex};
        let controlClassName = '';
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
            controlClassName = "v-dimension-chart-control-move";
        }
        const chartParams = {dimensionId,timeFrom,timeTo,limit,DataSourceName};
        const chartConfig = {chartType,isShowNullValue};
        let metricSet = null;
        if(DataSourceName && dataSource){
            dataSource.forEach(item => {
                const {data,name} = item;
                const {dimensions} = data || {};
                if(name == DataSourceName){
                    let dimensionsList = [];
                    dimensions && dimensions.forEach(dimension => {
                        if(dimension.id == dimensionId){
                            dimensionsList.push(dimension);
                        }
                    });
                    metricSet = {dimensions:dimensionsList};
                }
            });
        }
        if(controlType != 'two'){
            return (
                <div className={controlClassName} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <DimensionChart componentState={componentState} params={chartParams} chartConfig={chartConfig} metricSet={metricSet}
                                    onLoaded={this.handleListenDimensionChartMounted.bind(this)}/>
                </div>
            )
        }
        return (
            <div className={controlClassName} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <DimensionChart componentState={componentState} chartConfig={chartConfig} params={chartParams} metricSet={metricSet}/>
            </div>
        )
    }

    handleListenDimensionChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e){
        e = e || window.event;
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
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
