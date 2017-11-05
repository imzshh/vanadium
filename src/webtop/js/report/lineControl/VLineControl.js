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
        let {beginX,beginY,endX,endY,lineWidth=2,lineType="solid",lineColor="#000000"} = objectUtility.integratedReportComponentData(this.props,formConfig);
        
        let zoomClassName = 'v-hide-div';
        let linePointClassName = 'v-line-pointer';
        if(isZoom){
            zoomClassName = '';
            linePointClassName = 'v-hide-div';
        }
        const leftStyle = {
            left: -4,
            top: '50%',
            marginTop: -4 + lineWidth/2
        };
        const rightStyle = {
            right: -4,
            top: '50%',
            marginTop: -4 + lineWidth/2
        };
        const lineRightPointStyle = {
            right: -4,
            top: '50%',
            marginTop: -4 + lineWidth/2
        };

        let lineLength = 0;
        let top = beginY;
        let left = beginX;
        let yDiff = endY - beginY;
        let xDiff = endX - beginX;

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
            borderBottom: `${lineWidth}px ${lineType} ${lineColor}`,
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
                lineLength && (angle = Math.acos(xDiff/lineLength) * 180 / Math.PI);
            }else{
                angle = Math.acos(yDiff/lineLength) * 180 / Math.PI + 90;
            }
        }else if(yDiff < 0){
            if(xDiff >= 0){
                lineLength && (angle = -Math.acos(xDiff/lineLength) * 180 / Math.PI);
            }else{
                angle = -Math.acos(Math.abs(yDiff)/lineLength) * 180 / Math.PI - 90;
            }
        }

        if(typeUtility.isNumber(angle)){
            lineStyle.transform = `rotate(${angle}deg)`;
        }

        if(selected && !isZoom){
            lineStyle.borderBottom = `${lineWidth}px ${lineType} #28489e`;
            lineRightPointStyle.backgroundColor = '#28489e';
        }

        const lineAfter = {
            position: 'absolute',
            top: - 5,
            left: 4,
            right: 4,
            bottom: -5 - lineWidth,
            zIndex: 1,
            cursor: 'pointer',
            backgroundColor: 'transparent',
        }

        const leftCoordinate = {beginX:endX,beginY:endY,endX:beginX,endY:beginY};
        const rightCoordinate = {beginX,beginY,endX,endY};
        return (
            <div style={lineStyle} onMouseDown={this.handleMoveLine.bind(this)} onClick={this.handleSelectLine.bind(this)}>
                {
                    componentState != 'export' ? <div style={lineAfter}
                        onMouseDown={this.handleMoveLine.bind(this)} onClick={this.handleSelectLine.bind(this)}/> : []
                }
                <div className={linePointClassName} style={lineRightPointStyle} onClick={this.handleSelectLine.bind(this)}></div>
                <div className={zoomClassName}>
                    <div className="v-zoom-line-resize v-report-zoom-pointer" style={leftStyle}
                        onMouseDown={(e) => this.handleZoomLineComponent(e,'right',leftCoordinate)}></div>
                    <div className="v-zoom-line-resize v-report-zoom-pointer" style={rightStyle}
                        onMouseDown={(e) => this.handleZoomLineComponent(e,'right',rightCoordinate)}></div>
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