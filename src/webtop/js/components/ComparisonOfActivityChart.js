/**
 * Created by Administrator on 2016-7-13.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Card,message} from 'antd';

class ComparisonOfActivityChart extends Component {

    render(){
        return <Card>
                <div ref="container" style={{height:300}}></div>
            </Card>
    }

    componentWillUpdate(nextProps,nextState){
        const {data} = nextProps;
        if(data == this.props.data){
            return;
        }
        const myChart = echarts.init(this.refs.container);
    }
}

export default reduxUtility.connectComponent({
    component: ComparisonOfActivityChart,
    stateProps: [
        'lang'
    ],
    actionProps: []
});