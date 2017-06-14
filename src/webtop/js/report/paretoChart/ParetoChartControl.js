/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import ParetoChart from './ParetoChart';

class ParetoChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,partId,timeFrom,timeTo,codes,limit,orderByDesc,displayLine,statType,
            avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,ppLine,ppkLine,specLine,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        let zoomClassName = 'v-hide-div';
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
            zoomClassName = '';
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        const paretoParams = {partId,timeFrom,timeTo,codes,limit,orderByDesc,statType,};
        const paretoChartConfig = {displayLine,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,ppLine,ppkLine,specLine};
        if(componentState == 'export'){
            return <div className='v-report-component' style={defaultStyle}>
                <ParetoChart componentState={componentState} params={paretoParams} chartConfig={paretoChartConfig} onLoaded={this.handleListenParetoChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-report-chart" onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <ParetoChart componentState={componentState} params={paretoParams} chartConfig={paretoChartConfig}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomParetoChartComponent(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenParetoChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }

    handleZoomParetoChartComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}
export default reduxUtility.connectComponent({
    component: ParetoChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});