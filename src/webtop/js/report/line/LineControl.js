/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import {getLineConfig} from './LineControlConfig';

class LineControl extends Component {

    render() {
        const {selected,isZoom,lang,componentState} = this.props;

        if(componentState == "archived"){
            return null;
        }

        const formConfig = getLineConfig(lang);
        let {beginX,beginY,endX,endY,lineWidth=2,lineType,lineColor} = objectUtility.integratedReportComponentData(this.props,formConfig);
        let halfLineWidth = lineWidth/2; 
        let defaultStyle = {
            position: 'absolute',
            top: beginY < endY ? beginY - 5 : endY - 5,
            left: beginX < endX ? beginX - 5: endX - 5,
            width: Math.abs(beginX - endX) + lineWidth + 5,
            height: Math.abs(beginY - endY) + lineWidth + 5
        };
        
        const componentStyle = {beginX,beginY,endX,endY};
        let zoomClassName = 'v-hide-div';
        let linePointClassName = 'v-line-pointer';
        if(isZoom){
            zoomClassName = '';
            linePointClassName = 'v-hide-div';
        }
        const leftStyle = {
            left: beginX ? beginX - defaultStyle.left - 4 : -4,
            top: beginY ? beginY - defaultStyle.top - 4 : -4,
        };
        const rightStyle = {
            left: endX ? endX - defaultStyle.left - 4 : -4,
            top: endY ? endY- defaultStyle.top - 4 : -4,
        };
        const lineRightPointStyle = {
            left: endX ? endX - defaultStyle.left - 4 : -4,
            top: endY ? endY- defaultStyle.top - 4 : -4,
        };
        const lineStyle = {
            position: 'relative',
            cursor: 'pointer',
            stroke: lineColor,
            strokeWidth: lineWidth || 2
        };
        if(selected && !isZoom){
            lineStyle.stroke = '#28489e';
            lineRightPointStyle.backgroundColor = '#28489e';
        }
        if(lineType == 'dashed'){
            lineStyle.strokeDasharray = "5,5";
        }
        let itemWidth = defaultStyle.width;
        let itemHeight = defaultStyle.height;
        let x1 = beginX - defaultStyle.left;
        let x2 = endX - defaultStyle.left;
        let y1 = beginY - defaultStyle.top;
        let y2 = endY - defaultStyle.top;

        const lineAfter = {
            position: 'absolute',
            zIndex: 1,
            cursor: 'pointer',
            stroke: 'transparent',
            strokeWidth: 20
        }

        return (
            <div style={defaultStyle}>
                <svg width={`${itemWidth}px`} height={`${itemHeight}px`} className="v-svg-line">
                    <line x1={x1} y1={y1} x2={x2} y2={y2} style={lineStyle}
                          onMouseDown={this.handleMoveLine.bind(this)} onClick={this.handleSelectLine.bind(this)}/>
                    {
                        componentState != 'export' ? <line x1={x1} y1={y1 - 5} x2={x2} y2={y2-5} style={lineAfter}
                          onMouseDown={this.handleMoveLine.bind(this)} onClick={this.handleSelectLine.bind(this)}/> : []
                    }
                </svg>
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
        const {onZoom} = this.props;
        onZoom && onZoom(e,type,style);
    }
}

export default reduxUtility.connectComponent({
    component: LineControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});