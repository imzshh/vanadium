/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import ControlChart from './ControlChart';

class ControlChartControl extends Component {

    render(){
        const {component,selected,componentState} = this.props;
        const {top,left,width,height,dimensionId,limit,timeFrom,timeTo,codes,controlChartModes,
            subGroupCapacity,zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,zIndex};
        let zoomClassName = 'v-hide-div';
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
            zoomClassName = '';
        }
        const className = componentState == 'view' ? 'v-report-component' : 'v-report-component v-cursor-move';
        const controlParams = {dimensionId,limit,timeFrom,timeTo,codes,controlChartModes,subGroupCapacity};
        if(componentState == 'export'){
            return <div className='v-report-component' style={defaultStyle}>
                <ControlChart componentState={componentState} params={controlParams} onLoaded={this.handleListenControlChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-edit-report-component" onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <ControlChart componentState={componentState} params={controlParams}/>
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

    handleSelectCurrentComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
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
