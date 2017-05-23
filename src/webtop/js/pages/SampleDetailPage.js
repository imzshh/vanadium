/**
 * Created by benyue.liu on 2016/12/22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import DateTime from '../utilities/DateTime';
import {Button,message,Select,Input,Modal,Table} from 'antd';
import {getCycleDetail} from '../apis/cyclesApi';
const Option = Select.Option;

class SampleDetailPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            cycle: [],
        };
    }

    render(){
        const {lang} = this.props;
        const {cycle} = this.state;
        const columns = [{
            title: lang.monitoringName,
            dataIndex: 'name',
            width: 120
        },{
            title:lang.deviation,
            dataIndex:'deviation',
            width:100
        },{
            title:lang.measured,
            dataIndex:'value',
            width:100
        },{
            title:lang.theoreticalValue,
            dataIndex:'Nominal',
            width:100
        },{
            title:lang.trendUpperLimit,
            dataIndex:'TrendUpper',
            width:100
        },{
            title:lang.trendLowerLimit,
            dataIndex:'TrendLower',
            width:100
        },{
            title:lang.specUpperLimit,
            dataIndex:'SpecUpper',
            width:100
        },{
            title:lang.specLowerLimit,
            dataIndex:'SpecLower',
            width:100
        },{
            title:lang.rejectUpperLimit,
            dataIndex:'RejectUpper',
            width:100
        },{
            title:lang.rejectLowerLimit,
            dataIndex:'RejectLower',
            width:100
        }];
        const dimensionList = this.parseCycle(cycle);
        const options = {
                            size: "middle",
                            columns: columns,
                            dataSource: dimensionList || [],
                        }
        return (<div>
                    <Table {...options}></Table>
                </div>
               )
    }

    componentDidMount() {
        const {lang} = this.props;
        let {sampleId} = this.props.params;
        getCycleDetail(sampleId).then(({request,body}) => {
                this.setState({
                    cycle: body.cycle
                });
            }).catch(err => {
                message.error(err.message);
            });
    }

    parseCycle(cycle) {
        if(!cycle){
            return;
        }
        let dimensions = [];
        const metrics = cycle.metrics;
        if(metrics && metrics.length){
            metrics.forEach((metric) => {
                let dimension = {
                    name : metric.dimension.name,
                    deviation : metric.deviation || metric.deviation === 0 ? parseFloat(metric.deviation).toFixed(2) : metric.deviation,
                    value : metric.actual || metric.actual === 0 ? parseFloat(metric.actual).toFixed(2) : metric.actual,
                };
                let tolerances = metric.dimension.tolerances;
                if (tolerances) {
                    tolerances.forEach(tolerance => {
                        dimension[tolerance.code] = tolerance.value || tolerance.value === 0 ? parseFloat(tolerance.value).toFixed(2) : tolerance.value;
                    });
                }
                dimensions.push(dimension);
            });
        }
        return dimensions;
    }

}

export default reduxUtility.connectComponent({
    component: SampleDetailPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});