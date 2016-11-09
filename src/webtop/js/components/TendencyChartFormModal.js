/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Modal,Radio,Checkbox,Input,message} from 'antd';

const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class TendencyChartFormModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            chartType: 'line',
            isShowNullValue: false
        }
    }

    render(){
        const {lang,visible} = this.props;
        const {isShowNullValue,chartType} = this.state;
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12,offset: 1}
        };
        return (
            <Modal title={lang.tendencyChartSet} visible={visible} onOk={this.handleSureFormData.bind(this)} onCancel={this.handleCancelModal.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form form={this.props.form} horizontal>
                        <Form.Item {...formItemLayout} label={lang.chartType}>
                            <RadioGroup value={chartType}
                                        onChange={this.handleChartTypeChanged.bind(this)}>
                                <RadioButton key="line" value='line'>{lang.line}</RadioButton>
                                <RadioButton key="bar" value='bar'>{lang.bar}</RadioButton>
                            </RadioGroup>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.isShowNullValue}>
                            <Checkbox defaultChecked={isShowNullValue}
                                      onChange={this.handleShowNullValueChanged.bind(this)}/>
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    handleChartTypeChanged(e) {
        this.setState({
            chartType: e.target.value
        });
    }

    handleShowNullValueChanged(e) {
        this.setState({
            isShowNullValue: e.target.checked
        });
    }

    handleSureFormData(){
        const {onChange,onShowModal} = this.props;
        if(onChange){
            const {isShowNullValue,chartType} = this.state;
            const options = {isShowNullValue,chartType};
            onChange(options);
        }
        if(onShowModal){
            onShowModal(false);
        }
    }

    handleCancelModal(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: TendencyChartFormModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});