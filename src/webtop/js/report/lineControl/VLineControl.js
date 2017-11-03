import React, {Component} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as typeUtility from '../../utilities/typeUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import {getVLineConfig} from './VLineControlConfig';

class VLineControl extends Component {

    render() {
        const {selected,isZoom,lang,componentState} = this.props;

        if(componentState == "archived"){
            return null;
        }

        const formConfig = getVLineConfig(lang);
        let {beginX,beginY,endX,endY,lineWidth=2,lineType,lineColor} = objectUtility.integratedReportComponentData(this.props,formConfig);
        
        const componentStyle = {beginX,beginY,endX,endY};
        let zoomClassName = 'v-hide-div';
        let linePointClassName = 'v-line-pointer';
        if(isZoom){
            zoomClassName = '';
            linePointClassName = 'v-hide-div';
        }
        const leftStyle = {
            left: -4,
            top: '50%',
            marginTop: -4
        };
        const rightStyle = {
            right: -4,
            top: '50%',
            marginTop: -4
        };
        const lineRightPointStyle = {
            right: -4,
            top: '50%',
            marginTop: -4
        };

        let lineLength = 0;
        let top = beginY;
        let left = beginX;
        let yDiff = endY - beginY;
        let xDiff = endX - beginX;

        if(this.zoomPointType == 'left'){
            top = endY;
            left = endX;
            yDiff = beginY - endY;
            xDiff = beginX - endX;
        }

        if(yDiff){
            lineLength = xDiff ? Math.sqrt(yDiff * yDiff + xDiff * xDiff) : Math.abs(yDiff);
        }else{
            lineLength = Math.abs(xDiff);
        }

        const lineStyle = {
            position: 'absolute',
            top: top,
            left: left,
            cursor: 'pointer',
            backgroundColor: lineColor,
            height: lineWidth,
            width: lineLength,
            transformOrigin: `0 0`
        };

        let angle = null;
        if(yDiff == 0){
            if(xDiff >= 0){
                angle = 0;
            }else{
                angle = 180;
            }
        }else if(yDiff > 0){
            if(xDiff >= 0){
                lineLength && (angle = Math.acos(Math.sqrt(xDiff/lineLength)) * 180 / Math.PI);
            }else{
                angle = Math.acos(Math.sqrt(yDiff/lineLength)) * 180 / Math.PI + 90;
            }
        }else if(yDiff < 0){
            if(xDiff >= 0){
                lineLength && (angle = -Math.acos(Math.sqrt(xDiff/lineLength)) * 180 / Math.PI);
            }else{
                angle = -Math.acos(Math.sqrt(Math.abs(yDiff)/lineLength)) * 180 / Math.PI - 90;
            }
        }

        if(typeUtility.isNumber(angle)){
            lineStyle.transform = `rotate(${angle}deg)`;
        }

        if(selected && !isZoom){
            lineStyle.backgroundColor = '#28489e';
            lineRightPointStyle.backgroundColor = '#28489e';
        }
        if(lineType == 'dashed'){
            lineStyle.strokeDasharray = "5,5";
        }

        const lineAfter = {
            position: 'absolute',
            top: - 5,
            left: 4,
            right: 4,
            bottom: -5,
            zIndex: 1,
            cursor: 'pointer',
            backgroundColor: 'transparent',
        }

        return (
            <div style={lineStyle} onMouseDown={this.handleMoveLine.bind(this)} onClick={this.handleSelectLine.bind(this)}>
                {
                    componentState != 'export' ? <div style={lineAfter}
                        onMouseDown={this.handleMoveLine.bind(this)} onClick={this.handleSelectLine.bind(this)}/> : []
                }
                <div className={linePointClassName} style={lineRightPointStyle} onClick={this.handleSelectLine.bind(this)}></div>
                <div className={zoomClassName}>
                    <div className="v-zoom-line-resize v-report-zoom-pointer" style={leftStyle}
                        onMouseDown={(e) => this.handleZoomLineComponent(e,'left',componentStyle)}></div>
                    <div className="v-zoom-line-resize v-report-zoom-pointer" style={rightStyle}
                        onMouseDown={(e) => this.handleZoomLineComponent(e,'right',componentStyle)}></div>
                </div>
            </div>
        )
    }

    componentDidMount(){
        const {componentState,onComponentLoaded} = this.props;
        if(componentState == "export" || componentState == "archived"){
            onComponentLoaded && onComponentLoaded();
        }
    }

    handleMoveLine(e){
        const {onMove,component,index} = this.props;
        onMove && onMove(e,component,index);
    }

    handleSelectLine(e){
        const {onSelect,component,index} = this.props;
        onSelect && onSelect(e,component,index);
    }

    handleZoomLineComponent(e,type,style){
        e = e || window.event;
        e.stopPropagation();
        this.zoomPointType = type;
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: VLineControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});