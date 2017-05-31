/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import SixSigmaChart from './SixSigmaChart';

class SixSigmaChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,zIndex,partId,timeFrom,timeTo,periodType,reportDurationType,directionSelected,
            reportStatType,spec,reject,showFormatter} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        let zoomClassName = 'v-hide-div';
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
            zoomClassName = '';
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        const sixSigmaParams = {partId,timeFrom,timeTo,periodType,reportDurationType,directionSelected,
            reportStatType,spec,reject};
        const chartConfig = {showFormatter};
        if(componentState == 'export'){
            return <div className='v-report-component' style={defaultStyle}>
                <SixSigmaChart componentState={componentState} params={sixSigmaParams} chartConfig={chartConfig}
                               onLoaded={this.handleListenSixSigmaChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-edit-report-component" onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <SixSigmaChart componentState={componentState} params={sixSigmaParams} chartConfig={chartConfig}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomSixSigmaChartComponent(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenSixSigmaChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }

    handleZoomSixSigmaChartComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}
export default reduxUtility.connectComponent({
    component: SixSigmaChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});