/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Modal,InputNumber,Radio,Checkbox,Input,DatePicker,message} from 'antd';

const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const CheckboxGroup = Checkbox.Group;

class CpCpkChartFormModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            showFormatter: 'number',
            reportStatType: '0',
            directionSelected: ['x','y','z'],
            isLabel: true
        }
    }

    render(){
        const {lang,visible} = this.props;
        const {showFormatter,reportStatType,directionSelected,isLabel} = this.state;
        const options = [{ label: 'X', value: 'x' },{ label: 'Y', value: 'y' },{ label: 'Z', value: 'z' }];
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12,offset: 1}
        };
        return (
            <Modal title={lang.cpCpkSet} visible={visible} onOk={this.handleSureFormData.bind(this)} onCancel={this.handleCancelModal.bind(this)}>
                <div className="v-modal-body-padding">
                    <Form form={this.props.form} horizontal>
                        <Form.Item {...formItemLayout} label={lang.arguments}>
                            <RadioGroup value={reportStatType} onChange={this.handleArgumentsChanged.bind(this)}>
                                <RadioButton key="cp" value='0'>CP</RadioButton>
                                <RadioButton key="cpk" value='1'>CPK</RadioButton>
                                <RadioButton key="pp" value='2'>PP</RadioButton>
                                <RadioButton key="ppk" value='3'>PPK</RadioButton>
                            </RadioGroup>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.arguments}>
                            <CheckboxGroup options={options} value={directionSelected} onChange={this.handleDirectionCheckedChanged.bind(this)}>

                            </CheckboxGroup>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.showFormatter}>
                            <RadioGroup value={showFormatter} onChange={this.handleShowTypeChanged.bind(this)}>
                                <RadioButton key="number" value="number">{lang.amount}</RadioButton>
                                <RadioButton key="percentage" value="percentage">{lang.percentage}</RadioButton>
                            </RadioGroup>
                        </Form.Item>
                        <Form.Item {...formItemLayout} label={lang.showLabel}>
                            <Checkbox checked={isLabel} onChange={this.handleIsShowBarLabelChange.bind(this)}/>
                        </Form.Item>
                    </Form>
                </div>
            </Modal>
        )
    }

    componentWillMount(){
        const {formData} = this.props;
        if(formData){
            const {showFormatter,reportStatType,directionSelected,isLabel} = formData;
            this.setState({
                showFormatter: showFormatter || 'number',
                reportStatType: reportStatType || '0',
                directionSelected: directionSelected || ['x','y','z'],
                isLabel: isLabel === undefined ? true : isLabel
            });
        }
    }

    handleIsShowBarLabelChange(e){
        this.setState({
            isLabel: e.target.checked
        });
    }

    handleArgumentsChanged(e){
        this.setState({
            param: e.target.value
        });
    }

    handleShowTypeChanged(e){
        this.setState({
            showFormatter: e.target.value
        });
    }

    handleDirectionCheckedChanged(checkedKeys) {
        this.setState({
            directionSelected: checkedKeys
        });
    }

    handleSureFormData(){
        const {onChange,onShowModal} = this.props;
        if(onChange){
            const {showFormatter,reportStatType,directionSelected,isLabel} = this.state;
            const options = {showFormatter,reportStatType,directionSelected,isLabel};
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
    component: CpCpkChartFormModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});