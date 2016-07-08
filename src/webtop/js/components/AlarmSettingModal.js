/**
 * Created by Administrator on 2016-7-8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Input,InputNumber,Modal,Form,Table,Select,Checkbox,Radio,Row,Col,message} from 'antd';

const RadioGroup = Radio.Group;

class AlarmSettingModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            alarmItemValue: ''
        }
    }

    render(){
        const {lang,visible} = this.props;
        const {alarmItemValue} = this.state;
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px'
        };
        const radioStyleFloat = {
            float: 'left',
            display: 'block',
            height: '30px',
            lineHeight: '30px'
        };

        return (
            <Modal title={lang.alarmSetting} onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)} visible={visible} width={800}>
                <Form form={this.props.form}>
                    <RadioGroup value={alarmItemValue} onChange={this.handleAlarmItemChange.bind(this)}>
                        <Radio style={radioStyleFloat} key='a' value='a'>a</Radio>
                        <ul className='offset-alarm-ul'>
                            <li><span>报警上线</span></li>
                            <li><Select></Select></li>
                            <li><InputNumber /></li>
                            <li><span>报警下线</span></li>
                            <li><Select></Select></li>
                            <li><InputNumber/></li>
                        </ul>
                        <Row style={{width:700}}>
                            <Col span='4'>重复性</Col>
                            <Col span='10'>
                                <RadioGroup value='' onChange={this.handleAlarmItemChange.bind(this)}>
                                    <Radio style={radioStyle}>单次触发即提醒</Radio>
                                    <Radio style={radioStyle}>联系触发</Radio><InputNumber style={{display:'inline-block'}}/>次即提醒
                                    <Radio style={radioStyle}>连续</Radio><InputNumber/>次中，触发<InputNumber/>次即提醒
                                </RadioGroup>
                            </Col>
                        </Row>
                        <Radio style={radioStyle} key='b' value='b'>b</Radio>
                        <Radio style={radioStyle} key='c' value='c'>c</Radio>
                        <Radio style={radioStyle} key='d' value='d'>d</Radio>
                    </RadioGroup>
                </Form>
            </Modal>
        )
    }

    handleAlarmItemChange(e){
        this.setState({
            alarmItemValue: e.target.value
        });
    }

    handleOk(){
        if(this.props.onShowModal){
            this.props.onShowModal(false);
        }
    }

    handleCancel(){
        if(this.props.onShowModal){
            this.props.onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: AlarmSettingModal,
    stateProps: [
        'lang'
    ],
    actionProps: []
});