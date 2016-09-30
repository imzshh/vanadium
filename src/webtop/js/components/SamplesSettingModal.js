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

    render(){
        const {lang,visible,title,data,showContent} = this.props;
        const { getFieldProps } = this.props.form;
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 15,offset:1}
        };
        let sampleContent = '';
        if(showContent){
            sampleContent = this.getSampleContent(data);
        }
        return (
            <div>
                {sampleContent}
                <Modal visible={visible} title={title} onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                    <div className="v-modal-body-padding">
                        <Form form={this.props.form} horizontal>
                            <FormItem {...formItemLayout} label={lang.startTime}>
                                <DatePicker showTime {...getFieldProps('timeFrom',{initialValue: data.timeFrom || undefined})} format="yyyy-MM-dd HH:mm:ss"/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.endTime}>
                                <DatePicker showTime {...getFieldProps('timeTo',{initialValue: data.timeTo || undefined})} format="yyyy-MM-dd HH:mm:ss"/>
                            </FormItem>
                            <FormItem {...formItemLayout} label={lang.carBodyCode}>
                                <Input type="text" {...getFieldProps('codes',{initialValue: data.codes})} style={{width: '180px'}}/>
                            </FormItem>
                            <FormItem  {...formItemLayout} label={lang.samplesCount}>
                                {lang.nearest}
                                <InputNumber style={{marginLeft:'5px',marginRight:'5px'}} {...getFieldProps('limit',{initialValue: data.limit})}/>
                                {lang.samplesEnd}
                            </FormItem>
                        </Form>
                    </div>
                </Modal>
            </div>
        )
    }

    handleOk(){
        const {form,onShowModal,onQuery} = this.props;
        form.validateFields((errors, values) => {
            this.getSampleContent(values);
            if(onQuery){
                onQuery(values);
            }
            if(onShowModal){
                onShowModal(false);
            }
        });
    }

    handleCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }

    getSampleContent(values){
        const {lang} = this.props;
        let sampleContent = '';
        if(values){
            const liStyle = {
                display: 'block',
                height: '20px',
                lineHeight: '20px'
            };
            let timeFromContent = '',timeToContent = '',limitContent = '',codesContent = '';
            let timeFrom = this.formatTime(values.timeFrom,'-');
            let timeTo = this.formatTime(values.timeTo,'-');
            values.timeFrom = timeFrom;
            values.timeTo = timeTo;
            if(timeFrom){
                timeFromContent = <li style={liStyle}>{lang.measuringStartTime}：{timeFrom}</li>;
            }
            if(timeTo){
                timeToContent = <li style={liStyle}>{lang.measuringEndTime}：{timeTo}</li>;
            }
            if(values.limit){
                limitContent = <li style={liStyle}>{lang.nearest}{lang.samplesCount}：{values.limit}</li>;
            }
            if(values.codes){
                codesContent = <li style={liStyle}>{lang.carBodyCode}：{values.codes}</li>;
            }
            sampleContent = <ul >
                {limitContent}
                {codesContent}
                {timeFromContent}
                {timeToContent}
            </ul>;
        }
        return sampleContent;
    }

    formatTime(time,symbol){
        if(time && time.constructor === Date) {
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
        return time;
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