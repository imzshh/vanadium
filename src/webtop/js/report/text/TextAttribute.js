/**
 * Created by benyue.liu on 2017/5/25.
 */
import React, {Component} from 'react';
import {Input} from 'antd';

class TextAttribute extends Component {

    constructor(props){
        super(props);
        this.state = {
            textValue: props.dataSource
        }
    }

    render() {
        const {componentState,params,selected,disabled} = this.props;
        const {textValue} = this.state;
        const {fontColor,fontFamily,fontSize,fontItalicChecked,fontWeightChecked,horizontalAlignment,
            deleteLineChecked,underlineChecked,DataSourceName,textBackgroundColor,borderColor,borderWidth,borderType} = params;
        let textStyle = {
            color: fontColor,
            fontFamily: fontFamily || 'normal',
            fontStyle: 'normal',
            fontSize: fontSize || 12,
            textAlign: horizontalAlignment || 'left',
            backgroundColor: textBackgroundColor,
            border: `${borderWidth}px ${borderType} ${borderColor}`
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
        if(componentState != 'view' && componentState != 'export'){
            if(selected){
                if(disabled){
                    return <span className="v-text-span-edit v-primary-border" style={textStyle}>{textValue}</span>;
                }
                return <Input type="textarea" value={textValue || ''} style={textStyle} className="v-text-input v-primary-border"
                              onChange={this.handleTextChange.bind(this)}/>;
            }
            return <span className="v-text-span-edit" style={textStyle}>{textValue}</span>;
        }
        return <span className="v-text-span" style={textStyle}>{textValue}</span>;
    }

    componentDidMount(){
        const {dataStatus,componentState,onLoaded} = this.props;
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName){
            if(dataStatus != null && dataStatus != 100){
                if(componentState == "export"){
                    onLoaded && onLoaded();
                }
            }
        }else{
            if(componentState == "export"){
                onLoaded && onLoaded();
            }
        }
    }

    componentWillReceiveProps(nextProps,nextState){
        const {dataSource} = nextProps;
        if(dataSource != this.props.dataSource){
            this.setState({
                textValue: dataSource
            });
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {params,componentState,onLoaded,dataStatus} = this.props;
        const {DataSourceName} = params || {};
        if(DataSourceName){
            if(dataStatus != nextProps.dataStatus && dataStatus!= 100 && componentState == 'export'){
                onLoaded && onLoaded();
            }
        }
    }

    handleTextChange(e){
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        let value = e.target.value;
        this.setState({
            textValue: value
        },() => {
            const {onTextChange} = this.props;
            onTextChange(value);
        });
    }
}

module.exports = TextAttribute;