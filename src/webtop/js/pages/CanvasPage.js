/**
 * Created by Administrator on 2016-7-22.
 */
import React, {Component, ProTypes} from  'react';
import ReactDOM from 'react-dom';

class CanvasPage extends Component {

    render(){
        return <canvas ref="container" id='container' style={{width:500,height:500}}></canvas>
    }

    componentDidMount(){
        console.log(666666666);
        let canvas = ReactDOM.findDOMNode(this.refs.container);
        let context = canvas.getContext('2d');
        console.log(context);
        context.strokeStyle =  'rgba(0,0,0,1)';
        context.lineWidth = 5;
        context.beginPath();
        context.moveTo(0,233);
        context.lineTo(159,477);
        context.stroke();
        context.closePath();
    }
}

module.exports = CanvasPage;