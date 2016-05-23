/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,TimePicker,InputNumber} from 'antd';
import VForm from '../components/VForm';

import {saveSystemSettings} from '../apis/systemSettingApi';

class StatisticalSettingsPage extends Component {

    render(){
        let {lang} = this.props;

        let items = [{
            id: 'beginTime',
            label: lang.beginTime,
            controlType: TimePicker
        },
        {
            id: 'cpGroupCapacity',
            label: lang.cpGroupCapacity,
            controlType: InputNumber
        }];

        let data = {
            beginTime:'00:00:00',
            cpGroupCapacity:5
        };

        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];

        return (
            <div>
                <div className="v-breadcrumb-bar">{lang.menuItemStatisticalSettings}</div>
                <VForm items={items} actions={actions} data={data} onSubmitData={this.onSubmitData.bind(this)}></VForm>
            </div>
        )
    }

    onSubmitData(formData, originData){
        let shift_settings = [{
            begin_time_of_work_day:formData.beginTime,
            cp_group_capacity:formData.cpGroupCapacity
        }];
        shift_settings = JSON.stringify(shift_settings);
        saveSystemSettings({shift_settings:shift_settings}).then(({response,body}) => {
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
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});