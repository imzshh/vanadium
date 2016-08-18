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
            style: {
                position: 'relative',
                width: '200px',
                height: '200px',
                backgroundColor: 'red'
            }
        }
    }

    render(){
        const {lang} = this.props;
        const {style} = this.state;
        const subStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '10px',
            height: '10px',
            backgroundColor: 'yellow'
        };
        return (
            <div style={style}>
                <div draggable="true" style={subStyle} onDragStart={this.handleImgDragStart.bind(this)} onDragEnd={this.handleImgDragEnd.bind(this)}>

                </div>
            </div>
        )
    }

    handleImgDragStart(e){
        e = e || window.event;
        this.setState({
            style: {
                position: 'fixed',
                top: e.pageY + 'px',
                left: e.pageX + 'px',
                width: '200px',
                height: '200px',
                backgroundColor: 'blue'
            }
        });
    }

    handleImgDragEnd(e){
        e = e || window.event;
        this.setState({
            style: {
                position: 'fixed',
                top: e.pageY + 'px',
                left: e.pageX + 'px',
                width: '200px',
                height: '200px',
                backgroundColor: 'red'
            }
        });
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