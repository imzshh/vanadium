/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component} from 'react';
import DateTime from '../utilities/DateTime'
import {Select,Form,DatePicker,message} from 'antd';
import moment from "moment";

const create = Form.create;
const FormItem = Form.Item;
const Option = Select.Option;

class TimeAndShowFormatterForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            timeFrom: undefined,
            timeTo: undefined,
            showType: "1"
        }
    }

    render(){
        let {lang,type} = this.props;
        let {timeFrom,timeTo,showType} = this.state;
        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12}
        };
        const dateFormat = "YYYY-MM-DD";
        let optionHtml = type => {
            if(type == 16 || type == 'any'){
                return <div>
                    <FormItem {...formItemLayout} label={lang.beginTime}>
                        <DatePicker format={dateFormat} value={timeFrom ? moment(timeFrom,dateFormat) : null} onChange={this.handleStartTimeChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.endTime}>
                        <DatePicker format={dateFormat} value={timeTo ? moment(timeTo,dateFormat) : null} onChange={this.handleEndTimeChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.showType}>
                        <Select value={showType} onChange={this.handleShowTypeChange.bind(this)}>
                            <Option key="hourly" value="1">{lang.hourly}</Option>
                            <Option key="daily" value="2">{lang.daily}</Option>
                            <Option key="weekly" value="4">{lang.weekly}</Option>
                            <Option key="monthly" value="8">{lang.monthly}</Option>
                        </Select>
                    </FormItem>
                </div>;
            }else{
                return <FormItem {...formItemLayout} label={lang.timeSelect}>
                    <DatePicker format={dateFormat} value={timeTo ? moment(timeTo,dateFormat) : null} onChange={this.handleEndTimeChange.bind(this)}/>
                </FormItem>;
            }
        };

        return(
            <Form horizontal>
                {optionHtml(type)}
            </Form>
        )
    }

    componentWillMount(){
        let data = this.props.data;
        if(data){
            this.setState({
                timeFrom: data.timeFrom,
                timeTo: data.timeTo,
                showType: data.showType ? data.showType + '': "1"
            },() => {
                this.getFormValue(data,this.props);
            });
        }
    }

    componentWillUpdate(nextProps){
        const isUpdate = nextProps.type != this.props.type;
        if(isUpdate){
            this.getFormValue(nextProps.data,nextProps);
        }
    }

    handleStartTimeChange(date,dateString){
        this.setState({
            timeFrom: dateString
        },() => {
            const data = this.props.data;
            let newData = {timeFrom: dateString};
            if(data){
                newData = Object.assign({},data,{timeFrom: dateString});
            }
            this.getFormValue(newData,this.props);
        });
    }

    handleEndTimeChange(date,dateString){
        this.setState({
            timeTo: dateString
        },() => {
            const data = this.props.data;
            let newData = {timeTo: dateString};
            if(data){
                newData = Object.assign({},data,{timeTo: dateString});
            }
            this.getFormValue(newData,this.props);
        });
    }

    handleShowTypeChange(value){
        this.setState({
            showType: value
        },() => {
            const data = this.props.data;
            let newData = {showType: value};
            if(data){
                newData = Object.assign({},data,{showType: value});
            }
            this.getFormValue(newData,this.props);
        });
    }

    getFormValue(data,nowProps){
        let {type} = nowProps;
        let {timeTo,showFormatter,showType} = data;
        if(showType){
            showType = parseInt(showType,10);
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
            let dateTime = this.settingDate(timeTo,nowProps);
            startTime = dateTime.timeFrom;
            subTimeTo = dateTime.subTimeTo;
            subTimeFrom = dateTime.subTimeFrom;
        }
        let formData = {
            timeFrom: startTime,
            timeTo: endTime,
            subTimeTo: subTimeTo,
            subTimeFrom: subTimeFrom,
            showFormatter: showFormatter
        };
        if(type == 16 || type == 'any'){
            formData.showType = showType;
        }else{
            formData.showType = 1;
        }
        if(nowProps.onChange){
            nowProps.onChange(formData);
        }
    }

    settingDate(date,nowProps){
        const startTime = this.state.timeFrom;
        let endTime = (new DateTime(date)).addDays(0).getValue();
        let {type} = nowProps;
        let subTimeFrom = undefined;
        let subTimeTo = undefined;
        if(type == 2 || type == 'daily'){
            let days = this.settingDaySub(date);
            subTimeFrom = days.subTimeFrom;
            subTimeTo = days.subTimeTo;
            endTime.setDate(endTime.getDate() - 2);
        }else if(type == 4 || type == 'weekly'){
            let week = this.settingWeekSub(date);
            subTimeFrom = week.subTimeFrom;
            subTimeTo = week.subTimeTo;
            endTime.setDate(endTime.getDate() - 14);
        }else if(type == 8 || type == 'monthly'){
            let subMonth = this.settingMonthSub(date);
            subTimeFrom = subMonth.subTimeFrom;
            subTimeTo = subMonth.subTimeTo;
            endTime.setMonth(endTime.getMonth() - 2);
        }
        let month = endTime.getMonth() + 1;
        let timeFrom = endTime.getFullYear() + '-' + (month >= 10 ? month : '0' + month) + '-'
            + (endTime.getDate() >= 10 ? endTime.getDate() : '0' + endTime.getDate());
        if(type == 16 || type == 'any'){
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

module.exports = TimeAndShowFormatterForm;