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
        const {top,left,width,imageData = '',DataSourceName,modelName,plantName,borderColor,borderWidth,borderType} = objectUtility.integratedReportComponentData(this.props,formConfig);
        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width
        };
        let zoomClassName = "v-hide-div";
        if(isZoom){
            zoomClassName = "";
        }
        const params = {imageData,DataSourceName,modelName,plantName,total,pageNum};
        const config = {borderColor,borderWidth,borderType};
        let data = null;
        let dataStatus = null;
        if(DataSourceName){
            dataSource && dataSource.forEach(item => {
                if(DataSourceName == item.name){
                    dataStatus = item.status;
                    data = item.data || {};
                }
            });
        }
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if(selected){
            className = 'v-primary-border';
        }
        return <div style={defaultStyle} className={className}>
            <div className="v-report-chart v-overflow-hidden" onMouseDown={this.handleMoveDimensionAttribute.bind(this)}
                 onClick={this.handleSelectDimensionAttribute.bind(this)}>
                <DimensionAttributeTable componentState={componentState} params={params} dataSource={data} config={config} selected={selected}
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
        const {onLoaded} = this.props;
        onLoaded && onLoaded();
    }

    handleListenImageLoad(data){
        const {onUpLoadImage,component,index} = this.props;
        const {attributes} = component || {};
        const {imgData} = data || {};
        let attributesJson = attributes && Object.assign({},attributes);
        if(attributesJson.imageData){
            attributesJson.imageData.value = imgData;
        }
        const currentComponent = Object.assign({},component,{attributes: attributesJson});
        onUpLoadImage && onUpLoadImage(currentComponent,index);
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
        'setError'
    ]
});