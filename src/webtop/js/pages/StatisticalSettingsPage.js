/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Button, message, TimePicker, InputNumber } from 'antd';
import VForm from '../components/VForm';
import moment from 'moment';

import { saveSystemSettings } from '../apis/systemSettingApi';

class StatisticalSettingsForm extends Component {
    render() {
        let { lang, data } = this.props;

        let items = [
            {
                id: 'begin_time_of_work_day',
                label: lang.beginTimeOfWorkDay,
                controlType: TimePicker,
                controlPropsMapper: (controlProps, data) => {
                    controlProps.format = 'HH:mm';
                    return controlProps;
                },
            },
            {
                id: 'cp_group_capacity',
                label: lang.cpGroupCapacity,
                controlType: InputNumber,
            },
        ];

        let actions = [
            <Button type="primary" htmlType="submit" key="save">
                {lang.save}
            </Button>,
        ];

        return <VForm items={items} actions={actions} data={data} onSubmitData={this.props.onSubmitData}></VForm>;
    }
}

class StatisticalSettingsPage extends Component {
    render() {
        let { lang, systemSettings, appState } = this.props;
        let data = {
            begin_time_of_work_day: moment('00:00', 'HH:mm'),
            cp_group_capacity: 5,
        };
        if (systemSettings) {
            systemSettings.forEach((systemSetting) => {
                if (systemSetting.name == 'begin_time_of_work_day') {
                    data['begin_time_of_work_day'] = systemSetting.value ? moment(systemSetting.value, 'HH:mm') : null;
                } else if (systemSetting.name == 'cp_group_capacity') {
                    data['cp_group_capacity'] = systemSetting.value;
                }
            });
        }

        const hasRight = webtopUtility.hasRightToPerformSystemAction(appState, 'statisticalSetting', 'manage');
        if (!hasRight) {
            return <div>No permission.</div>;
        }

        return (
            <div className="v-only-form">
                <StatisticalSettingsForm lang={lang} data={data} onSubmitData={this.onSubmitData.bind(this)}></StatisticalSettingsForm>
            </div>
        );
    }

    componentWillMount() {
        this.props.listSystemSettingRequest();
    }

    onSubmitData(formData, originData) {
        let beginTimeOfWorkDay = formData.begin_time_of_work_day;
        let settings = [
            {
                name: 'begin_time_of_work_day',
                value: beginTimeOfWorkDay ? beginTimeOfWorkDay.format('HH:mm') : null,
            },
            {
                name: 'cp_group_capacity',
                value: formData.cp_group_capacity,
            },
        ];
        saveSystemSettings({ settings: settings })
            .then(({ response, body }) => {
                let { lang } = this.props;
                message.success(lang.saveSuccess);
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }
}

export default reduxUtility.connectComponent({
    component: StatisticalSettingsPage,
    stateProps: ['lang', 'appState', 'systemSettings'],
    actionProps: ['setError', 'listSystemSettingRequest'],
});
