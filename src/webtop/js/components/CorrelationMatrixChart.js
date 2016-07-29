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
        const {lang,height,animation,data,chartType} = this.props;
        if(!data){
            return (
                <div className='v-init-loading'>
                    请稍后，数据正在加载中 <Spin />
                </div>
            )
        }
        let title = lang.tendencyChart;
        let chartHtml = <CorrelationTrendChart data={data} animation={animation} height={height}></CorrelationTrendChart>;
        if(chartType == 'scatter'){
            title = lang.scatter;
            chartHtml = <CorrelationScatterChart data={data} animation={animation} height={height}></CorrelationScatterChart>;
        }
        return <Card title={title}>
            {chartHtml}
        </Card>
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationMatrixChart,
    stateProps: [
        'lang'
    ],
    actionProps: []
});