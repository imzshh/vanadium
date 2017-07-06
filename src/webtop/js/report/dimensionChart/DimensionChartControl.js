/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import DimensionChart from './DimensionChart';
import {getDimensionChartConfig} from './DimensionChartControlConfig';

class DimensionChartControl extends Component {

    render(){
        const {selected,componentState,dataSource,isMoving,lang} = this.props;
        const formConfig = getDimensionChartConfig(lang);
        const {top,left,dimensionId,timeFrom,timeTo,codes,limit,chartType,DataSourceName,isShowNullValue,statisticParams,
            isShowXLabel,borderColor,borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props,formConfig);
        let defaultStyle = {position: 'absolute',top,left};
        const chartParams = {dimensionId,timeFrom,timeTo,codes,limit,DataSourceName,statisticParams};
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
            <div style={defaultStyle} className={className} onMouseDown={this.handleMoveDimensionChart.bind(this)}
                 onClick={this.handleSelectDimensionChart.bind(this)}>
                <DimensionChart selected={selected} componentState={componentState} chartConfig={chartConfig} params={chartParams} metricSet={metricSet}
                                dataStatus={dataStatus} isMoving={isMoving} onLoaded={this.handleListenDimensionChartMounted.bind(this)}/>
            </div>
        )
    }

    handleListenDimensionChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleMoveDimensionChart(e){
        e = e || window.event;
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectDimensionChart(e){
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
