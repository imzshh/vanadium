/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import HistogramChart from './HistogramChart';


class HistogramChartControl extends Component {

    render() {
        const {selected,componentState,isMoving,isZoom} = this.props;
        const {top,left,width,height,dimensionId,timeFrom,timeTo,codes,limit,
            borderColor=[0,0,0],borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props);
        const borderColorRGB = `rgb(${borderColor[0]},${borderColor[1]},${borderColor[2]})`;
        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width,
            height,
            border: `${borderWidth}px ${borderType} ${borderColorRGB}`
        };
        let zoomClassName = 'v-hide-div';
        let className = componentState != 'view' && 'v-cursor-move';
        if (selected) {
            className = 'v-primary-border';
        }
        if(isZoom){
            zoomClassName = '';
        }
        const params = {dimensionId,timeFrom,timeTo,codes,limit};
        if(componentState == 'export'){
            return <div style={defaultStyle}>
                <HistogramChart componentState={componentState} params={params} onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-report-chart" onMouseDown={this.handleMoveHistogramChart.bind(this)} onClick={this.handleSelectHistogramChart.bind(this)}>
                    <HistogramChart componentState={componentState} params={params} isMoving={isMoving}/>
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