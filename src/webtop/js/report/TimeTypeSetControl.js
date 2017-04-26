/**
 * Created by benyue.liu on 2017/4/25.
 */
import React, {Component} from 'react';
import DateTime from '../utilities/DateTime';
import * as reduxUtility from '../utilities/reduxUtility';
import {Select,Form,Modal,Button,Radio,DatePicker,message} from 'antd';
import moment from "moment";

const create = Form.create;
const FormItem = Form.Item;
const Option = Select.Option;
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class TimeTypeSetControl extends Component {

    constructor(props){
        super(props);
        const {timeFrom,timeTo,reportDurationType,periodType} = props.value || {};
        this.state = {
            timeFrom: timeFrom || undefined,
            timeTo: timeTo || undefined,
            reportDurationType: reportDurationType || "1",
            periodType: periodType || 8,
            modalVisible: false
        }
    }

    render(){
        let {lang,value} = this.props;
        let {timeFrom,timeTo,reportDurationType,periodType,modalVisible} = this.state;
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12}
        };
        const dateFormat = "YYYY-MM-DD";

        return(
            <div>
                <Button onClick={this.handleOpenFormSetModal.bind(this)}>{lang.timeType}</Button>
                <Modal visible={modalVisible} title={lang.timeType} onOk={this.handleOkFormSet.bind(this)}
                       onCancel={this.handleCancelCurrentModal.bind(this)}>
                    <Form horizontal  style={{marginTop: 10}}>
                        <FormItem {...formItemLayout} label={lang.beginTime}>
                            <RadioGroup value={periodType} onChange={this.handlePeriodTypeChanged.bind(this)}>
                                <RadioButton key="daily" value={2}>{lang.daily}</RadioButton>
                                <RadioButton key="weekly" value={4}>{lang.weekly}</RadioButton>
                                <RadioButton key="monthly" value={8}>{lang.monthly}</RadioButton>
                                <RadioButton key="any" value={16}>{lang.anyTime}</RadioButton>
                            </RadioGroup>
                        </FormItem>
                        {
                            periodType == 16 ?
                                <FormItem {...formItemLayout} label={lang.beginTime}>
                                    <DatePicker format={dateFormat} value={timeFrom ? moment(timeFrom,dateFormat) : null} onChange={this.handleStartTimeChange.bind(this)}/>
                                </FormItem> : ''
                        }
                        <FormItem {...formItemLayout} label={periodType == 16 ? lang.endTime : lang.timeSelect}>
                            <DatePicker format={dateFormat} value={timeTo ? moment(timeTo,dateFormat) : null} onChange={this.handleEndTimeChange.bind(this)}/>
                        </FormItem>
                        {
                            periodType == 16 ?
                                <FormItem {...formItemLayout} label={lang.showType}>
                                    <Select value={reportDurationType ? reportDurationType + '' : '1'} onChange={this.handleShowTypeChange.bind(this)}>
                                        <Option key="hourly" value="1">{lang.hourly}</Option>
                                        <Option key="daily" value="2">{lang.daily}</Option>
                                        <Option key="weekly" value="4">{lang.weekly}</Option>
                                        <Option key="monthly" value="8">{lang.monthly}</Option>
                                    </Select>
                                </FormItem> : ''
                        }
                    </Form>
                </Modal>
            </div>
        )
    }

    handleOpenFormSetModal(){
        this.setState({
            modalVisible: true
        });
    }

    handleOkFormSet(){
        this.setState({
            modalVisible: false
        },() => {
            this.getFormValue();
        });
    }

    handleCancelCurrentModal(){
        this.setState({
            modalVisible: false
        });
    }

    handlePeriodTypeChanged(e){
        this.setState({
            periodType: e.target.value
        });
    }

    handleStartTimeChange(date,dateString){
        this.setState({
            timeFrom: dateString
        });
    }

    handleEndTimeChange(date,dateString){
        this.setState({
            timeTo: dateString
        });
    }

    handleShowTypeChange(value){
        this.setState({
            reportDurationType: value
        });
    }

    getFormValue(){
        const {onChange} = this.props;
        let {timeTo,reportDurationType,periodType} = this.state;
        if(reportDurationType){
            reportDurationType = parseInt(reportDurationType,10);
        }
        if(!timeTo){
            timeTo = new Date();
        }
        let startTime = undefined;
        let endTime = undefined;
        let subTimeTo = undefined;
        let subTimeFrom = undefined;
        if(timeTo){
            if(timeTo.constructor === String){
                timeTo = new Date(timeTo);
            }
            let month = timeTo.getMonth() + 1;
            endTime = timeTo.getFullYear() + '-' + (month >= 10 ? month : '0'+ month)  + '-' + (timeTo.getDate() >= 10 ? timeTo.getDate() : '0' + timeTo.getDate());
            let dateTime = this.settingDate(timeTo);
            startTime = dateTime.timeFrom;
            subTimeTo = dateTime.subTimeTo;
            subTimeFrom = dateTime.subTimeFrom;
        }
        let formData = {
            timeFrom: startTime,
            timeTo: endTime,
            subTimeTo: subTimeTo,
            subTimeFrom: subTimeFrom,
            periodType: periodType
        };
        if(periodType == 16){
            formData.reportDurationType = reportDurationType;
        }else{
            formData.reportDurationType = 1;
        }
        onChange && onChange(formData);
    }

    settingDate(date){
        const {periodType} = this.state;
        const startTime = this.state.timeFrom;
        let endTime = (new DateTime(date)).addDays(0).getValue();
        let subTimeFrom = undefined;
        let subTimeTo = undefined;
        if(periodType == 2){
            let days = this.settingDaySub(date);
            subTimeFrom = days.subTimeFrom;
            subTimeTo = days.subTimeTo;
            endTime.setDate(endTime.getDate() - 2);
        }else if(periodType == 4){
            let week = this.settingWeekSub(date);
            subTimeFrom = week.subTimeFrom;
            subTimeTo = week.subTimeTo;
            endTime.setDate(endTime.getDate() - 14);
        }else if(periodType == 8){
            let subMonth = this.settingMonthSub(date);
            subTimeFrom = subMonth.subTimeFrom;
            subTimeTo = subMonth.subTimeTo;
            endTime.setMonth(endTime.getMonth() - 2);
        }
        let month = endTime.getMonth() + 1;
        let timeFrom = endTime.getFullYear() + '-' + (month >= 10 ? month : '0' + month) + '-'
            + (endTime.getDate() >= 10 ? endTime.getDate() : '0' + endTime.getDate());
        if(periodType == 16){
            timeFrom = startTime;
            subTimeFrom = startTime;
            subTimeTo = startTime;
        }
        return {
            timeFrom: timeFrom,
            subTimeFrom: subTimeFrom,
            subTimeTo: subTimeTo
        };
    }

    settingDaySub(date){
        let subStart = (new DateTime(date)).addDays(0).getValue();
        let subStartMonth = subStart.getMonth() + 1;
        let subStartTime = subStart.getFullYear() + '-' + (subStartMonth >= 10 ? subStartMonth : '0' + subStartMonth)+ '-'
            + (subStart.getDate() >= 10 ? subStart.getDate() : '0' + subStart.getDate());

        subStart.setDate(subStart.getDate() + 1);
        let subEndMonth = subStart.getMonth() + 1;
        let subEndTime = subStart.getFullYear() + '-' + (subEndMonth >= 10 ? subEndMonth : '0' + subEndMonth) + '-'
            + (subStart.getDate() >= 10 ? subStart.getDate() : '0' + subStart.getDate());
        return {subTimeFrom:subStartTime,subTimeTo:subEndTime};
    }

    settingWeekSub(date){
        let subStart = (new DateTime(date)).addDays(0).getValue();
        let day = subStart.getDay() || 7;
        subStart.setDate(subStart.getDate()-day + 1);
        let subStartMonth = subStart.getMonth() + 1;
        let subStartTime = subStart.getFullYear() + '-' + (subStartMonth >= 10 ? subStartMonth : '0' + subStartMonth) + '-'
            + (subStart.getDate() >= 10 ? subStart.getDate() : '0' + subStart.getDate());

        let subEnd = (new DateTime(date)).addDays(0).getValue();
        subEnd.setDate(subEnd.getDate()+(7-day));
        let subEndMonth = subEnd.getMonth() + 1;
        let subEndTime = subEnd.getFullYear() + '-' + (subEndMonth >= 10 ? subEndMonth : '0' + subEndMonth) + '-'
            + (subEnd.getDate() >= 10 ? subEnd.getDate() : '0' + subEnd.getDate());
        return {subTimeFrom:subStartTime,subTimeTo:subEndTime};
    }

    settingMonthSub(date){
        let subStart = (new DateTime(date)).addDays(0).getValue();
        let subMonth = subStart.getMonth() + 1;
        let days = new Date(subStart.getFullYear(),subStart.getMonth()+1,0).getDate();
        let firstDay = subStart.getFullYear() + '-' + (subMonth >= 10 ? subMonth : '0' + subMonth) + '-1';
        let lastDay = subStart.getFullYear() + '-' + (subMonth >= 10 ? subMonth : '0' + subMonth) + '-' + (days >= 10 ? days : '0' + days);
        return {subTimeFrom:firstDay,subTimeTo:lastDay};
    }
}

export default reduxUtility.connectComponent({
    component: TimeTypeSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});