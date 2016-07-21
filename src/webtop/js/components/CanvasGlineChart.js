/**
 * Created by Administrator on 2016-7-20.
 */
import React, {Component, ProTypes} from  'react';
import ReactDOM from 'react-dom';
import echarts, {line, bar} from 'echarts';
import {message} from 'antd';

class CanvasGlineChart extends Component {

    render(){
        const {style} = this.props;
        return <canvas ref="container" id='canvas' style={style}></canvas>
    }

    componentWillUpdate(nextProps){
        let canvas = ReactDOM.findDOMNode(this.refs.container);
        let context = canvas.getContext('2d');
        const {data,style} = nextProps;
        if(data && style){
            let fromX = data.beginX - style.left;
            let fromY = data.beginY - style.top;
            let toX = data.endX - style.left;
            let toY = data.endY - style.top;
            context.strokeStyle =  `rgba(${data.r},${data.g},${data.b},${data.a})`;
            context.lineWidth = data.width;
            context.beginPath();
            context.moveTo(fromX,fromY);
            context.lineTo(toX,toY);
            context.stroke();
            context.closePath();
        }
    }
}

module.exports = CanvasGlineChart;