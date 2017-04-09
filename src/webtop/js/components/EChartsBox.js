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
        const {data,style} = this.props;
        const {footer,chartStyle} = data || {};
        const defaultStyle = {
            width: '100%',
            height: 200
        };
        return (
            <div style={style} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <div ref="report" style={chartStyle || defaultStyle}/>
                <EChartsFooterBox data={footer}/>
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

    // shouldComponentUpdate(nextProps,nextState){
    //     console.log(nextProps.style != this.props.style,nextProps.style,this.props.style);
    //     return nextProps.options != this.props.options ||
    //         nextProps.style != this.props.style;
    // }

    componentDidUpdate(nextProps){
        const {data} = this.props;
        const {options} = data || {};
        let myChart = this.myChart;
        if(!myChart){
            myChart = echarts.init(this.refs.report);
        }
        if(options){
            myChart.setOption(options);
        }
    }

    handleSelectCurrentComponent(){
        const {onSure} = this.props;
        onSure && onSure();
    }
}

module.exports = EchartsBox;