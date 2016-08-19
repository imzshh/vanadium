/**
 * Created by benyue.liu on 2016/8/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,message} from 'antd';

class NewAddChartBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            chartStyle: {
                top: 165,
                left: 220,
            },
            initPointStyle: {
                x: 0,
                y: 0
            }
        }
    }

    render(){
        const {lang,isDrag} = this.props;
        const {chartStyle} = this.state;
        let newStyle = this.trimDragDivStyle(chartStyle);
        return (
            <div draggable={isDrag} style={newStyle} onDragOver={this.handleChartDragOver.bind(this)}
                 onDragStart={this.handleChartDragStart.bind(this)} onDragEnd={this.handleChartDragEnd.bind(this)}>

            </div>
        )
    }

    handleChartDragOver(e){
        e = e || window.event;
        e.preventDefault();
        return true;
    }

    handleChartDragStart(e){
        e = e || window.event;
        const {chartStyle} = this.state;
        let oldPageX = chartStyle.left || 0;
        let oldPageY = chartStyle.top || 0;
        this.setState({
            initPointStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX,
            }
        });
        return false;
    }

    handleChartDragEnd(e){
        e = e || window.event;
        const {initPointStyle,chartStyle} = this.state;
        const moveToY = e.pageY - initPointStyle.y + 8 > 165 ? e.pageY - initPointStyle.y + 8 : chartStyle.top;
        const moveToX = e.pageX - initPointStyle.x > 220 ? e.pageX - initPointStyle.x : chartStyle.left;
        this.setState({
            chartStyle: {
                top: moveToY,
                left: moveToX
            }
        });
    }

    trimDragDivStyle(style){
        let newStyle = {
            position: 'absolute',
            width: '180px',
            height: '200px',
            backgroundColor: 'rgba(0,0,0,0.3)'
        };
        for(let key in style){
            if(key == 'left'){
                const leftValue = style[''+ key] - 220;
                newStyle.left = leftValue + 'px';
            }else if(key == 'top'){
                const topValue = style[''+ key] - 165;
                newStyle.top = topValue + 'px';
            }
        }
        return newStyle;
    }
}

export default reduxUtility.connectComponent({
    component: NewAddChartBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});