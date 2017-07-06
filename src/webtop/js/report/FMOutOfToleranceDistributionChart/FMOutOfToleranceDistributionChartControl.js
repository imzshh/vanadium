/**
 * Created by benyue.liu on 2017/7/5.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import FMOutOfToleranceDistributionChart from './FMOutOfToleranceDistributionChart';
import FMOutOfToleranceDistributionControl from './FMOutOfToleranceDistributionBox';
import {getFMOutOfToleranceDistributionChartConfig} from './FMOutOfToleranceDistributionChartControlConfig';

class FMOutOfToleranceDistributionChartControl extends Component {

    render(){
        const {component,selected,componentState,dataSource,isMoving,isZoom,lang} = this.props;
        const formConfig = getFMOutOfToleranceDistributionChartConfig(lang);
        const {top,left,width,height,showFormatter,partId,regionId,DataSourceName,borderColor,borderWidth,
            borderType} =objectUtility.integratedReportComponentData(this.props,formConfig);
        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width,
            height,
            border: `${borderWidth}px ${borderType} ${borderColor}`
        };
        let zoomClassName = 'v-hide-div';
        let className = componentState != 'view' && 'v-cursor-move';
        if (selected) {
            className = 'v-primary-border';
        }
        if(isZoom){
            zoomClassName = '';
        }
        const params = {partId,regionId,DataSourceName};
        const config = {showFormatter,borderColor,borderWidth,borderType};
        let chartData = null;
        let dataStatus = null;
        if(DataSourceName){
            dataSource && dataSource.forEach(item => {
                const {data,name,status} = item;
                if(name == DataSourceName){
                    dataStatus = status;
                    chartData = data || [];
                }
            });
        }
        if(componentState == 'export'){
            return <div style={defaultStyle}>
                <FMOutOfToleranceDistributionChart componentState={componentState} componentId={component.id} params={params} chartConfig={config}
                                                dataStatus={dataStatus} dataSource={chartData} onDataLoaded={this.handleListenChartMounted.bind(this)}
                                                onDataChange={this.handleGetDataSource.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-report-chart v-position-relative" onMouseDown={this.handleMoveFMOutOfToleranceDistributionChart.bind(this)}
                     onClick={this.handleSelectFMOutOfToleranceDistributionChart.bind(this)}>
                    <FMOutOfToleranceDistributionChart componentState={componentState} params={params} chartConfig={config}
                                                    dataStatus={dataStatus} isMoving={isMoving} dataSource={chartData}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomFMOutOfToleranceDistributionChart(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleGetDataSource(dataSource){
        const {onDataChange} = this.props;
        onDataChange && onDataChange(dataSource);
    }

    handleMoveFMOutOfToleranceDistributionChart(e) {
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectFMOutOfToleranceDistributionChart(e) {
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomFMOutOfToleranceDistributionChart(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: FMOutOfToleranceDistributionChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});