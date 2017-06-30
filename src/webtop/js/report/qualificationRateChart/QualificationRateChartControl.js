/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import QualificationRateChart from './QualificationRateChart';
import {getQualificationRateChartConfig} from './QualificationRateChartControlConfig';

class QualificationRateChartControl extends Component {

    render() {
        const {selected,componentState,isZoom,lang} = this.props;
        const formConfig = getQualificationRateChartConfig(lang);
        const {top,left,width,height,partId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,beginTime,reportDurationType,
            timeFrom,timeTo,codes,limit,showFormatter,borderColor,borderWidth,borderType,reportGroupType} = objectUtility.integratedReportComponentData(this.props,formConfig);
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
        const passRateParams = {partId,isTrendSelected,isSpecSelected,isRejectSelected,isUndeterminedSelected,
            timeFrom,timeTo,codes,limit,reportGroupType,beginTime,reportDurationType};
        const chartConfig = {showFormatter,borderColor,borderWidth,borderType};
        if(componentState == 'export'){
            return <div style={defaultStyle}>
                <QualificationRateChart componentState={componentState} params={passRateParams} chartConfig={chartConfig}
                                        onLoaded={this.handleListenPassRateChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-report-chart" onMouseDown={this.handleMoveQualificationRateChart.bind(this)} onClick={this.handleSelectQualificationRateChart.bind(this)}>
                    <QualificationRateChart componentState={componentState} params={passRateParams} chartConfig={chartConfig}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPassRateComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPassRateComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPassRateComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPassRateComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPassRateComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPassRateComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPassRateComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPassRateComponent(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenPassRateChartMounted(){
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleMoveQualificationRateChart(e) {
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectQualificationRateChart(e) {
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomPassRateComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: QualificationRateChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});