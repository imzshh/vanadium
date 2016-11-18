/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Form,InputNumber,Select,message} from 'antd';

const createForm = Form.create;
const FormItem = Form.Item;
const Option = Select.Option;

class ControlChartSetBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            subGroupCapacity: 5,
            controlChartModes: "Average-Range"
        }
    }

    render(){
        let {lang} = this.props;
        let {subGroupCapacity,controlChartModes} = this.state;

        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 14,offset:1}
        };
        let disabled = false;
        // if(controlChartModes == "Individual-MovingRange"){
        //     disabled = true;
        // }
        return (
            <Form form={this.props.form} horizontal>
                <FormItem {...formItemLayout} label={lang.controlChartModel}>
                    <Select value={controlChartModes} onChange={this.handleSelectChange.bind(this)}>
                        <Option value="Average-Range">{lang.averageAndRange}</Option>
                        <Option value="Average-StandardDeviation">{lang.averageAndStandardDeviation}</Option>
                        <Option value="Individual-MovingRange">{lang.individualMovingRange}</Option>
                    </Select>
                </FormItem>
                <FormItem {...formItemLayout} label={lang.subGroupCapacity}>
                    <InputNumber value={subGroupCapacity} disabled={disabled} min={2} max={10} onChange={this.handleInputNumberChange.bind(this)}></InputNumber>
                </FormItem>
            </Form>
        )
    }

    componentDidMount(){
        if(this.props.onListeningForm){
            let {subGroupCapacity,controlChartModes} = this.state;
            let option = {
                subGroupCapacity: subGroupCapacity,
                controlChartModes: controlChartModes
            };
            this.props.onListeningForm(option);
        }
    }

    handleSelectChange(value){
        this.setState({
            controlChartModes: value
        });
        if(this.props.onListeningForm){
            let {subGroupCapacity} = this.state;
            let option = {
                subGroupCapacity: subGroupCapacity,
                controlChartModes: value
            };
            this.props.onListeningForm(option);
        }
    }

    handleInputNumberChange(value){
        this.setState({
            subGroupCapacity: value
        });
        if(this.props.onListeningForm){
            let {controlChartModes} = this.state;
            let option = {
                subGroupCapacity: value,
                controlChartModes: controlChartModes
            };
            this.props.onListeningForm(option);
        }
    }
}

ControlChartSetBox = createForm()(ControlChartSetBox);

export default reduxUtility.connectComponent({
    component: ControlChartSetBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});