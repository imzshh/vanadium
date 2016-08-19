/**
 * Created by benyue.liu on 2016/8/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,message} from 'antd';

class NewAddImgBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            imgStyle: {
                top: 165,
                left: 220
            },
            initImgStyle: {
                x: 0,
                y: 0
            }
        }
    }

    render(){
        const {lang,isDrag} = this.props;
        const {imgStyle} = this.state;
        let newStyle = this.trimDragDivStyle(imgStyle);
        return (
            <div draggable={isDrag} style={newStyle} onDragStart={this.handleImgDragStart.bind(this)} onDragEnd={this.handleImgDragEnd.bind(this)}>

            </div>
        )
    }

    handleImgDragStart(e){
        e = e || window.event;
        const {imgStyle} = this.state;
        let oldPageX = imgStyle.left || 0;
        let oldPageY = imgStyle.top || 0;
        this.setState({
            initImgStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX
            }
        });
        return false;
    }

    handleImgDragEnd(e){
        e = e || window.event;
        const {initImgStyle,imgStyle} = this.state;
        const moveToY = e.pageY - initImgStyle.y + 8 > 165 ? e.pageY - initImgStyle.y + 8 : imgStyle.top;
        const moveToX = e.pageX - initImgStyle.x > 220 ? e.pageX - initImgStyle.x : imgStyle.left;
        this.setState({
            imgStyle: {
                top: moveToY,
                left: moveToX
            }
        });
    }

    trimDragDivStyle(style){
        let newStyle = {
            position: 'absolute',
            resize: 'both',
            overflow: 'auto',
            width: '200px',
            height: '200px',
            backgroundColor: 'rgba(222,0,65,0.1)'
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
    component: NewAddImgBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});