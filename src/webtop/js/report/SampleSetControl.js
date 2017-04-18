/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Card,message} from 'antd';

import SamplesSettingModal from '../components/SamplesSettingModal';

class SampleSetControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false
        }
    }

    render(){
        const {lang,data} = this.props;
        return (
            <div className="v-report-sample-setting">
                <div className="v-report-sample-setting-title">
                    <a onClick={this.handleShowModalClick.bind(this)}>{lang.changeSamplesSetting}</a>
                    <span>{lang.sampleSet}</span>
                </div>
                <div className="v-report-sample-setting-content">
                    <SamplesSettingModal title={lang.changeSamplesSetting} data={data} visible={this.state.modalVisible} showContent={true}
                                         onQuery={this.getFormData.bind(this)} onShowModal={this.handleHideModal.bind(this)}/>
                </div>
            </div>
        )
    }

    handleHideModal(visible){
        this.setState({
            modalVisible: visible
        });
    }

    handleShowModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    getFormData(values){
        const {onChange} = this.props;
        onChange && onChange(values);
    }
}

export default reduxUtility.connectComponent({
    component: SampleSetControl,
    stateProps: [
        'lang'
    ],
    actionProps: []
});