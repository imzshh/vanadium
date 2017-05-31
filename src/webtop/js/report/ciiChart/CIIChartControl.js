/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import CIIChart from './CIIChart';

class CIIChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,partId,timeFrom,timeTo,statisticPeriodType,targetLineValue,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {
            position: 'absolute',
            top: top,
            left: left,
            width: width,
            height: height,
            zIndex: zIndex
        };
        let zoomClassName = 'v-hide-div';
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
            zoomClassName = '';
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        const params = {partId,timeFrom,timeTo,statisticPeriodType};
        const config = {targetLineValue};
        if(componentState == 'export'){
            return <div className='v-report-component' style={defaultStyle}>
                <CIIChart componentState={componentState} params={params} chartConfig={config}
                          onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-edit-report-component" onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <CIIChart componentState={componentState} params={params} chartConfig={config}/>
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

    handleSelectCurrentComponent(e){
        const {onSet,index,component} = this.props;
        onSet && onSet(e,component,index);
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
