/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import VForm from './VForm';
import {Button} from 'antd';
import {getReportFormConfig} from './reportSetComponents/reportFormConfig';

class MakeReportSetBox extends Component {

    render(){
        const {lang,component,formType} = this.props;
        if(!component){
            return null;
        }
        const {config,type} = component || {};
        const formItems = getReportFormConfig(lang,formType);
        const layout = {
            labelSpan: 6,
            wrapperSpan: 15,
        };
        let actions = [
            <Button type="primary" htmlType="submit" key="confirm">{lang.confirm}</Button>
        ];
        let items = formItems[type];
        if(type == 'histogram'){
            items = formItems['sample'];
        }
        return (
            <div className="v-make-report-set">
                <VForm layout={layout} data={config} items={items} actions={actions} onSubmitData={this.handleSubmitForm.bind(this)}/>
            </div>
        )
    }

    handleSubmitForm(){

    }
}

export default reduxUtility.connectComponent({
    component: MakeReportSetBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});