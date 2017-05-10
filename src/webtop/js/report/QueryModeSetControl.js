/**
 * Created by benyue.liu on 2017/5/10.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Form,DatePicker,Radio,Button,InputNumber,Input,Modal} from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
import moment from 'moment';

class QueryModeSetControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false
        };
    }

    render(){
        const {lang,value} = this.props;
        const {modalVisible} = this.state;
        const {reportGroupType,beginTime,reportDurationType,timeFrom,timeTo,codes,limit} = value || {};
        const sampleDateFormat = 'YYYY-MM-DD HH:mm:ss';
        const dateFormat = 'YYYY-MM-DD';
        const radioStyle = {
            display: 'block'
        };
        const componentStyle = {
            display: 'block',
            marginBottom: 8
        };
        let btnTitle = lang.selectRegion;
        return (
            <div>
                <RadioGroup value={reportGroupType} style={componentStyle}  onChange={this.handleListenQueryTypeChange.bind(this)}>
                    <RadioButton key="cycle" value='cycle'>{lang.sample}</RadioButton>
                    <RadioButton key="region" value='region'>{lang.region}</RadioButton>
                    <RadioButton key="period" value='period'>{lang.time} </RadioButton>
                </RadioGroup>
                <div className={reportGroupType == 'cycle' ? '' : 'v-hide-div'}>
                    <DatePicker showTime placeholder={lang.startTime} format={dateFormat} style={componentStyle}
                                value={timeFrom ? moment(timeFrom,sampleDateFormat) : null}
                                onChange={this.handleListenSampleStartTimeChange.bind(this)}/>
                    <DatePicker showTime placeholder={lang.endTime} format={dateFormat} style={componentStyle}
                                value={timeTo ? moment(timeTo,sampleDateFormat) : null}
                                onChange={this.handleListenSampleEndTimeChange.bind(this)}/>
                    <Input type="text" placeholder={lang.carBodyCode} style={componentStyle} value={codes}
                           onChange={this.handleListenSampleCodesChange.bind(this)}/>
                    <div>
                        {lang.nearest}<InputNumber value={limit} style={{marginLeft:'5px',marginRight:'5px'}}
                                                   onChange={this.handleListenSampleLimitChange.bind(this)}/>{lang.samplesEnd}
                    </div>
                </div>
                <div className={reportGroupType == 'period' ? '' : 'v-hide-div'}>
                    <DatePicker value={beginTime ? moment(beginTime,dateFormat) : null} style={componentStyle}
                                onChange={this.handleListenDateChange.bind(this)}/>
                    <RadioGroup value={reportDurationType} onChange={this.handleListenDateTypeSelectChange.bind(this)}>
                        <Radio key="day" style={radioStyle} value='2'>{lang.selectCurrentDayData} </Radio>
                        <Radio key="week" style={radioStyle} value='4'>{lang.selectCurrentWeekData} </Radio>
                        <Radio key="month" style={radioStyle} value='8'>{lang.selectCurrentMonthData} </Radio>
                    </RadioGroup>
                </div>
                <div className={reportGroupType == 'region' ? '' : 'v-hide-div'}>
                    <Button style={{position: 'relative'}} onClick={this.handleShowSelectRegionModalClick.bind(this)}>
                        {btnTitle}
                    </Button>
                </div>
            </div>
        )
    }

    handleShowSelectRegionModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    handleListenQueryTypeChange(e){
        this.handleSureFormSetting({reportGroupType: e.target.value});
    }

    handleListenSampleStartTimeChange(date,dateString){
        this.handleSureFormSetting({timeFrom: dateString});
    }

    handleListenSampleEndTimeChange(date,dateString){
        this.handleSureFormSetting({timeTo: dateString});
    }

    handleListenSampleCodesChange(e){
        this.handleSureFormSetting({codes: e.target.value});
    }

    handleListenSampleLimitChange(value){
        this.handleSureFormSetting({limit: value});
    }

    handleListenDateChange(date,dateString){
        this.handleSureFormSetting({beginTime: dateString});
    }

    handleListenDateTypeSelectChange(e){
        this.handleSureFormSetting({reportDurationType: e.target.value});
    }

    handleSureFormSetting(changeValue){
        const {onChange,value} = this.props;
        const {reportGroupType,beginTime,reportDurationType,timeFrom,timeTo,codes,limit} = value || {};
        let data = {reportGroupType,beginTime,reportDurationType,timeFrom,timeTo,codes,limit};
        if(changeValue){
            data = Object.assign({},data,changeValue);
        }
        onChange && onChange(data);
    }
}

export default reduxUtility.connectComponent({
    component: QueryModeSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});