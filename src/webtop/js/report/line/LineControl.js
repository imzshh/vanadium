/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';

class LineControl extends Component {

    constructor(props){
        super(props);
        this.initLineStyle = {
            width: 20,
            height: 6
        }
    }

    render() {
        const {component,zIndex} = this.props;
        const {config} = component || {};
        const {style,lineType} = config || {};
        console.log('style',style);
        const {position,beginX,beginY,endX,endY} = style || {};
        const {width=2,type,r=0,g=0,b=0} = lineType || {};
        let init = this.initLineStyle;
        let defaultStyle = {
            position: position || 'absolute',
            top: beginY < endY ? beginY : endY || 0,
            left: beginX < endX ? beginX : endX || 0,
            width: Math.abs(beginX - endX) || init.width,
            height: Math.abs(beginY - endY) || init.height,
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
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
        let x1 = beginX - defaultStyle.left || 0;
        let x2 = endX - defaultStyle.left || 15;
        let y1 = beginY - defaultStyle.top || 0;
        let y2 = endY - defaultStyle.top || 3;
        return <svg width={`${itemWidth}px`} height={`${itemHeight}px`} style={defaultStyle}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} style={lineStyle}
                        onMouseDown={this.handleSelectLineComponent.bind(this)}/>
            </svg>
    }

    handleSelectLineComponent(){
        const {onSet,component} = this.props;
        const {config} = component || {};
        const {style} = config || {};
        let initStyle = this.initLineStyle;
        if(style){
            initStyle = Object.assign({},initStyle,style);
        }
        onSet && onSet(initStyle);
    }
}

module.exports = LineControl;