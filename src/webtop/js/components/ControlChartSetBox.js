/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Form,InputNumber,Select,message} from 'antd';

const FormItem = Form.Item;
const Option = Select.Option;

class ControlChartSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            controlChartModes: ''
        };
    }

    render(){
        let {lang,data} = this.props;
        let {controlChartModes} = this.state;
        const formItemLayout = {
            labelCol: { span: 4 },
            wrapperCol: { span: 16,offset:1}
        };
        let disabled = false;
        if(controlChartModes == "Individual-MovingRange"){
            disabled = true;
        }
        return (
            <Form form={this.props.form} horizontal>
                <FormItem {...formItemLayout} label={lang.controlChartModel} inline>
                    <Select value={data.controlChartModes} onSelect={this.handleSelectChange.bind(this)}>
                        <Option value="Average-Range">{lang.averageAndRange}</Option>
                        <Option value="Average-StandardDeviation">{lang.averageAndStandardDeviation}</Option>
                        <Option value="Individual-MovingRange">{lang.individualMovingRange}</Option>
                    </Select>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.subGroupCapacity} inline>
                    <InputNumber value={data.subGroupCapacity} disabled={disabled} onChange={this.handleInputNumberChange.bind(this)}></InputNumber>
                </FormItem>
            </Form>
        )
    }

    handleSelectChange(value){
        let {data} = this.props;
        let options = {
            controlChartModes: value,
            subGroupCapacity: data.subGroupCapacity
        };
        this.setState({
            controlChartModes: value
        });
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