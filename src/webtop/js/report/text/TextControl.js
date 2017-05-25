/**
 * Created by benyue.liu on 2017/4/19.
 */
import React, {Component, PropTypes} from 'react';
import DateTime from '../../utilities/DateTime';
import * as objectUtility from '../../utilities/objectUtility';
import TextAttribute from './TextAttribute';

class TextControl extends Component {

    render() {
        const {componentState,dataSource,selected} = this.props;
        const {top,left,width,height,zIndex,fontColor=[0,0,0],fontFamily,fontSize,fontItalicChecked,text,fontWeightChecked,
            deleteLineChecked,underlineChecked,DataSourceName,DataSourceType,CollectionSelectType,FieldName,ValueType,FormatString} = objectUtility.integratedReportComponentData(this.props);
        let divStyle = {position: 'absolute',top,left,width,height,overflow: 'hidden'};
        if(selected){
            divStyle = Object.assign(divStyle,{zIndex: 100});
        }
        let value = text;
        let data = null;
        if(DataSourceName){
            dataSource && dataSource.forEach(item => {
                if(DataSourceName == item.name){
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
        const params = {fontColor,fontFamily,fontSize,fontItalicChecked,fontWeightChecked,
            deleteLineChecked,underlineChecked,DataSourceName};
        return <div style={divStyle} onMouseDown={this.handleSelectCurrentTextComponent.bind(this)}>
            <TextAttribute componentState={componentState} dataSource={value} params={params} selected={selected}
                           onTextChange={this.handleTextChange.bind(this)}
                           onLoaded={this.handleListenTextComponentLoaded.bind(this)}/>
        </div>
    }

    handleListenTextComponentLoaded(){
        const {componentState,onLoaded} = this.props;
        if(componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    handleTextChange(value){
        const {component,onTextChange,index} = this.props;
        const {attributes} = component || {};
        let list = attributes && [].concat(attributes);
        list && list.forEach(item => {
            if(item.name == 'text'){
                item.value = value;
            }
        });
        const currentComponent = Object.assign({},component,{attributes: list});
        onTextChange && onTextChange(currentComponent,index);
    }

    handleSelectCurrentTextComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

module.exports = TextControl;