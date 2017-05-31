/**
 * Created by benyue.liu on 2017/4/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import CpOrPpChart from './CpOrPpChart';

class CpOrPpChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,partId,timeFrom,timeTo,periodType,reportDurationType,directionSelected,
            reportStatType,spec,reject,showFormatter,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        let zoomClassName = 'v-hide-div';
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
            zoomClassName = '';
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        const cpOrPpParams = {partId,timeFrom,timeTo,periodType,reportDurationType,directionSelected,
            reportStatType,spec,reject};
        const chartConfig = {showFormatter};
        if(componentState == 'export'){
            return <div className='v-report-component' style={defaultStyle}>
                <CpOrPpChart componentState={componentState} params={cpOrPpParams} chartConfig={chartConfig}
                             onLoaded={this.handleListenCpOrPpChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-edit-report-component" onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <CpOrPpChart componentState={componentState} params={cpOrPpParams} chartConfig={chartConfig}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomCpOrPpComponent(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenCpOrPpChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleSelectCurrentComponent(e){
        const {component,index,onSet} = this.props;
        onSet && onSet(e,component,index);
    }

    handleZoomCpOrPpComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}
export default reduxUtility.connectComponent({
    component: CpOrPpChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
