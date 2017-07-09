/**
 * Created by benyue.liu on 2017/4/19.
 */
import React, {Component} from 'react';
import DateTime from '../../utilities/DateTime';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import TextAttribute from './TextAttribute';
import {getTextConfig} from './TextControlConfig';

class TextControl extends Component {

    render() {
        const {componentState,dataSource,selected,component,isZoom,lang} = this.props;
        const formConfig = getTextConfig(lang);
        const {attributes} = component;
        const {top,left,width,height,fontColor,fontFamily,fontSize,fontItalicChecked,text,fontWeightChecked,deleteLineChecked,textBackgroundColor,borderColor,borderWidth,borderType,
            underlineChecked,DataSourceName,DataSourceType,CollectionSelectType,FieldName,ValueType,FormatString,horizontalAlignment} = objectUtility.integratedReportComponentData(this.props,formConfig);
        const divStyle = {
            position: 'absolute',
            top,
            left,
            width,
            height,
        };
        let zoomClassName = 'v-hide-div';
        if(isZoom){
            zoomClassName = '';
        }
        let disabled = false;
        const textAttribute = attributes && attributes.text;
        if(textAttribute){
            const {valueSource} = textAttribute;
            if(valueSource && valueSource != 'specified'){
                disabled = true;
            }
        }
        let value = text;
        let data = null;
        let dataStatus = null;
        if(DataSourceName){
            disabled = true;
            dataSource && dataSource.forEach(item => {
                if(DataSourceName == item.name){
                    dataStatus = item.status;
                    data = item.data;
                }
            });
        }
        if(data && DataSourceType){
            if(DataSourceType == 'Object'){
                FieldName && (value = data[FieldName]);
            }else if(DataSourceType == 'Collection' && CollectionSelectType){
                let collectionItem = null;
                if(CollectionSelectType == 'First'){
                    collectionItem = data[0];
                }else if(CollectionSelectType == 'Last'){
                    collectionItem = data[data.length - 1];
                }
                if(collectionItem && FieldName){
                    value = collectionItem[FieldName];
                    if(ValueType == 'dateTime' && value){
                        let format = FormatString || null;
                        value = DateTime.parse(value).toString(format);
                    }
                }
            }
        }
        let className = componentState != 'view' && 'v-normal-border v-cursor-move';
        if(selected){
            className = 'v-primary-border';
        }
        const params = {fontColor,fontFamily,fontSize,fontItalicChecked,fontWeightChecked,horizontalAlignment,
            deleteLineChecked,underlineChecked,DataSourceName,textBackgroundColor,borderColor,borderWidth,borderType};
        return <div style={divStyle} className={className}>
            <div className="v-background-color-white v-report-chart v-overflow-hidden"
                 onMouseDown={this.handleMoveTextComponent.bind(this)} onClick={this.handleSelectTextComponent.bind(this)}>
                <TextAttribute componentState={componentState} dataSource={value} params={params} selected={selected}
                               dataStatus={dataStatus} disabled={disabled} onTextChange={this.handleTextChange.bind(this)}
                               onLoaded={this.handleListenTextComponentLoaded.bind(this)}/>
            </div>
            <div className={zoomClassName}>
                <div className="v-zoom-nw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTextComponent(e,'nw',divStyle)}></div>
                <div className="v-zoom-n-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTextComponent(e,'n',divStyle)}></div>
                <div className="v-zoom-ne-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTextComponent(e,'ne',divStyle)}></div>
                <div className="v-zoom-w-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTextComponent(e,'w',divStyle)}></div>
                <div className="v-zoom-e-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTextComponent(e,'e',divStyle)}></div>
                <div className="v-zoom-sw-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTextComponent(e,'sw',divStyle)}></div>
                <div className="v-zoom-s-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTextComponent(e,'s',divStyle)}></div>
                <div className="v-zoom-se-resize v-report-zoom-pointer" onMouseDown={(e) => this.handleZoomTextComponent(e,'se',divStyle)}></div>
            </div>
        </div>
    }

    handleListenTextComponentLoaded(){
        const {onComponentLoaded} = this.props;
        onComponentLoaded && onComponentLoaded();
    }

    handleTextChange(value){
        const {component,onTextChange,index} = this.props;
        const {attributes} = component || {};
        let attributesJson = attributes && Object.assign({},attributes);
        if(attributesJson.text){
            attributesJson.text.value = value;
        }
        const currentComponent = Object.assign({},component,{attributes: attributesJson});
        onTextChange && onTextChange(currentComponent,index);
    }

    handleMoveTextComponent(e){
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectTextComponent(e){
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomTextComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: TextControl,
    stateProps: [
        'lang'
    ],
    actionProps: [

    ]
});