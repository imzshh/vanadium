/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';

class EchartsBox extends Component {

    render(){
        const {style} = this.props;
        let defaultStyle = {
            width: 600,
            height: 200
        };
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        return (
            <div className="v-cursor-move" style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="report" className="v-report-chart"/>
            </div>
        )
    }

    componentDidMount(){
        const {data} = this.props;
        const {options} = data || {};
        const myChart = this.myChart = echarts.init(this.refs.report);
        if(options){
            myChart.setOption(options);
        }
    }

    componentDidUpdate(nextProps){
        const {data} = this.props;
        const {options} = data || {};
        let myChart = this.myChart;
        if(!myChart){
            myChart = echarts.init(this.refs.report);
        }
        if(options){
            myChart.setOption(options);
            myChart.resize();
        }
    }

    handleSelectCurrentComponent(){
        const {onSure} = this.props;
        onSure && onSure();
    }
}

module.exports = EchartsBox;