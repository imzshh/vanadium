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
        return <canvas ref="container" style={style}></canvas>
    }

    componentWillUpdate(nextProps,nextState) {
        const {data} = nextProps;
        const myChart = echarts.init(this.refs.container);
        let markLine = [];
        if(data){
            markLine[0] = {x:data.beginX,y:data.beginY};
            markLine[1] = {x:data.endX,y:data.endY};
        }
        const option = {
            animation: false,
            tooltip: {
                trigger: 'axis'
            },
            xAxis: {
                type: 'category',
                show: false,
                data: []
            },
            yAxis: {
                type: 'value',
                show: false
            },
            series: [{
                type: 'map',
                data: [],
                symbol: 'circle',
                showAllSymbol: true,
                markLine: {
                    data: markLine
                }
            }]
        };
        myChart.setOption(option);
    }
}

module.exports = CanvasGlineChart;