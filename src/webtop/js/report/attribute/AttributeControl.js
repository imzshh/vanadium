/**
 * Created by benyue.liu on 2017/5/15.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';

class AttributeControl extends Component {

    render() {
        const {zIndex,componentState} = this.props;
        const {top,left,width,height,fontColor=[0,0,0],fontFamily,fontSize,fontItalicChecked,fontWeightChecked,
            deleteLineChecked,underlineChecked,valueSource} = objectUtility.integratedReportComponentData(this.props);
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
        const textClassName = componentState == 'view' ? "v-text-span" : 'v-text-span-edit';
        return <div style={divStyle} onMouseDown={this.handleSelectCurrentAttributeComponent.bind(this)}>
            <span className={textClassName} style={textStyle}>{valueSource}</span>
        </div>
    }

    componentWillMount(){
        this.loadingCount = 1;
    }

    componentDidUpdate(nextProps){
        if(nextProps.pageAttributes != this.props.pageAttributes){
            const {componentState,onLoaded} = this.props;
            if(this.loadingCount && componentState == "export"){
                this.loadingCount = this.loadingCount - 1;
                onLoaded && onLoaded();
            }
        }
    }

    handleSelectCurrentAttributeComponent(){
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }
}

module.exports = AttributeControl;