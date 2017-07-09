/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import TidyDimensionChart from './TidyDimensionChart';
import {getTidyDimensionChartConfig} from './TidyDimensionChartControlConfig';

class DimensionChartControl extends Component {

    render(){
        const {selected,componentState,dataSource,isMoving,lang} = this.props;
        const formConfig = getTidyDimensionChartConfig(lang);
        const {top,left,dimensionId,timeFrom,timeTo,codes,limit,chartType,DataSourceName,isShowNullValue,
            isShowXLabel,borderColor,borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props,formConfig);
        let defaultStyle = {position: 'absolute',top,left};
        const chartParams = {dimensionId,timeFrom,timeTo,codes,limit,DataSourceName};
        const chartConfig = {chartType,isShowNullValue,isShowXLabel,borderColor,borderWidth,borderType};
        let metricSet = null;
        let dataStatus = null;
        if(DataSourceName && dataSource){
            dataSource.forEach(item => {
                const {data,name,status} = item;
                const {dimensions} = data || {};
                if(name == DataSourceName){
                    dataStatus = status;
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
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if(selected){
            className = 'v-primary-border';
        }
        return (
            <div style={defaultStyle} className={className} onMouseDown={this.handleMoveTidyDimensionChart.bind(this)}
                 onClick={this.handleSelectTidyDimensionChart.bind(this)}>
                <TidyDimensionChart componentState={componentState} params={chartParams} chartConfig={chartConfig} metricSet={metricSet} dataStatus={dataStatus}
                                    isMoving={isMoving} selected={selected} onLoaded={this.handleListenDimensionChartMounted.bind(this)}/>
            </div>
        )
    }

    handleListenDimensionChartMounted(){
        const {onComponentLoaded} = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleMoveTidyDimensionChart(e){
        e = e || window.event;
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectTidyDimensionChart(e){
        e = e || window.event;
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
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
