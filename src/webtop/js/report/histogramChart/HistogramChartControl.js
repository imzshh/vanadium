/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import HistogramChart from './HistogramChart';
import {getHistogramChartConfig} from './HistogramChartControlConfig';

class HistogramChartControl extends Component {

    render() {
        const {selected,componentState,isMoving,isZoom,lang} = this.props;
        const formConfig = getHistogramChartConfig(lang);
        const {top,left,width,height,dimensionId,timeFrom,timeTo,codes,limit,
            borderColor,borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props,formConfig);
        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width,
            height
        };
        let zoomClassName = 'v-hide-div';
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if (selected) {
            className = 'v-primary-border';
        }
        if(isZoom){
            zoomClassName = '';
        }
        const params = {dimensionId,timeFrom,timeTo,codes,limit};
        const config = {borderColor,borderWidth,borderType};
        if(componentState == 'export'){
            return <div style={defaultStyle}>
                <HistogramChart componentState={componentState} params={params} config={config}
                                onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-report-chart" onMouseDown={this.handleMoveHistogramChart.bind(this)} onClick={this.handleSelectHistogramChart.bind(this)}>
                    <HistogramChart componentState={componentState} params={params} isMoving={isMoving} config={config}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomHistogramComponent(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleMoveHistogramChart(e) {
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectHistogramChart(e) {
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomHistogramComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: HistogramChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});