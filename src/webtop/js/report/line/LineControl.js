/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component} from 'react';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import {getLineConfig} from './LineControlConfig';

class LineControl extends Component {

    render() {
        const {selected,isZoom,lang} = this.props;
        const formConfig = getLineConfig(lang);
        let {beginX,beginY,endX,endY,lineWidth=2,lineType,lineColor} = objectUtility.integratedReportComponentData(this.props,formConfig);
        let defaultStyle = {
            position: 'absolute',
            top: beginY < endY ? beginY - 1 : endY - 1,
            left: beginX < endX ? beginX - 1: endX - 1,
            width: Math.abs(beginX - endX) + lineWidth,
            height: Math.abs(beginY - endY) + lineWidth
        };
        const componentStyle = {beginX,beginY,endX,endY};
        let zoomClassName = 'v-hide-div';
        if(isZoom){
            zoomClassName = '';
        }
        const leftStyle = {
            left: beginX ? beginX - defaultStyle.left - 4 : -4,
            top: beginY ? beginY - defaultStyle.top - 4 : -4,
        };
        const rightStyle = {
            left: endX ? endX - defaultStyle.left - 4 : -4,
            top: endY ? endY- defaultStyle.top - 4 : -4,
        };
        const lineStyle = {
            position: 'relative',
            cursor: 'pointer',
            stroke: lineColor,
            strokeWidth: lineWidth || 2
        };
        if(lineType == 'dashed'){
            lineStyle.strokeDasharray = "5,5";
        }
        let itemWidth = defaultStyle.width;
        let itemHeight = defaultStyle.height;
        let x1 = beginX - defaultStyle.left;
        let x2 = endX - defaultStyle.left;
        let y1 = beginY - defaultStyle.top;
        let y2 = endY - defaultStyle.top;
        return (
            <div style={defaultStyle}>
                <svg width={`${itemWidth}px`} height={`${itemHeight}px`} className="v-svg-line">
                    <line x1={x1} y1={y1} x2={x2} y2={y2} style={lineStyle}
                          onMouseDown={this.handleMoveLine.bind(this)} onClick={this.handleSelectLine.bind(this)}/>
                </svg>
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
        if(componentState == "export"){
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