/**
 * Created by benyue.liu on 2017/6/7.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import SkeletonChart from './SkeletonChart';
import {getSkeletonChartConfig} from './SkeletonChartControlConfig';

class SkeletonChartControl extends Component {

    render(){
        const {selected,componentState,isMoving,isZoom,lang} = this.props;
        const formConfig = getSkeletonChartConfig(lang);
        const {top,left,width,height,features,timeFrom,timeTo,limit,codes,axisYAutoRange,axisYMin,axisYMax,
                deviationScaleTimes,axisXAutoRange,axisXMin,axisXMax,borderColor,borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props,formConfig);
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
        if(selected){
            className = 'v-primary-border';
        }
        if(isZoom){
            zoomClassName = '';
        }
        const params = {features,timeFrom,timeTo,limit,codes};
        const chartConfig = {axisYAutoRange,axisYMin,axisYMax,deviationScaleTimes,axisXAutoRange,axisXMin,axisXMax};
        if(componentState == 'export'){
            return <div style={defaultStyle}>
                <SkeletonChart componentState={componentState} params={params} config={chartConfig}
                               onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle} >
                <div className="v-report-chart" onMouseDown={this.handleMoveSkeletonChart.bind(this)} onClick={this.handleSelectSkeletonChart.bind(this)}>
                    <SkeletonChart componentState={componentState} params={params} config={chartConfig} isMoving={isMoving}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSkeletonChartComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSkeletonChartComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSkeletonChartComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSkeletonChartComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSkeletonChartComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSkeletonChartComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSkeletonChartComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSkeletonChartComponent(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleMoveSkeletonChart(e){
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectSkeletonChart(e){
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomSkeletonChartComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});