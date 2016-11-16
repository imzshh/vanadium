/**
 * Created by Administrator on 2016-7-11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Card,Radio,Spin,message} from 'antd';

import CorrelationTrendChart from '../components/CorrelationTrendChart';
import CorrelationScatterChart from '../components/CorrelationScatterChart';

class CorrelationMatrixChart extends Component {

    render() {
        const {animation,data,chartType,isShowEmpty} = this.props;
        let chartHtml = <CorrelationTrendChart chartData={data} animation={animation} chartSet={{isShowEmpty}}/>;
        if(chartType == 'scatter'){
            chartHtml = <CorrelationScatterChart data={data} animation={animation}/>;
        }
        return <div>
            {chartHtml}
        </div>
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationMatrixChart,
    stateProps: [
        'lang'
    ],
    actionProps: []
});