/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';

function integratedLineData(component) {
    const {componentConfig} = component;
    const {beginX,beginY,endX,endY,lineType} = componentConfig || {};
    const initLineType = {
        r: 0,
        g: 0,
        b: 0,
        width: 2
    };
    const lineConfig = {
        beginX: beginX || 0,
        beginY: beginY || 0,
        endX: endX || 0,
        endY: endY || 0,
        lineType: lineType ? Object.assign({},initLineType,lineType) : initLineType
    };
    return Object.assign({},component,{componentConfig: lineConfig});
}

class LineControl extends Component {

    render() {
        const {component,zIndex} = this.props;
        const {componentConfig} = integratedLineData(component);
        const {beginX,beginY,endX,endY,lineType} = componentConfig || {};
        const {width=2,type,r=0,g=0,b=0} = lineType || {};
        let defaultStyle = {
            position: 'absolute',
            top: beginY < endY ? beginY - 1 : endY - 1,
            left: beginX < endX ? beginX - 1: endX - 1,
            width: Math.abs(beginX - endX) + 2,
            height: Math.abs(beginY - endY) + 2,
        };
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const lineStyle = {
            position: 'relative',
            cursor: 'pointer',
            stroke:`rgb(${r},${g},${b})`,
            strokeWidth: width || 2
        };
        if(type == 'dashed'){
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

    componentDidMount() {
        const {component,index,componentState,onInitSet} = this.props;
        if(componentState != 'view'){
            const data = integratedLineData(component);
            onInitSet && onInitSet(data,index);
        }
    }

    handleSelectLineComponent(){
        const {onSet,component,index} = this.props;
        const data = integratedLineData(component);
        onSet && onSet(data,index);
    }
}

module.exports = LineControl;