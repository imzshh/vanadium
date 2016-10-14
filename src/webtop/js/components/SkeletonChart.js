/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import {Card,Spin} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

class SkeletonChart extends Component {

    constructor(props){
        super(props);
        this.state = {

        };
    }

    render(){
        const {lang,style} = this.props;
        const parentStyle = Object.assign({},style);
        const chartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            height: '100%',
            width: '100%'
        };
        return (
            <div style={parentStyle}>
                <div ref="container" style={chartStyle}></div>
            </div>
        )
    }

    componentDidMount(){
        webtop.addEventHandler('resize',() => {
            const skeletonChart = this.skeletonChart;
            if(skeletonChart){
                skeletonChart.resize();
            }
        });
        this.setChartOptions();
    }

    componentWillUnmount(){
        webtop.removeEventHandler('resize',()=>{});
    }

    componentDidUpdate(nextProps,nextState){
        if(nextProps.data != this.props.data){
            this.setChartOptions();
        }
    }

    setChartOptions(){
        const skeletonChart = this.skeletonChart = echarts.init(this.refs.container);
        const {data,animation} = this.props;
        const option = {
            animation: animation,
            tooltip: {
                trigger: 'axis'
            },
            grid: {
                top: '5px',
                left: '5px',
                right: '5px',
                bottom: '5px',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                min: -250,
                max: 0,
                axisTick:{
                    interval: 0
                },
                data:[-250,-200,-150,-100,-50,0]
            },
            yAxis: {
                type: 'value',
                min: -800,
                max: 0,
                data:[-800,-700,-600,-500,-400,-300,-200,-100,0]
            },
            series: []
        };
        skeletonChart.setOption(option);
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});