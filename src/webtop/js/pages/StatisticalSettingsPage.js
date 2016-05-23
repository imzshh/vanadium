/**
 * Created by benyue.liu on 2016/5/23.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,TimePicker,InputNumber} from 'antd';
import VForm from '../components/VForm';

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