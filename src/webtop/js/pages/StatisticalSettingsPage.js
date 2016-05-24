/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as typeUtility from '../utilities/typeUtility';
import DateTime from '../utilities/DateTime';
import {Button,message,TimePicker,InputNumber} from 'antd';
import VForm from '../components/VForm';

import {saveSystemSettings} from '../apis/systemSettingApi';

class StatisticalSettingsForm extends Component {
    render(){
        let {lang,data} = this.props;

        let items = [{
            id: "begin_time_of_work_day",
            label: lang.beginTimeOfWorkDay,
            controlType: TimePicker,
            controlPropsMapper: (controlProps, data) => {
                controlProps.format = 'HH:mm';
                return controlProps;
            }
        },
        {
            id: 'cp_group_capacity',
            label: lang.cpGroupCapacity,
            controlType: InputNumber
        }];

        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];

        return (
            <VForm items={items} actions={actions} data={data} onSubmitData={this.props.onSubmitData}></VForm>
        )
    }
}

class StatisticalSettingsPage extends Component {

    render(){
        let {lang,systemSettings} = this.props;
        let data = {
            begin_time_of_work_day:'00:00',
            cp_group_capacity:5
        };
        if(systemSettings){
            systemSettings.forEach(systemSetting => {
                if(systemSetting.key == "begin_time_of_work_day"){
                    data["begin_time_of_work_day"] = systemSetting.value
                }else if(systemSetting.key == "cp_group_capacity"){
                    data["cp_group_capacity"] = systemSetting.value
                }
            });
        }
        return (
            <div>
                <div className="v-breadcrumb-bar">{lang.menuItemStatisticalSettings}</div>
                <div className="v-form-container">
                    <StatisticalSettingsForm lang={lang} data={data} onSubmitData={this.onSubmitData.bind(this)}></StatisticalSettingsForm>
                </div>
            </div>
        )
    }

    componentWillMount() {
        this.props.listSystemSettingRequest();
    }

    onSubmitData(formData, originData){
        let beginTimeOfWorkDay = formData.begin_time_of_work_day;
        let settings = [{
            key:'begin_time_of_work_day',
            value: typeUtility.isString(beginTimeOfWorkDay) ? beginTimeOfWorkDay : DateTime.format(beginTimeOfWorkDay, 'H:mm')
        },{
            key:'cp_group_capacity',
            value:formData.cp_group_capacity
        }];
        saveSystemSettings({systemSettings:settings}).then(({response,body}) => {
            let {lang} = this.props;
            message.success(lang.saveSuccess);
        }).catch(err => {
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: StatisticalSettingsPage,
    stateProps: [
        'lang',
        'systemSettings'
    ],
    actionProps: [
        'setError',
        'listSystemSettingRequest'
    ]
});