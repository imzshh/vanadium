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
        const {metrics, chartType, valueType, showNullValue} = this.props;
        const myChart = echarts.init(this.refs.container);
        var yAxis = [];
        metrics.forEach(metric=> {
            if (valueType == 'measured' && metric && metric.value) {
                yAxis.push(metric.value)
            }
            if (valueType == 'deviation' && metric && metric.deviation) {
                yAxis.push(metric.deviation)
            }
        });
        const option = {
            tooltip: {
                trigger: 'axis',
                formatter: '{a}'
            },
            grid: {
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
                    type: chartType,
                    stack: '总量',
                    data: yAxis
                }
            ]
        };
        myChart.setOption(option);
    }
}
module.exports = TendencyMetricChartPage;