/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as objectUtility from '../../utilities/objectUtility';

class LineControl extends Component {

    render() {
        const {selected} = this.props;
        const {beginX,beginY,endX,endY,lineWidth=2,lineType,lineColor=[0,0,0],zIndex} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {
            position: 'absolute',
            top: beginY < endY ? beginY - 1 : endY - 1,
            left: beginX < endX ? beginX - 1: endX - 1,
            width: Math.abs(beginX - endX) + lineWidth,
            height: Math.abs(beginY - endY) + lineWidth,
            zIndex: zIndex
        };
        if(selected){
            defaultStyle = Object.assign(defaultStyle,{zIndex: 100});
        }
        const lineStyle = {
            position: 'relative',
            cursor: 'pointer',
            stroke:`rgb(${lineColor[0]},${lineColor[1]},${lineColor[2]})`,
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
        return <svg width={`${itemWidth}px`} height={`${itemHeight}px`} style={defaultStyle}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} style={lineStyle}
                        onMouseDown={this.handleSelectLineComponent.bind(this)}/>
            </svg>
    }

    componentDidMount(){
        const {componentState,onLoaded} = this.props;
        if(componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    handleSelectLineComponent(e){
        const {onSet,component,index} = this.props;
        onSet && onSet(e,component,index);
    }
}

module.exports = LineControl;