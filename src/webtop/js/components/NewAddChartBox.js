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
                position: 'absolute',
                zIndex: 10,
                top: 0,
                left: 0,
                width: '180px',
                height: '200px',
                backgroundColor: 'rgba(0,0,0,0.1)'
            }
        }
    }

    render(){
        const {lang} = this.props;
        const {chartStyle} = this.state;
        const subStyle = {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '10px',
            height: '10px',
            backgroundColor: 'yellow'
        };
        return (
            <div style={chartStyle} onDragOver={this.handleChartDragOver.bind(this)} onDrop={this.handleChartDrop.bind(this)}>
                <div draggable="true" style={subStyle} onDragStart={this.handleChartDragStart.bind(this)} onDragEnd={this.handleChartDragEnd.bind(this)}>

                </div>
            </div>
        )
    }

    handleChartDrop(e){
        e = e || window.event;
        console.log(75757);
    }

    handleChartDragOver(e){
        e = e || window.event;
        e.preventDefault();
        return true;
    }

    handleChartDragStart(e){
        e = e || window.event;
        this.setState({
            chartStyle: {
                position: 'fixed',
                zIndex: 10,
                top: e.pageY + 'px',
                left: e.pageX + 'px',
                width: '180px',
                height: '200px',
                backgroundColor: 'green'
            }
        });
    }

    handleChartDragEnd(e){
        e = e || window.event;
        this.setState({
            chartStyle: {
                position: 'fixed',
                zIndex: 10,
                top: e.pageY + 'px',
                left: e.pageX + 'px',
                width: '180px',
                height: '200px',
                backgroundColor: 'rgba(0,0,0,0.1)'
            }
        });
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