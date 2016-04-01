/**
 * Created by jianglei on 2016/3/31.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts'
class TendencyMetricChartPage extends Component {
    render() {
        return <div ref="container" style={{height:300}}></div>
    }

    componentDidUpdate() {
        const {metrics} = this.props;
        const myChart = echarts.init(this.refs.container);
        var yAxis = [];
        metrics.forEach(metric=> {
            if (metric && metric.value) {
                yAxis.push(metric.value)
            }
        });
        const option = {
            tooltip: {
                trigger: 'axis',
                formatter: '{a}'
            },
            grid: {
                left: '0%',
                right: '0%',
                bottom: '0%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: []
            },
            yAxis: {
                type: 'value',
                scale: true
            },
            series: [
                {
                    name: '趋势图',
                    type: 'line',
                    stack: '总量',
                    data: yAxis
                }
            ]
        };
        myChart.setOption(option);
    }
}
module.exports = TendencyMetricChartPage;