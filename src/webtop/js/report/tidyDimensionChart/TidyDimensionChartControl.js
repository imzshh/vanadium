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
        const {selected,componentState,component,dataSource,isMoving,lang} = this.props;
        const formConfig = getTidyDimensionChartConfig(lang);
        const { top, left, width, height, dimensionId, timeFrom, timeTo, codes, limit, chartType, DataSourceName, isShowNullValue,
            isShowXLabel, borderColor, borderWidth, borderType } = objectUtility.integratedReportComponentData(this.props,formConfig);
        const chartParams = { dimensionId, timeFrom, timeTo, codes, limit };
        const chartConfig = { chartType, isShowNullValue, isShowXLabel, borderColor, borderWidth, borderType, DataSourceName };

        const defaultStyle = {position: 'absolute',top,left};
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if(selected){
            className = 'v-primary-border';
        }

        let metricSet = null;
        let dataStatus = null;
        dataSource && dataSource.forEach(item => {
            const {data,name,status,id} = item;
            if(DataSourceName){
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
            }else{
                if(component.id == id){
                    metricSet = data;
                    dataStatus = status;
                }
            }
        });

        return (
            <div style={defaultStyle} className={className} onMouseDown={this.handleMoveTidyDimensionChart.bind(this)}
                 onClick={this.handleSelectTidyDimensionChart.bind(this)}>
                <TidyDimensionChart componentState={componentState} params={chartParams} chartConfig={chartConfig} dataSource={metricSet}
                                    isMoving={isMoving} selected={selected} dataStatus={dataStatus}
                                    onDataRequest={this.handleListenTidyDimensionChartDataRequest.bind(this)}
                                    onLoaded={this.handleListenDimensionChartMounted.bind(this)}/>
            </div>
        )
    }

    handleListenDimensionChartMounted(){
        const {onComponentLoaded} = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenTidyDimensionChartDataRequest(data,status){
        const {component,onComponentData} = this.props;
        const {id} = component || {};
        onComponentData && onComponentData({id,status,data});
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
        
    ]
});
