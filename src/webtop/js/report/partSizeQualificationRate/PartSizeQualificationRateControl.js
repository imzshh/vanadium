/**
 * Created by benyue.liu on 2017/5/10.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import PartSizeQualificationRateChart from './PartSizeQualificationRateChart';
import {getPartSizeQualificationRateChartConfig} from './PartSizeQualificationRateControlConfig';

class PartSizeQualificationRateControl extends Component {

    render() {
        const {component,selected,componentState,dataSource,isMoving,isZoom,lang} = this.props;
        const formConfig = getPartSizeQualificationRateChartConfig(lang);
        const {top,left,width,height,showFormatter,isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,chartTitle,
            isUndeterminedSelected,timeFrom,timeTo,codes,limit,DataSourceName,borderColor,borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props,formConfig);
        const params = {isTrendSelected,isSpecSelected,isRejectSelected,partId,regionId,
            isUndeterminedSelected,timeFrom,timeTo,codes,limit};
        const config = {showFormatter,borderColor,borderWidth,borderType,DataSourceName};

        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width,
            height
        };
        const zoomClassName = isZoom ? '' : 'v-hide-div';
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if (selected) {
            className = 'v-primary-border';
        }

        let qualificationRateData = null;
        let dataStatus = null;
        dataSource && dataSource.forEach(item => {
            const {data,name,status,id} = item;
            if(DataSourceName){
                if(name == DataSourceName){
                    dataStatus = status;
                    qualificationRateData = data || [];
                }
            }else{
                if(component.id == id){
                    qualificationRateData = data;
                    dataStatus = status;
                }
            }
        });

        if(componentState == 'export'){
            return <div style={defaultStyle}>
                <PartSizeQualificationRateChart componentState={componentState} componentId={component.id} params={params} chartConfig={config}
                                                dataStatus={dataStatus} dataSource={qualificationRateData} title={chartTitle}
                                                onDataRequest={this.handleListenFMPassOfRateDataRequest.bind(this)}
                                                onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-report-chart" onMouseDown={this.handleMovePartSizeQualificationRateChart.bind(this)}
                     onClick={this.handleSelectPartSizeQualificationRateChart.bind(this)}>
                    <PartSizeQualificationRateChart componentState={componentState} params={params} chartConfig={config}
                                                    dataStatus={dataStatus} isMoving={isMoving} dataSource={qualificationRateData}
                                                    title={chartTitle} onChange={this.handleTextChange.bind(this)}
                                                    onDataRequest={this.handleListenFMPassOfRateDataRequest.bind(this)}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomPartSizePassRateComponent(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onComponentLoaded} = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenFMPassOfRateDataRequest(data,status){
        const {component,onComponentData} = this.props;
        const {id} = component || {};
        onComponentData && onComponentData({id,status,data});
    }

    handleTextChange(value){
        const {component,onChange,index} = this.props;
        const {attributes} = component || {};
        let attributesJson = attributes && Object.assign({},attributes);
        if(attributesJson.chartTitle){
            attributesJson.chartTitle.value = value;
        }else{
            attributesJson.chartTitle = {value};
        }
        const currentComponent = Object.assign({},component,{attributes: attributesJson});
        console.log(11212,currentComponent);
        onChange && onChange(currentComponent,index);
    }

    handleMovePartSizeQualificationRateChart(e) {
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectPartSizeQualificationRateChart(e) {
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomPartSizePassRateComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: PartSizeQualificationRateControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        
    ]
});