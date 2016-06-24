/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component} from 'react';
import DateTime from '../utilities/DateTime'
import {Select,Form,DatePicker,message} from 'antd';

const create = Form.create;
const FormItem = Form.Item;
const Option = Select.Option;

class ReportTimeTypeForm extends Component {

    constructor(props){
        super(props);
        this.state = {
            timeFrom: undefined,
            timeTo: undefined,
            showType: 1,
            showFormatter: 'showNumber'
        }
    }

    render(){
        let {lang,type} = this.props;
        let {showType,showFormatter,timeFrom,timeTo} = this.state;

        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 12 ,offset:1}
        };

        let optionHtml = type => {
            if(type == 16){
                return <div>
                    <FormItem {...formItemLayout} label={lang.endTime}>
                        <DatePicker format="yyyy-MM-dd" value={timeTo} onChange={this.handleEndTimeChange.bind(this)}/>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.showType}>
                        <Select value={showType} onChange={this.handleShowTypeChange.bind(this)}>
                            <Option key="hourly" value={1}>{lang.hourly}</Option>
                            <Option key="daily" value={2}>{lang.daily}</Option>
                            <Option key="weekly" value={4}>{lang.weekly}</Option>
                            <Option key="monthly" value={8}>{lang.monthly}</Option>
                        </Select>
                    </FormItem>
                </div>;
            }
            return '';
        };

        return(
            <Form form={this.props.form} horizontal>
                <FormItem {...formItemLayout} label={lang.beginTime}>
                    <DatePicker format="yyyy-MM-dd" value={timeFrom} onChange={this.handleStartTimeChange.bind(this)}/>
                </FormItem>
                {optionHtml(type)}
                <FormItem {...formItemLayout} label={lang.showFormatter}>
                    <Select value={showFormatter} onChange={this.handleShowFormatterChange.bind(this)}>
                        <Option key="number" value="showNumber">{lang.showNumber}</Option>
                        <Option key="percentage" value="showPercentage">{lang.showPercentage}</Option>
                    </Select>
                </FormItem>
            </Form>
        )
    }

    componentWillMount(){
        let date = new Date();
        this.getFormValue(date);
        this.setState({
            timeFrom: date
        });
    }

    componentDidUpdate(nextProps,nextState){
        let {timeFrom,timeTo,showFormatter,showType} = this.state;
        let shouldUpdate = nextState.timeFrom != timeFrom ||
            nextState.timeTo != timeTo ||
            nextState.showFormatter != showFormatter ||
            nextState.showType != showType ||
            nextProps.type != this.props.type;
        if(shouldUpdate){
            this.getFormValue();
        }
    }

    handleStartTimeChange(date){
        this.setState({
            timeFrom: date
        });
    }

    handleEndTimeChange(date,dateString){
        this.setState({
            timeTo: dateString
        });
    }

    handleShowTypeChange(value){
        this.setState({
            showType: value
        });
    }

    handleShowFormatterChange(value){
        this.setState({
            showFormatter: value
        });
    }

    getFormValue(fromDate){
        let {type} = this.props;
        let {timeFrom,showFormatter,showType} = this.state;
        if(fromDate){
            timeFrom = fromDate
        }
        let startTime = undefined;
        let endTime = undefined;
        let subTimeTo = undefined;
        let subTimeFrom = undefined;
        if(timeFrom){
            let month = timeFrom.getMonth() + 1;
            startTime = timeFrom.getFullYear() + '-' + month + '-' + timeFrom.getDate();
            let dateTime = this.settingDate(timeFrom);
            endTime = dateTime.timeTo;
            subTimeTo = dateTime.subTimeTo;
            subTimeFrom = dateTime.subTimeFrom;
        }
        let data = {
            timeFrom: startTime,
            timeTo: endTime,
            subTimeTo: subTimeTo,
            subTimeFrom: subTimeFrom,
            showFormatter: showFormatter
        };
        if(type == 16 || type == 'any'){
            data.showType = showType;
        }
        this.props.onGetData(data);
    }

    settingDate(date){
        let startTime = (new DateTime(date)).addDays(0).getValue();
        let {type} = this.props;
        let subTimeFrom = undefined;
        let subTimeTo = undefined;
        if(type == 2 || type == 'daily'){
            let days = this.settingDaySub(date);
            subTimeFrom = days.subTimeFrom;
            subTimeTo = days.subTimeTo;
            startTime.setDate(startTime.getDate()+2);
        }else if(type == 4 || type == 'weekly'){
            let week = this.settingWeekSub(date);
            subTimeFrom = week.subTimeFrom;
            subTimeTo = week.subTimeTo;
            startTime.setDate(startTime.getDate()+14);
        }else if(type == 8 || type == 'monthly'){
            let subMonth = this.settingMonthSub(date);
            subTimeFrom = subMonth.subTimeFrom;
            subTimeTo = subMonth.subTimeTo;
            startTime.setMonth(startTime.getMonth()+2);
        }
        let month = startTime.getMonth() + 1;
        let timeTo = startTime.getFullYear() + '-' + month + '-' + startTime.getDate();
        if(type == 16 || type == 'any'){
            timeTo = this.state.timeTo;
        }
        return {
            timeTo: timeTo,
            subTimeFrom: subTimeFrom,
            subTimeTo: subTimeTo
        };
    }

    settingDaySub(date){
        let subStart = (new DateTime(date)).addDays(0).getValue();
        let subStartMonth = subStart.getMonth() + 1;
        let subStartTime = subStart.getFullYear() + '-' + subStartMonth + '-' + subStart.getDate();

        subStart.setDate(subStart.getDate()+1);
        let subEndMonth = subStart.getMonth() + 1;
        let subEndTime = subStart.getFullYear() + '-' + subEndMonth + '-' + subStart.getDate();
        return {subTimeFrom:subStartTime,subTimeTo:subEndTime};
    }

    settingWeekSub(date){
        let subStart = (new DateTime(date)).addDays(0).getValue();
        let day = subStart.getDay() || 7;
        subStart.setDate(subStart.getDate()-day + 1);
        let subStartMonth = subStart.getMonth() + 1;
        let subStartTime = subStart.getFullYear() + '-' + subStartMonth + '-' + subStart.getDate();

        let subEnd = (new DateTime(date)).addDays(0).getValue();
        subEnd.setDate(subEnd.getDate()+(7-day));
        let subEndMonth = subEnd.getMonth() + 1;
        let subEndTime = subEnd.getFullYear() + '-' + subEndMonth + '-' + subEnd.getDate();
        return {subTimeFrom:subStartTime,subTimeTo:subEndTime};
    }

    settingMonthSub(date){
        let subStart = (new DateTime(date)).addDays(0).getValue();
        let subMonth = subStart.getMonth() + 1;
        let days = new Date(subStart.getFullYear(),subStart.getMonth()+1,0).getDate();
        let firstDay = subStart.getFullYear() + '-' + subMonth + '-1';
        let lastDay = subStart.getFullYear() + '-' + subMonth + '-' + days;
        return {subTimeFrom:firstDay,subTimeTo:lastDay};
    }
}

module.exports = ReportTimeTypeForm;