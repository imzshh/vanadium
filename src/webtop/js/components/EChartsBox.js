/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import EChartsHeaderBox from '../components/EChartsHeaderBox';
import EChartsFooterBox from '../components/EChartsFooterBox';
import echarts, {line, bar} from 'echarts';
import {Table,Icon} from 'antd';

class EchartsBox extends Component {

    render(){
        const {style,header,footer} = this.props;
        const defaultStyle = {
            width: '100%',
            height: 100
        };
        return (
            <div>
                <EChartsHeaderBox data={header}/>
                <div ref="report" style={style || defaultStyle}>

                </div>
                <EChartsFooterBox data={footer}/>
            </div>
        )
    }

    componentDidMount(){
        const {options} = this.props;
        const myChart = this.myChart = echarts.init(this.refs.report);
        if(options){
            myChart.setOption(options);
        }
    }

    shouldComponentUpdate(nextProps,nextState){
        return nextProps.options != this.props.options ||
            nextProps.style != this.props.style;
    }

    componentDidUpdate(nextProps){
        const {options} = this.props;
        let myChart = this.myChart;
        if(!myChart){
            myChart = echarts.init(this.refs.report);
        }
        if(options){
            myChart.setOption(options);
        }
    }
}

module.exports = EchartsBox;