/**
 * Created by benyue.liu on 2017/6/7.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import SkeletonChart from './SkeletonChart';

class SkeletonChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,zIndex,features,timeFrom,timeTo,limit,codes,axisYAutoRange,axisYMin,axisYMax,
                imageData,deviationScaleTimes,axisXAutoRange,axisXMin,axisXMax} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        const imageStyle = {position: 'absolute',top:0,left:0,width,height};
        let zoomClassName = 'v-hide-div';
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
            zoomClassName = '';
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        const params = {features,timeFrom,timeTo,limit,codes};
        const chartConfig = {axisYAutoRange,axisYMin,axisYMax,deviationScaleTimes,axisXAutoRange,axisXMin,axisXMax};
        if(componentState == 'export'){
            return <div className='v-report-component' style={defaultStyle}>
                {
                    imageData && <img src={imageData} alt=" " width={defaultStyle.width} style={imageStyle}
                                     height={defaultStyle.height} className="v-report-image"/>
                }
                <SkeletonChart componentState={componentState} params={params} config={chartConfig}
                               onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle} >
                {
                    imageData && <img src={imageData} alt=" " width={defaultStyle.width} style={imageStyle}
                                      height={defaultStyle.height} className="v-report-image"/>
                }
                <div className="v-report-chart" onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <SkeletonChart componentState={componentState} params={params} config={chartConfig}/>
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

    handleSelectCurrentComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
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