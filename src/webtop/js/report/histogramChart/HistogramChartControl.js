/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import echarts, {line, bar} from 'echarts';

class HistogramChartControl extends Component {

    render(){
        const {params,zIndex} = this.props;
        const {style} = params || {};
        let defaultStyle = {
            width: 600,
            height: 200
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,style,{zIndex: zIndex});
        }
        return (
            <div className="v-cursor-move" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="histogramChart" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        this.myChart = echarts.init(this.refs.histogramChart);
        this.setHistogramChart();
    }

    componentDidUpdate(nextProps){
        this.setHistogramChart();
    }

    handleSelectCurrentComponent(){
        const {onSet,params} = this.props;
        const {style} = params || {};
        let defaultStyle = {
            width: 600,
            height: 200
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        onSet && onSet(defaultStyle);
    }

    setHistogramChart(){
        const {lang} = this.props;
        const option = {
            animation: false,
            tooltip: {
                trigger: 'axis'
            },
            grid: {
                top: '10px',
                left: '1%',
                right: '1%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: [1,2,3,4,5],
                boundaryGap: ['5%', '5%']
            },
            yAxis:{
                type: 'value',
                boundaryGap: ['5%', '5%'],
                min: 0
            },
            series: [
                {
                    name: lang.amount,
                    type: 'bar',
                    stack: 'report',
                    data: [20,9,18,31,12]
                },
            ]
        };
        let myChart = this.myChart;
        if(!myChart){
            myChart = echarts.init(this.refs.histogramChart);
        }
        if(myChart){
            myChart.setOption(option);
            myChart.resize();
        }
    }
}
export default reduxUtility.connectComponent({
    component: HistogramChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});