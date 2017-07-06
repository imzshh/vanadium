/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import ControlChart from './ControlChart';
import {getControlChartConfig} from './ControlChartControlConfig';

class ControlChartControl extends Component {

    render(){
        const {selected,componentState,isMoving,isZoom,lang} = this.props;
        const formConfig = getControlChartConfig(lang);
        const {top,left,width,height,dimensionId,limit,timeFrom,timeTo,codes,controlChartModes,
            subGroupCapacity,borderColor,borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props,formConfig);
        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width,
            height
        };
        let zoomClassName = 'v-hide-div';
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if(selected){
            className = 'v-primary-border';
        }
        if(isZoom){
            zoomClassName = '';
        }
        const controlParams = {dimensionId,limit,timeFrom,timeTo,codes,controlChartModes,subGroupCapacity};
        const config = {borderColor,borderWidth,borderType};
        if(componentState == 'export'){
            return <div style={defaultStyle}>
                <ControlChart componentState={componentState} params={controlParams} config={config}
                              onLoaded={this.handleListenControlChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-report-chart" onMouseDown={this.handleMoveControlChart.bind(this)}
                     onClick={this.handleSelectControlChart.bind(this)}>
                    <ControlChart componentState={componentState} params={controlParams} isMoving={isMoving} config={config} />
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomControlComponent(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenControlChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleMoveControlChart(e){
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectControlChart(e){
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomControlComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}
export default reduxUtility.connectComponent({
    component: ControlChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
