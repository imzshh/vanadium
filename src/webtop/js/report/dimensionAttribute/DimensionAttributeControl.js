/**
 * Created by benyue.liu on 2017/5/19.
 */
import React, {Component} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import DimensionAttributeTable from './DimensionAttributeTable';
import {getDimensionAttributeConfig} from './DimensionAttributeControlConfig';

class DimensionAttributeControl extends Component {

    render() {
        const {selected,dataSource,pageSetting,componentState,isZoom,lang} = this.props;
        const formConfig = getDimensionAttributeConfig(lang);
        const {total,pageNum} = pageSetting || {};
        const {top,left,width,imageData = '',DataSourceName,modelName,plantName,operator,client,borderColor,borderWidth,
                borderType} = objectUtility.integratedReportComponentData(this.props,formConfig);
        const params = {imageData,DataSourceName,modelName,plantName,total,pageNum,operator,client};
        const config = {borderColor,borderWidth,borderType};

        let tableData = null;
        let dataStatus = null;
        if(DataSourceName){
            dataSource && dataSource.forEach(item => {
                if(DataSourceName == item.name){
                    dataStatus = item.status;
                    tableData = item.data || {};
                }
            });
        }

        if(componentState  == "archived"){
            return (
                <DimensionAttributeTable componentState={componentState} params={params} dataSource={tableData} config={config} selected={selected}
                                         dataStatus={dataStatus} onLoaded={this.handleListenAttributeTableLoaded.bind(this)}
                                         onUpLoadImage={this.handleListenImageLoad.bind(this)}/>
            )
        }

        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            height: width * (1/15.5),
            width
        };

        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if(selected){
            className = 'v-primary-border';
        }
        const zoomClassName = isZoom ? "" : "v-hide-div";

        if(componentState == "export"){
            return (
                <div style={defaultStyle} className={className}>
                    <DimensionAttributeTable componentState={componentState} params={params} dataSource={tableData} config={config} selected={selected}
                                         dataStatus={dataStatus} onLoaded={this.handleListenAttributeTableLoaded.bind(this)}
                                         onUpLoadImage={this.handleListenImageLoad.bind(this)}/>
                </div>
            )
        }

        return <div style={defaultStyle} className={className}>
            <div className="v-report-chart v-overflow-hidden" onMouseDown={this.handleMoveDimensionAttribute.bind(this)}
                 onClick={this.handleSelectDimensionAttribute.bind(this)}>
                <DimensionAttributeTable componentState={componentState} params={params} dataSource={tableData} config={config} selected={selected}
                                         dataStatus={dataStatus} onLoaded={this.handleListenAttributeTableLoaded.bind(this)}
                                         onUpLoadImage={this.handleListenImageLoad.bind(this)}/>
            </div>
            <div className={zoomClassName}>
                <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomDimensionAttributeComponent(e,'w',defaultStyle)}></div>
                <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomDimensionAttributeComponent(e,'e',defaultStyle)}></div>
            </div>
        </div>
    }

    handleListenAttributeTableLoaded(){
        const {onComponentLoaded} = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleListenImageLoad(data){
        const {onChange,component,index} = this.props;
        const {attributes} = component || {};
        const {imgData} = data || {};
        let attributesJson = attributes && Object.assign({},attributes);
        if(attributesJson.imageData){
            attributesJson.imageData.value = imgData;
        }
        const currentComponent = Object.assign({},component,{attributes: attributesJson});
        onChange && onChange(currentComponent,index);
    }

    handleMoveDimensionAttribute(e){
        e = e || window.event;
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectDimensionAttribute(e){
        e = e || window.event;
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomDimensionAttributeComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: DimensionAttributeControl,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        
    ]
});