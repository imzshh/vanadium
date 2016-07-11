import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import {Card} from 'antd';
import * as webtop from '../utilities/webtopUtility';

class SummaryChart extends Component {
    render(){
        let {lang} = this.props;

        return (
            <div className='v-summary-chart'>
                Summary Chart
            </div>
        )
    }
}

module.exports = SummaryChart;