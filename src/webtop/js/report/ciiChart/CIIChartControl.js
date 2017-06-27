/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import CIIChart from './CIIChart';
import {getCIIChartConfig} from './CIIChartControlConfig';

class CIIChartControl extends Component {

    render(){
        const {selected,componentState,isMoving,isZoom,lang} = this.props;
        const formConfig = getCIIChartConfig(lang);
        const {top,left,width,height,partId,timeFrom,timeTo,statisticPeriodType,targetLineValue,
            borderColor,borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props,formConfig);
        let defaultStyle = {
            position: 'absolute',
            top: top,
            left: left,
            width: width,
            height: height,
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
        const params = {partId,timeFrom,timeTo,statisticPeriodType};
        const config = {targetLineValue};
        if(componentState == 'export'){
            return <div style={defaultStyle}>
                <CIIChart componentState={componentState} params={params} chartConfig={config}
                          onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-report-chart" onMouseDown={this.handleMoveCIIChart.bind(this)}
                     onClick={this.handleSelectCIIChart.bind(this)}>
                    <CIIChart componentState={componentState} params={params} chartConfig={config} isMoving={isMoving}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCIIChartComponent(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleMoveCIIChart(e){
        const {onMove,index,component} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectCIIChart(e){
        const {onSelect,index,component} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomCIIChartComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}
export default reduxUtility.connectComponent({
    component: CIIChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
