/**
 * Created by benyue.liu on 2017/4/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import echarts, {line, bar} from 'echarts';

class DimensionChartControl extends Component {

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
            <div>
                <div className="v-cursor-move" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                    <div ref="dimensionChart" className="v-report-chart"/>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.myChart = echarts.init(this.refs.controlChart);
        this.setControlChart();
    }

    componentDidUpdate(nextProps){
        this.setControlChart();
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

    setControlChart(){
        const options = {
            animation: false,
            tooltip: {
                trigger: 'axis'
            },
            grid: {
                left: 50,
                right: 0,
                top: 5,
                bottom: 5,
            },
            xAxis: {
                type: 'category',
                show: false,
                data: [1,2,3,4,5]
            },
            yAxis: {
                type: 'value'
            },
            series: [{
                name: '销量',
                type: 'bar',
                label: {
                    normal: {
                        show: true,
                        position: 'inside'
                    }
                },
                data: [20,9,18,31,12]
            }]
        };
        let myChart = this.myChart;
        if(!myChart){
            myChart = echarts.init(this.refs.controlChart);
        }
        if(myChart){
            myChart.setOption(options);
            myChart.resize();
        }
    }
}
export default reduxUtility.connectComponent({
    component: DimensionChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
