/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import DimensionChart from './DimensionChart';

class DimensionChartControl extends Component {

    render(){
        const {selected,componentState,dataSource} = this.props;
        const {top,left,dimensionId,timeFrom,timeTo,codes,limit,chartType,DataSourceName,isShowNullValue,statisticParams,
            isShowXLabel,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,zIndex};
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const chartParams = {dimensionId,timeFrom,timeTo,codes,limit,DataSourceName,statisticParams};
        const chartConfig = {chartType,isShowNullValue,isShowXLabel};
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
        return (
            <div style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <DimensionChart selected={selected} componentState={componentState} chartConfig={chartConfig} params={chartParams} metricSet={metricSet}
                                onLoaded={this.handleListenDimensionChartMounted.bind(this)}/>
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
