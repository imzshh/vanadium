/**
 * Created by Administrator on 2016/6/13 0013.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Form,Row,Card,Col,DatePicker,InputNumber,Input,message,Modal,Table,Checkbox} from 'antd';

import PointsSelect from '../components/PointsSelect';

import * as alarmEventsApi from '../apis/alarmEventsApi';

const createForm = Form.create;
const FormItem = Form.Item;

class SamplesSettingModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            sampleContent: ''
        }
    }

    render(){
        const {lang,visible,title} = this.props;
        const {sampleContent} = this.state;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 15,offset:1}
        };

        return (
            <div>
                {sampleContent}
                <Modal visible={visible} title={title} onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                    <Form form={this.props.form} horizontal>
                        <FormItem {...formItemLayout} label={lang.startTime}>
                            <DatePicker showTime {...getFieldProps('timeFrom')} format="yyyy/MM/dd HH:mm:ss"/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.endTime}>
                            <DatePicker showTime {...getFieldProps('timeTo')} format="yyyy/MM/dd HH:mm:ss"/>
                        </FormItem>
                        <FormItem {...formItemLayout} label={lang.carBodyCode}>
                            <Input type="text" {...getFieldProps('codes',{initialValue:''})}/>
                        </FormItem>
                        <FormItem  {...formItemLayout} label={lang.samplesCount}>
                            {lang.nearest}
                            <InputNumber style={{marginLeft:'5px',marginRight:'5px'}} {...getFieldProps('limit',{initialValue:50})}/>
                            {lang.samplesEnd}
                        </FormItem>
                    </Form>
                </Modal>
            </div>
        )
    }

    componentDidMount(){
        this.props.form.validateFields((errors, values) => {
            this.getSampleContent(values);
            if(this.props.onQuery){
                this.props.onQuery(values);
            }
        });
    }

    handleOk(){
        this.props.form.validateFields((errors, values) => {
            this.getSampleContent(values);
            if(this.props.onQuery){
                this.props.onQuery(values);
            }
            if(this.props.onDisplay){
                this.props.onDisplay(false);
            }
        });
    }

    handleCancel(){
        if(this.props.onDisplay){
            this.props.onDisplay(false);
        }
    }

    getSampleContent(values){
        let sampleContent = '';
        if(values){
            const liStyle = {
                display: 'block',
                height: '40px',
                lineHeight: '40px'
            };
            let timeFromContent = '',timeToContent = '',limitContent = '',codesContent = '';
            let timeFrom = this.formatTime(values.timeFrom,'-');
            let timeTo = this.formatTime(values.timeTo,'-');
            values.timeFrom = timeFrom;
            values.timeTo = timeTo;
            if(timeFrom){
                timeFromContent = <li style={liStyle}>测量开始时间：{timeFrom}</li>;
            }
            if(timeTo){
                timeToContent = <li style={liStyle}>测量结束时间：{timeTo}</li>;
            }
            if(values.limit){
                limitContent = <li style={liStyle}>最近样本数：{values.limit}</li>;
            }
            if(values.codes){
                codesContent = <li style={liStyle}>车身号：{values.codes}</li>;
            }
            sampleContent = <ul >
                {limitContent}
                {codesContent}
                {timeFromContent}
                {timeToContent}
            </ul>;
        }
        this.setState({
            sampleContent: sampleContent
        });
    }

    formatTime(time,symbol){
        if(time) {
            let year = time.getFullYear();
            let month = time.getMonth() + 1 >= 10 ? time.getMonth() + 1 : '0' + (time.getMonth() + 1);
            let day = time.getDate() >= 10 ? time.getDate() : '0' + time.getDate();
            let hour = time.getHours() >= 10 ? time.getHours() : '0' + time.getHours();
            let minute = time.getMinutes() >= 10 ? time.getMinutes() : '0' + time.getMinutes();
            let second = time.getSeconds() >= 10 ? time.getSeconds() : '0' + time.getSeconds();
            if(symbol){
                return year + symbol + month + symbol + day + ' ' + hour + ':' + minute + ':' + second;
            }
            return year + '/' + month + '/' + day + ' ' + hour + ':' + minute + ':' + second;
        }
        return '';
    }
}
SamplesSettingModal = createForm()(SamplesSettingModal);
export default reduxUtility.connectComponent({
    component: SamplesSettingModal,
    stateProps: [
        'lang'
    ],
    actionProps: []
});