/**
 * Created by benyue.liu on 2016/8/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,message,Input} from 'antd';

class NewAddNoteBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            noteStyle: {
                top: 165,
                left: 220
            },
            initNoteStyle: {
                x: 0,
                y: 0
            }
        }
    }

    render(){
        const {lang,isDrag} = this.props;
        const {noteStyle} = this.state;
        let newStyle = this.trimDragDivStyle(noteStyle);
        return (
            <div draggable={isDrag} style={newStyle} onDragStart={this.handleNoteDragStart.bind(this)} onDragEnd={this.handleNoteDragEnd.bind(this)}>

            </div>
        )
    }

    handleNoteDragStart(e){
        e = e || window.event;
        const {noteStyle} = this.state;
        let oldPageX = noteStyle.left || 0;
        let oldPageY = noteStyle.top || 0;
        this.setState({
            initNoteStyle: {
                y: e.pageY - oldPageY,
                x: e.pageX - oldPageX
            }
        });
        return false;
    }

    handleNoteDragStart(e){
        e = e || window.event;
        const {initNoteStyle,noteStyle} = this.state;
        const moveToY = e.pageY - initNoteStyle.y + 8 > 165 ? e.pageY - initNoteStyle.y + 8 : noteStyle.top;
        const moveToX = e.pageX - initNoteStyle.x > 220 ? e.pageX - initNoteStyle.x : noteStyle.left;
        this.setState({
            noteStyle: {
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
    component: NewAddNoteBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});