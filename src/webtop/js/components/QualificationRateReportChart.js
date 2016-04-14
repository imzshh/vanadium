/**
 * Created by jianglei on 2016/4/14.
 */
import React, {Component, ProTypes} from  'react';
import echarts, {line, bar} from 'echarts';

class QualificationRateReportChart extends Component {
    render() {
        return <div ref="container" style={{height:600}}></div>
    }

    shouldComponentUpdate(nextProps, nextState) {

    }

    componentDidUpdate() {
        const myChart = echarts.init(this.refs.container);
        const option = {
            tooltip: {
                trigger: 'axis'
            },
            legend: {
                data: [],
                orient: 'vertical',
                left: 'right',
            },
            grid: {
                top: '1%',
                left: '1%',
                right: '1%',
                bottom: '1%',
                containLabel: true
            },
            xAxis: [
                {
                    type: 'category',
                    data: xAxis
                }
            ],
            yAxis: [
                {
                    type: 'value'
                }
            ],
            series: [
                {
                    name: '',
                    type: 'bar',
                    stack: 'report',
                    data: [],
                    itemStyle: {
                        normal: {
                            color: 'green',
                        }
                    }
                }
            ]
        };

        myChart.setOption(option);
    }
}
module.exports = QualificationRateReportChart;