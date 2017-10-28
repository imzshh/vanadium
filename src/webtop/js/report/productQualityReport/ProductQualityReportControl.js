/**
 * Created by benyue.liu on 2017/5/11.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import ProductQualityControl from './ProductQualityControl';
import {getProductQualityReportConfig} from './ProductQualityReportControlConfig';

class ProductQualityReportControl extends Component {

    render(){
        const {selected,componentState,component,isZoom,lang,dataSource} = this.props;
        const formConfig = getProductQualityReportConfig(lang);
        const {top,left,width,height,timeFrom,timeTo,codes,limit,partId,regionId,dimensionIds,
            borderColor,borderWidth,borderType,title} = objectUtility.integratedReportComponentData(this.props,formConfig);
        const params = {timeFrom,timeTo,codes,limit,partId,regionId};
        const config = {borderColor,borderWidth,borderType};
        let dimensionIdList = [];
        if(dimensionIds){
            dimensionIdList = dimensionIdList.concat(dimensionIds);
        }

        let tableData = null;
        let dataStatus = null;
        dataSource && dataSource.forEach(item => {
            const {data,status,id} = item || {};
            if(component.id == id){
                tableData = data;
                dataStatus = status;
            }
        });

        if(componentState == 'archived'){
            return (
                <ProductQualityControl componentState={componentState} params={params} config={config} dimensionIds={dimensionIdList}
                                       dataSource={tableData} dataStatus={dataStatus} title={title}
                                       onDataRequest={this.handleListenProductQualityDataRequest.bind(this)}
                                       onLoaded={this.handleListenChartMounted.bind(this)}/>
            )
        }

        const defaultStyle = {
            position: 'absolute',
            top,
            left,
            width,
            height
        };

        if(componentState == 'export'){
            return <div style={defaultStyle}>
                <ProductQualityControl componentState={componentState} params={params} config={config} dimensionIds={dimensionIdList}
                                       dataSource={tableData} dataStatus={dataStatus} title={title}
                                       onDataRequest={this.handleListenProductQualityDataRequest.bind(this)}
                                       onLoaded={this.handleListenChartMounted.bind(this)}/>
            </div>
        }

        const zoomClassName = isZoom ? '' : 'v-hide-div';
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if (selected) {
            className = 'v-primary-border';
        }
        
        return (
            <div className={className} style={defaultStyle}>
                <div className="v-report-chart v-overflow-hidden" onMouseDown={this.handleMoveProductQuality.bind(this)}
                     onClick={this.handleSelectProductQuality.bind(this)}>
                    <ProductQualityControl componentState={componentState} params={params} config={config} dimensionIds={dimensionIdList}
                                           dataSource={tableData} dataStatus={dataStatus} title={title}
                                           onFocus={this.handleListenInputFocus.bind(this)}
                                           onBlur={this.handleListenInputBlur.bind(this)}
                                           onChange={this.handleTitleTextChange.bind(this)}
                                           onDataRequest={this.handleListenProductQualityDataRequest.bind(this)}/>
                </div>
                <div className={zoomClassName}>
                    <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomProductQualityComponent(e,'nw',defaultStyle)}></div>
                    <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomProductQualityComponent(e,'n',defaultStyle)}></div>
                    <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomProductQualityComponent(e,'ne',defaultStyle)}></div>
                    <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomProductQualityComponent(e,'w',defaultStyle)}></div>
                    <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomProductQualityComponent(e,'e',defaultStyle)}></div>
                    <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomProductQualityComponent(e,'sw',defaultStyle)}></div>
                    <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomProductQualityComponent(e,'s',defaultStyle)}></div>
                    <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomProductQualityComponent(e,'se',defaultStyle)}></div>
                </div>
            </div>
        )
    }

    handleListenChartMounted(){
        const {onComponentLoaded} = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleTitleTextChange(value){
        const {component,onChange,index} = this.props;
        const {attributes} = component || {};
        let attributesJson = attributes && objectUtility.deepCloneObject(attributes);
        if(attributesJson.title){
            attributesJson.title.value = value;
        }else{
            attributesJson.title = {value};
        }
        const currentComponent = Object.assign({},component,{attributes: attributesJson});
        onChange && onChange(currentComponent,index);
    }

    handleListenProductQualityDataRequest(data,status){
        const {component,onComponentData} = this.props;
        const {id} = component || {};
        onComponentData && onComponentData({id,status,data});
    }

    handleListenInputFocus(e){
        this.isInputState = true;
        const { onInputFocus } = this.props;
        onInputFocus && onInputFocus(e);
    }

    handleListenInputBlur(e){
        this.isInputState = false;
        const { onInputBlur } = this.props;
        onInputBlur && onInputBlur(e);
    }

    handleMoveProductQuality(e) {
        if(this.isInputState){
            return;
        }
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectProductQuality(e) {
        if(this.isInputState){
            return;
        }
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomProductQualityComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: ProductQualityReportControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        
    ]
});