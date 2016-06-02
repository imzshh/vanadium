/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row,Col,InputNumber,Select,message} from 'antd';

const Option = Select.Option;

class ControlChartSetBox extends Component {

    render(){
        let {lang,data} = this.props;

        return (
            <div>
                <Row type="flex" justify="start">
                    <Col span="6">
                        {lang.controlChartModel}
                    </Col>
                    <Col span="16">
                        <Select value={data.controlChartModes} style={{width:"100px"}} onSelect={this.handleSelectChange.bind(this)}>
                            <Option value="Average-Range">{lang.averageAndRange}</Option>
                            <Option value="Average-StandardDeviation">{lang.averageAndStandardDeviation}</Option>
                            <Option value="Individual-MovingRange">{lang.individualMovingRange}</Option>
                        </Select>
                    </Col>
                </Row>
                <Row type="flex" justify="start">
                    <Col span="6">
                        {lang.subGroupCapacity}
                    </Col>
                    <Col span="16">
                        <InputNumber value={data.subGroupCapacity} onChange={this.handleInputNumberChange.bind(this)}></InputNumber>
                    </Col>
                </Row>
            </div>
        )
    }

    handleSelectChange(value){
        let {data} = this.props;
        let options = {
            controlChartModes: value,
            subGroupCapacity: data.subGroupCapacity
        };
        this.props.onListeningForm(options);
    }

    handleInputNumberChange(value){
        let {data} = this.props;
        let options = {
            controlChartModes: data.controlChartModes,
            subGroupCapacity: value
        };
        this.props.onListeningForm(options);
    }

}

export default reduxUtility.connectComponent({
    component: ControlChartSetBox,
    stateProps: [
        'lang'

    ],
    actionProps: [
        'setError'
    ]
});