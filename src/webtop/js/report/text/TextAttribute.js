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
        const {fontColor=[0,0,0],fontFamily,fontSize,fontItalicChecked,fontWeightChecked,horizontalAlignment,
            deleteLineChecked,underlineChecked,DataSourceName,textBackgroundColor=[255,255,255],borderColor=[0,0,0],borderWidth,borderType} = params;
        const borderColorRGB = `rgb(${borderColor[0]},${borderColor[1]},${borderColor[2]})`;
        let textStyle = {
            color: `rgb(${fontColor[0]},${fontColor[1]},${fontColor[2]})`,
            fontFamily: fontFamily || 'normal',
            fontStyle: 'normal',
            fontSize: fontSize || 12,
            textAlign: horizontalAlignment || 'left',
            backgroundColor: `rgb(${textBackgroundColor[0]},${textBackgroundColor[1]},${textBackgroundColor[2]})`,
            border: `${borderWidth}px ${borderType} ${borderColorRGB}`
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
        const {dataSource,componentState,onLoaded} = this.props;
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName){
            if(dataSource){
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
        const {params,dataSource} = nextProps;
        if(dataSource != this.props.dataSource){
            this.setState({
                textValue: dataSource
            });
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {params,componentState,onLoaded} = this.props;
        const {textValue} = this.state;
        const {DataSourceName} = params || {};
        if(DataSourceName){
            if(textValue != nextState.textValue && componentState == 'export'){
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