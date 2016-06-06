/**
 * Created by Administrator on 2016/6/3 0003.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';

class SixSigmaChart extends Component {

    render(){

        let {lang} = this.props;

        return <div ref="sixSigma" style={{height:500}}></div>
    }

    shouldComponentUpadte(nextProps,nextState){
        return false;
    }

    componentDidMount(){
        this.getSixSigmaChart();
    }

    componentWillReceiveProps(nextProps){
        //this.getSixSigmaChart();
    }

    getSixSigmaChart(){
        let myChart =  echarts.init(this.refs.sixSigma);
        let option = {
            tooltip: {
                trigger: 'axis'
            },
            legend: {
                orient: 'horizontal',
                x: "center",
                data: ["a","b","c"]
            },
            xAxis: {
                type: 'category',
                data:["Monday","Tuesday","Wednesday"]
            },
            yAxis: {
                type: 'value'
            },
            series: [
                {
                    name: "a",
                    type: 'bar',
                    stack: 'abc',
                    data: [1.3,1.8,2],
                    barWidth:30
                },
                {
                    name: "b",
                    type: 'bar',
                    stack: 'abc',
                    data: [2,1,3],
                    barWidth:30
                },
                {
                    name: "c",
                    type: 'bar',
                    stack: 'abc',
                    data: [1.4,2,2],
                    barWidth:30
                }
            ]
        };
        myChart.setOption(option);
    }
}

module.exports = SixSigmaChart;