/**
 * Created by benyue.liu on 2017/5/15.
 */
import React, {Component, PropTypes} from 'react';
import DateTime from '../../utilities/DateTime';
import * as objectUtility from '../../utilities/objectUtility';

class AttributeControl extends Component {

    render() {
        const {zIndex,componentState,dataSource} = this.props;
        const {top,left,width,height,fontColor=[0,0,0],fontFamily,fontSize,fontItalicChecked,fontWeightChecked,
            deleteLineChecked,underlineChecked,DataSourceName,DataSourceType,CollectionSelectType,FieldName,ValueType,FormatString} = objectUtility.integratedReportComponentData(this.props);
        let divStyle = {position: 'absolute',top,left,width,height,overflow: 'hidden'};
        if(zIndex){
            divStyle = Object.assign(divStyle,{zIndex: zIndex});
        }
        let textStyle = {
            color: `rgb(${fontColor[0]},${fontColor[1]},${fontColor[2]})`,
            fontFamily: fontFamily || 'normal',
            fontStyle: 'normal',
            fontSize: fontSize || 12
        };
        if(fontItalicChecked){
            textStyle.fontStyle = 'italic';
        }
        if(fontWeightChecked){
            textStyle.fontWeight = 'bold';
        }
        if(deleteLineChecked && underlineChecked){
            textStyle.textDecoration = 'line-through underline';
        }else{
            if(deleteLineChecked){
                textStyle.textDecoration = 'line-through';
            }
            if(underlineChecked){
                textStyle.textDecoration = 'underline';
            }
        }
        let value = '';
        let data = null;
        dataSource && dataSource.forEach(item => {
            if(DataSourceName == item.name){
                data = item.data;
            }
        });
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
        const textClassName = componentState == 'view' || componentState == 'export' ? "v-text-span" : 'v-text-span-edit';
        return <div style={divStyle} onMouseDown={this.handleSelectCurrentAttributeComponent.bind(this)}>
            <span className={textClassName} style={textStyle}>{value}</span>
        </div>
    }

    componentWillMount(){
        this.loadingCount = 1;
    }

    componentDidMount(){
        const {componentState,onLoaded} = this.props;
        const {FieldName} = objectUtility.integratedReportComponentData(this.props);
        if(!FieldName && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentDidUpdate(nextProps){
        if(nextProps.dataSource != this.props.dataSource){
            const {componentState,onLoaded} = this.props;
            if(this.loadingCount && componentState == "export"){
                this.loadingCount = this.loadingCount - 1;
                if(this.loadingCount == 0){
                    onLoaded && onLoaded();
                }
            }
        }
    }

    handleSelectCurrentAttributeComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

module.exports = AttributeControl;